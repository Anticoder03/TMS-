import mongoose from 'mongoose';

const trackingHistorySchema = new mongoose.Schema(
  {
    vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' },
    driver: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver' },
    shipment: { type: mongoose.Schema.Types.ObjectId, ref: 'Shipment' },
    location: {
      type: { type: String, default: 'Point' },
      coordinates: { type: [Number], required: true },
      address: String,
    },
    speed: Number,
    heading: Number,
    altitude: Number,
    accuracy: Number,
    event: {
      type: String,
      enum: ['location_update', 'geofence_enter', 'geofence_exit', 'stop', 'start', 'delay', 'arrival'],
      default: 'location_update',
    },
    eta: Date,
    batteryLevel: Number,
  },
  { timestamps: true }
);

trackingHistorySchema.index({ vehicle: 1, createdAt: -1 });
trackingHistorySchema.index({ shipment: 1, createdAt: -1 });
trackingHistorySchema.index({ 'location.coordinates': '2dsphere' });

export default mongoose.model('TrackingHistory', trackingHistorySchema);
