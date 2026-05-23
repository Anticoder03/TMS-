import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import validator from 'validator';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      validate: [validator.isEmail, 'Invalid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false,
    },
    role: {
      type: String,
      enum: ['super_admin', 'transport_manager', 'dispatcher', 'driver', 'warehouse_staff', 'client'],
      default: 'client',
    },
    phone: String,
    avatar: String,
    company: String,
    address: String,
    isActive: { type: Boolean, default: true },
    refreshToken: String,
    resetPasswordToken: String,
    resetPasswordExpire: Date,
    driverProfile: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver' },
    lastLogin: Date,
  },
  { timestamps: true }
);

userSchema.index({ email: 1, role: 1 });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model('User', userSchema);
