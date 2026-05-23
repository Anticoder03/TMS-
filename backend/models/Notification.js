import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: [
        'delivery_dispatched',
        'delivery_delayed',
        'delivery_delivered',
        'maintenance_due',
        'insurance_expiry',
        'driver_assigned',
        'vehicle_alert',
        'geofence',
        'system',
      ],
      required: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    relatedModel: String,
    relatedId: mongoose.Schema.Types.ObjectId,
    isRead: { type: Boolean, default: false },
    channels: {
      email: { sent: { type: Boolean, default: false } },
      sms: { sent: { type: Boolean, default: false } },
      push: { sent: { type: Boolean, default: true } },
    },
    metadata: mongoose.Schema.Types.Mixed,
  },
  { timestamps: true }
);

notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });

export default mongoose.model('Notification', notificationSchema);
