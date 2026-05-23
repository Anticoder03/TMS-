import Driver from '../models/Driver.js';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import APIFeatures from '../utils/apiFeatures.js';
import { analyzeDriverBehavior } from '../services/aiService.js';
import { createNotification } from '../services/notificationService.js';

export const getDrivers = asyncHandler(async (req, res) => {
  const features = new APIFeatures(
    Driver.find().populate('user', 'name email phone avatar').populate('assignedVehicle', 'vehicleNumber category'),
    req.query
  )
    .filter()
    .sort()
    .paginate();

  const drivers = await features.query;
  const total = await Driver.countDocuments();

  res.json({
    success: true,
    count: drivers.length,
    total,
    page: features.page,
    data: drivers,
  });
});

export const getDriver = asyncHandler(async (req, res) => {
  const driver = await Driver.findById(req.params.id)
    .populate('user', 'name email phone')
    .populate('assignedVehicle');
  if (!driver) return res.status(404).json({ success: false, message: 'Driver not found' });
  res.json({ success: true, data: driver });
});

export const createDriver = asyncHandler(async (req, res) => {
  const { name, email, password, phone, ...driverData } = req.body;

  const user = await User.create({
    name,
    email,
    password: password || 'Driver@123',
    role: 'driver',
    phone,
  });

  const driver = await Driver.create({ ...driverData, user: user._id });
  user.driverProfile = driver._id;
  await user.save();

  res.status(201).json({ success: true, data: driver });
});

export const updateDriver = asyncHandler(async (req, res) => {
  const driver = await Driver.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate('user assignedVehicle');

  if (!driver) return res.status(404).json({ success: false, message: 'Driver not found' });

  if (req.body.assignedVehicle && req.io) {
    await createNotification({
      recipient: driver.user,
      type: 'driver_assigned',
      title: 'Vehicle Assigned',
      message: 'You have been assigned a new vehicle',
      io: req.io,
    });
  }

  res.json({ success: true, data: driver });
});

export const deleteDriver = asyncHandler(async (req, res) => {
  const driver = await Driver.findById(req.params.id);
  if (!driver) return res.status(404).json({ success: false, message: 'Driver not found' });
  await User.findByIdAndDelete(driver.user);
  await driver.deleteOne();
  res.json({ success: true, message: 'Driver removed' });
});

export const recordAttendance = asyncHandler(async (req, res) => {
  const driver = await Driver.findById(req.params.id);
  if (!driver) return res.status(404).json({ success: false, message: 'Driver not found' });
  driver.attendance.push(req.body);
  await driver.save();
  res.json({ success: true, data: driver });
});

export const getDriverAnalytics = asyncHandler(async (req, res) => {
  const driver = await Driver.findById(req.params.id);
  if (!driver) return res.status(404).json({ success: false, message: 'Driver not found' });

  const Shipment = (await import('../models/Shipment.js')).default;
  const trips = await Shipment.find({ assignedDriver: driver._id }).limit(50);
  const analytics = analyzeDriverBehavior(driver, trips);

  res.json({ success: true, data: analytics });
});

export const addViolation = asyncHandler(async (req, res) => {
  const driver = await Driver.findById(req.params.id);
  if (!driver) return res.status(404).json({ success: false, message: 'Driver not found' });
  driver.violations.push(req.body);
  if (driver.rating > 1) driver.rating -= 0.2;
  await driver.save();
  res.json({ success: true, data: driver });
});
