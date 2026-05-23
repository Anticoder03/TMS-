import Vehicle from '../models/Vehicle.js';
import Driver from '../models/Driver.js';
import Shipment from '../models/Shipment.js';
import FuelLog from '../models/FuelLog.js';
import MaintenanceLog from '../models/MaintenanceLog.js';
import asyncHandler from '../utils/asyncHandler.js';
import { cacheGet, cacheSet } from '../config/redis.js';

export const getDashboardStats = asyncHandler(async (req, res) => {
  const cacheKey = 'dashboard:stats';
  const cached = await cacheGet(cacheKey);
  if (cached) return res.json({ success: true, data: cached, cached: true });

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    totalDeliveries,
    activeVehicles,
    maintenanceVehicles,
    delayedDeliveries,
    availableDrivers,
    monthlyFuel,
    monthlyShipments,
    recentDispatches,
    deliveryStats,
  ] = await Promise.all([
    Shipment.countDocuments({ status: 'delivered' }),
    Vehicle.countDocuments({ status: { $in: ['available', 'in_transit'] } }),
    Vehicle.countDocuments({ status: 'under_maintenance' }),
    Shipment.countDocuments({ status: 'delayed' }),
    Driver.countDocuments({ availability: 'available' }),
    FuelLog.aggregate([
      { $match: { date: { $gte: startOfMonth } } },
      { $group: { _id: null, total: { $sum: '$totalCost' }, quantity: { $sum: '$quantity' } } },
    ]),
    Shipment.find({ createdAt: { $gte: startOfMonth } }).select('status invoice.total'),
    Shipment.find({ status: { $in: ['dispatched', 'in_transit'] } })
      .populate('assignedDriver assignedVehicle', 'vehicleNumber user')
      .sort('-updatedAt')
      .limit(10)
      .lean(),
    Shipment.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ]);

  const delivered = await Shipment.countDocuments({ status: 'delivered' });
  const total = await Shipment.countDocuments();
  const deliveryPerformance = total ? Math.round((delivered / total) * 100) : 0;

  const monthlyCost = monthlyShipments.reduce((sum, s) => sum + (s.invoice?.total || 0), 0)
    + (monthlyFuel[0]?.total || 0);

  const last6Months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(d.getFullYear(), d.getMonth() + 1, 0);
    const count = await Shipment.countDocuments({
      createdAt: { $gte: d, $lte: end },
      status: 'delivered',
    });
    last6Months.push({
      month: d.toLocaleString('default', { month: 'short' }),
      deliveries: count,
    });
  }

  const data = {
    kpis: {
      totalDeliveries,
      activeVehicles,
      maintenanceVehicles,
      delayedDeliveries,
      availableDrivers,
      fuelConsumption: monthlyFuel[0]?.quantity || 0,
      monthlyLogisticsCost: monthlyCost,
      deliveryPerformance,
    },
    charts: {
      deliveryByStatus: deliveryStats,
      monthlyDeliveries: last6Months,
    },
    recentDispatches,
  };

  await cacheSet(cacheKey, data, 60);
  res.json({ success: true, data });
});
