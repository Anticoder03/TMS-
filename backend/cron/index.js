import cron from 'node-cron';
import Shipment from '../models/Shipment.js';
import Vehicle from '../models/Vehicle.js';
import MaintenanceLog from '../models/MaintenanceLog.js';
import { createNotification } from '../services/notificationService.js';
import logger from '../utils/logger.js';

export const initCronJobs = (io) => {
  cron.schedule('0 8 * * *', async () => {
    logger.info('Running daily maintenance check');
    const in7Days = new Date();
    in7Days.setDate(in7Days.getDate() + 7);
    const due = await MaintenanceLog.find({
      nextDueDate: { $lte: in7Days },
      status: 'scheduled',
    }).populate('vehicle');

    const User = (await import('../models/User.js')).default;
    const managers = await User.find({ role: { $in: ['transport_manager', 'super_admin'] } });

    for (const log of due) {
      for (const m of managers) {
        await createNotification({
          recipient: m._id,
          type: 'maintenance_due',
          title: 'Scheduled Maintenance',
          message: `${log.type} for ${log.vehicle?.vehicleNumber} due on ${log.nextDueDate?.toDateString()}`,
          sendEmailAlert: true,
          io,
        });
      }
    }
  });

  cron.schedule('*/15 * * * *', async () => {
    const overdue = await Shipment.find({
      status: { $in: ['in_transit', 'dispatched'] },
      deliveryDate: { $lt: new Date() },
    });

    for (const shipment of overdue) {
      if (shipment.status !== 'delayed') {
        shipment.status = 'delayed';
        shipment.delayReason = 'Exceeded scheduled delivery date';
        await shipment.save();
        if (io) io.emit('shipment:delayed', shipment);
      }
    }
  });

  cron.schedule('0 0 1 * *', async () => {
    const vehicles = await Vehicle.find({ 'insuranceDetails.expiryDate': { $exists: true } });
    const in30 = new Date();
    in30.setDate(in30.getDate() + 30);
    const User = (await import('../models/User.js')).default;
    const managers = await User.find({ role: 'transport_manager' });

    for (const v of vehicles) {
      if (v.insuranceDetails?.expiryDate <= in30) {
        for (const m of managers) {
          await createNotification({
            recipient: m._id,
            type: 'insurance_expiry',
            title: 'Insurance Expiring',
            message: `Insurance for ${v.vehicleNumber} expires on ${v.insuranceDetails.expiryDate.toDateString()}`,
            sendEmailAlert: true,
            io,
          });
        }
      }
    }
  });

  logger.info('Cron jobs initialized');
};
