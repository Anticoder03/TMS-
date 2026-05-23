import FuelLog from '../models/FuelLog.js';
import asyncHandler from '../utils/asyncHandler.js';
import { suggestFuelOptimization } from '../services/aiService.js';

export const getFuelLogs = asyncHandler(async (req, res) => {
  const filter = req.query.vehicle ? { vehicle: req.query.vehicle } : {};
  const logs = await FuelLog.find(filter)
    .populate('vehicle', 'vehicleNumber category')
    .populate({ path: 'driver', populate: { path: 'user', select: 'name' } })
    .sort('-date');
  res.json({ success: true, count: logs.length, data: logs });
});

export const createFuelLog = asyncHandler(async (req, res) => {
  req.body.loggedBy = req.user._id;
  if (req.body.quantity && req.body.costPerUnit) {
    req.body.totalCost = req.body.quantity * req.body.costPerUnit;
  }
  const log = await FuelLog.create(req.body);

  if (req.body.odometerReading && req.body.mileage) {
    await (await import('../models/Vehicle.js')).default.findByIdAndUpdate(
      req.body.vehicle,
      { mileage: req.body.odometerReading }
    );
  }

  res.status(201).json({ success: true, data: log });
});

export const getFuelAnalytics = asyncHandler(async (req, res) => {
  const startDate = req.query.startDate
    ? new Date(req.query.startDate)
    : new Date(new Date().setMonth(new Date().getMonth() - 6));

  const [byMonth, byVehicle, logs] = await Promise.all([
    FuelLog.aggregate([
      { $match: { date: { $gte: startDate } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$date' } },
          totalCost: { $sum: '$totalCost' },
          totalQuantity: { $sum: '$quantity' },
          avgMileage: { $avg: '$mileage' },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    FuelLog.aggregate([
      { $match: { date: { $gte: startDate } } },
      {
        $group: {
          _id: '$vehicle',
          totalCost: { $sum: '$totalCost' },
          totalQuantity: { $sum: '$quantity' },
          avgMileage: { $avg: '$mileage' },
        },
      },
      { $lookup: { from: 'vehicles', localField: '_id', foreignField: '_id', as: 'vehicle' } },
      { $unwind: '$vehicle' },
    ]),
    FuelLog.find({ date: { $gte: startDate } }).populate('vehicle', 'vehicleNumber'),
  ]);

  const optimization = suggestFuelOptimization(logs);

  res.json({
    success: true,
    data: { byMonth, byVehicle, optimization },
  });
});
