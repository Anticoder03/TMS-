import Shipment from '../models/Shipment.js';
import Vehicle from '../models/Vehicle.js';
import FuelLog from '../models/FuelLog.js';
import Driver from '../models/Driver.js';
import asyncHandler from '../utils/asyncHandler.js';
import { generatePDFReport, generateCSV } from '../services/reportService.js';

export const getDeliveryReport = asyncHandler(async (req, res) => {
  const shipments = await Shipment.find()
    .select('shipmentId clientName status deliveryDate actualDeliveryDate invoice.total delayReason')
    .sort('-createdAt')
    .limit(500);

  if (req.query.format === 'csv') {
    const csv = generateCSV(
      ['shipmentId', 'clientName', 'status', 'deliveryDate', 'total'],
      shipments.map((s) => ({
        shipmentId: s.shipmentId,
        clientName: s.clientName,
        status: s.status,
        deliveryDate: s.deliveryDate,
        total: s.invoice?.total || 0,
      }))
    );
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=delivery_report.csv');
    return res.send(csv);
  }

  if (req.query.format === 'pdf') {
    return generatePDFReport('Delivery Performance Report', shipments, res);
  }

  const stats = await Shipment.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 }, revenue: { $sum: '$invoice.total' } } },
  ]);

  res.json({ success: true, stats, data: shipments });
});

export const getVehicleUtilization = asyncHandler(async (req, res) => {
  const vehicles = await Vehicle.find().select('vehicleNumber status category mileage');
  const utilization = await Shipment.aggregate([
    { $match: { assignedVehicle: { $exists: true } } },
    { $group: { _id: '$assignedVehicle', trips: { $sum: 1 } } },
  ]);

  res.json({ success: true, vehicles, utilization });
});

export const getFuelReport = asyncHandler(async (req, res) => {
  const report = await FuelLog.aggregate([
    {
      $group: {
        _id: '$vehicle',
        totalFuel: { $sum: '$quantity' },
        totalCost: { $sum: '$totalCost' },
        avgMileage: { $avg: '$mileage' },
      },
    },
    { $lookup: { from: 'vehicles', localField: '_id', foreignField: '_id', as: 'vehicle' } },
    { $unwind: '$vehicle' },
  ]);

  if (req.query.format === 'csv') {
    const csv = generateCSV(
      ['vehicleNumber', 'totalFuel', 'totalCost', 'avgMileage'],
      report.map((r) => ({
        vehicleNumber: r.vehicle.vehicleNumber,
        totalFuel: r.totalFuel,
        totalCost: r.totalCost,
        avgMileage: r.avgMileage?.toFixed(2),
      }))
    );
    res.setHeader('Content-Type', 'text/csv');
    return res.send(csv);
  }

  res.json({ success: true, data: report });
});

export const getDriverEfficiency = asyncHandler(async (req, res) => {
  const drivers = await Driver.find()
    .populate('user', 'name')
    .select('rating totalTrips availability violations');

  const efficiency = await Shipment.aggregate([
    { $match: { assignedDriver: { $exists: true } } },
    {
      $group: {
        _id: '$assignedDriver',
        total: { $sum: 1 },
        delivered: { $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] } },
        delayed: { $sum: { $cond: [{ $eq: ['$status', 'delayed'] }, 1, 0] } },
      },
    },
  ]);

  res.json({ success: true, drivers, efficiency });
});

export const getExpensesReport = asyncHandler(async (req, res) => {
  const startOfYear = new Date(new Date().getFullYear(), 0, 1);

  const [fuel, maintenance, shipments] = await Promise.all([
    FuelLog.aggregate([
      { $match: { date: { $gte: startOfYear } } },
      { $group: { _id: { $month: '$date' }, cost: { $sum: '$totalCost' } } },
    ]),
    (await import('../models/MaintenanceLog.js')).default.aggregate([
      { $match: { serviceDate: { $gte: startOfYear } } },
      { $group: { _id: { $month: '$serviceDate' }, cost: { $sum: '$cost' } } },
    ]),
    Shipment.aggregate([
      { $match: { createdAt: { $gte: startOfYear } } },
      { $group: { _id: { $month: '$createdAt' }, revenue: { $sum: '$invoice.total' } } },
    ]),
  ]);

  res.json({ success: true, data: { fuel, maintenance, shipments } });
});
