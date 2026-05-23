import mongoose from 'mongoose';

const violationSchema = new mongoose.Schema({
  type: String,
  description: String,
  date: Date,
  fine: Number,
});

const attendanceSchema = new mongoose.Schema({
  date: Date,
  checkIn: Date,
  checkOut: Date,
  status: { type: String, enum: ['present', 'absent', 'half_day', 'leave'] },
});

const driverSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    licenseNumber: { type: String, required: true, unique: true },
    licenseExpiry: { type: Date, required: true },
    experience: { type: Number, default: 0 },
    assignedVehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' },
    availability: {
      type: String,
      enum: ['available', 'on_trip', 'off_duty', 'on_leave'],
      default: 'available',
    },
    rating: { type: Number, default: 5, min: 0, max: 5 },
    totalTrips: { type: Number, default: 0 },
    violations: [violationSchema],
    attendance: [attendanceSchema],
    shifts: [{
      day: String,
      startTime: String,
      endTime: String,
    }],
    salary: {
      base: Number,
      bonus: Number,
      currency: { type: String, default: 'INR' },
    },
    emergencyContact: { name: String, phone: String },
    currentLocation: {
      type: { type: String, default: 'Point' },
      coordinates: { type: [Number], default: [0, 0] },
    },
    isVerified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

driverSchema.index({ licenseNumber: 1, availability: 1 });

export default mongoose.model('Driver', driverSchema);
