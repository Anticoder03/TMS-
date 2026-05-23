import mongoose from 'mongoose';

const sparePartSchema = new mongoose.Schema({
  name: String,
  partNumber: String,
  quantity: Number,
  cost: Number,
});

const maintenanceLogSchema = new mongoose.Schema(
  {
    vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
    type: {
      type: String,
      enum: ['oil_change', 'tire_replacement', 'engine_service', 'brake_service', 'insurance', 'general', 'other'],
      required: true,
    },
    title: String,
    description: String,
    serviceDate: { type: Date, default: Date.now },
    nextDueDate: Date,
    cost: Number,
    odometerAtService: Number,
    serviceProvider: String,
    spareParts: [sparePartSchema],
    status: { type: String, enum: ['scheduled', 'in_progress', 'completed', 'overdue'], default: 'scheduled' },
    reminderSent: { type: Boolean, default: false },
    documents: [{ name: String, url: String }],
    performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

maintenanceLogSchema.index({ vehicle: 1, nextDueDate: 1, status: 1 });

export default mongoose.model('MaintenanceLog', maintenanceLogSchema);
