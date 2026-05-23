import mongoose from 'mongoose';

const fuelLogSchema = new mongoose.Schema(
  {
    vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
    driver: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver' },
    date: { type: Date, default: Date.now },
    fuelType: { type: String, enum: ['diesel', 'petrol', 'cng'], default: 'diesel' },
    quantity: { type: Number, required: true },
    unit: { type: String, default: 'liters' },
    costPerUnit: Number,
    totalCost: Number,
    odometerReading: Number,
    mileage: Number,
    station: String,
    receipt: String,
    notes: String,
    loggedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

fuelLogSchema.index({ vehicle: 1, date: -1 });

export default mongoose.model('FuelLog', fuelLogSchema);
