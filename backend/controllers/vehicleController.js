import Vehicle from '../models/Vehicle.js';
import asyncHandler from '../utils/asyncHandler.js';
import APIFeatures from '../utils/apiFeatures.js';
import { cacheDel } from '../config/redis.js';

export const getVehicles = asyncHandler(async (req, res) => {
  const features = new APIFeatures(Vehicle.find(), req.query)
    .filter()
    .search(['vehicleNumber', 'rcNumber', 'make', 'model'])
    .sort()
    .limitFields()
    .paginate();

  const vehicles = await features.query.populate('assignedDriver', 'licenseNumber user');
  const total = await Vehicle.countDocuments(
    req.query.status ? { status: req.query.status } : {}
  );

  res.json({
    success: true,
    count: vehicles.length,
    total,
    page: features.page,
    pages: Math.ceil(total / features.limit),
    data: vehicles,
  });
});

export const getVehicle = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findById(req.params.id).populate({
    path: 'assignedDriver',
    populate: { path: 'user', select: 'name email phone' },
  });
  if (!vehicle) return res.status(404).json({ success: false, message: 'Vehicle not found' });
  res.json({ success: true, data: vehicle });
});

export const createVehicle = asyncHandler(async (req, res) => {
  req.body.createdBy = req.user._id;
  if (req.files?.image?.[0]) req.body.image = `/uploads/${req.files.image[0].filename}`;
  if (req.files?.documents) {
    req.body.documents = req.files.documents.map((f) => ({
      name: f.originalname,
      url: `/uploads/${f.filename}`,
      uploadedAt: new Date(),
    }));
  }
  const vehicle = await Vehicle.create(req.body);
  await cacheDel('dashboard:*');
  res.status(201).json({ success: true, data: vehicle });
});

export const updateVehicle = asyncHandler(async (req, res) => {
  let vehicle = await Vehicle.findById(req.params.id);
  if (!vehicle) return res.status(404).json({ success: false, message: 'Vehicle not found' });

  if (req.files?.image?.[0]) req.body.image = `/uploads/${req.files.image[0].filename}`;
  vehicle = await Vehicle.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  await cacheDel('dashboard:*');
  res.json({ success: true, data: vehicle });
});

export const deleteVehicle = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findByIdAndDelete(req.params.id);
  if (!vehicle) return res.status(404).json({ success: false, message: 'Vehicle not found' });
  res.json({ success: true, message: 'Vehicle removed' });
});

export const addMaintenanceHistory = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findById(req.params.id);
  if (!vehicle) return res.status(404).json({ success: false, message: 'Vehicle not found' });
  vehicle.maintenanceHistory.push(req.body);
  await vehicle.save();
  res.json({ success: true, data: vehicle });
});
