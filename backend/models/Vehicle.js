import mongoose from 'mongoose';

const maintenanceEntrySchema = new mongoose.Schema({
  type: String,
  description: String,
  cost: Number,
  serviceDate: Date,
  nextDueDate: Date,
  performedBy: String,
});

const vehicleSchema = new mongoose.Schema(
  {
    vehicleNumber: { type: String, required: true, unique: true, uppercase: true },
    category: {
      type: String,
      enum: ['truck', 'van', 'container', 'pickup', 'trailer'],
      required: true,
    },
    rcNumber: String,
    insuranceDetails: {
      provider: String,
      policyNumber: String,
      expiryDate: Date,
      premium: Number,
    },
    fuelType: { type: String, enum: ['diesel', 'petrol', 'cng', 'electric'], default: 'diesel' },
    capacity: { value: Number, unit: { type: String, default: 'tons' } },
    status: {
      type: String,
      enum: ['available', 'in_transit', 'under_maintenance', 'out_of_service'],
      default: 'available',
    },
    currentLocation: {
      type: { type: String, default: 'Point' },
      coordinates: { type: [Number], default: [0, 0] },
      address: String,
    },
    assignedDriver: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver' },
    maintenanceSchedule: Date,
    gpsDeviceId: String,
    image: String,
    documents: [{ name: String, url: String, uploadedAt: Date }],
    maintenanceHistory: [maintenanceEntrySchema],
    mileage: { type: Number, default: 0 },
    year: Number,
    make: String,
    model: String,
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

vehicleSchema.index({ vehicleNumber: 1, status: 1 });
vehicleSchema.index({ 'currentLocation.coordinates': '2dsphere' });

export default mongoose.model('Vehicle', vehicleSchema);
