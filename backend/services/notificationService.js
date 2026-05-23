import Notification from '../models/Notification.js';
import { sendEmail } from './emailService.js';

export const createNotification = async ({
  recipient,
  type,
  title,
  message,
  relatedModel,
  relatedId,
  metadata,
  sendEmailAlert = false,
  io,
}) => {
  const notification = await Notification.create({
    recipient,
    type,
    title,
    message,
    relatedModel,
    relatedId,
    metadata,
  });

  const user = await (await import('../models/User.js')).default.findById(recipient);

  if (sendEmailAlert && user?.email) {
    try {
      await sendEmail({
        to: user.email,
        subject: title,
        html: `<p>${message}</p>`,
      });
      notification.channels.email.sent = true;
    } catch {
      /* email optional — logs to console if SMTP not configured */
    }
  }

  await notification.save();

  if (io) {
    io.to(`user:${recipient}`).emit('notification', notification);
  }

  return notification;
};

export const notifyShipmentUpdate = async (shipment, type, io) => {
  const messages = {
    delivery_dispatched: `Shipment ${shipment.shipmentId} has been dispatched`,
    delivery_delayed: `Shipment ${shipment.shipmentId} is delayed`,
    delivery_delivered: `Shipment ${shipment.shipmentId} has been delivered`,
  };

  const recipients = [shipment.client, shipment.createdBy].filter(Boolean);

  for (const recipientId of recipients) {
    await createNotification({
      recipient: recipientId,
      type,
      title: 'Shipment Update',
      message: messages[type] || `Shipment ${shipment.shipmentId} updated`,
      relatedModel: 'Shipment',
      relatedId: shipment._id,
      sendEmailAlert: true,
      io,
    });
  }
};
