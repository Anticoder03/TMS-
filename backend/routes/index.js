import express from 'express';
import authRoutes from './authRoutes.js';
import vehicleRoutes from './vehicleRoutes.js';
import driverRoutes from './driverRoutes.js';
import shipmentRoutes from './shipmentRoutes.js';
import { getDashboardStats } from '../controllers/dashboardController.js';
import {
  getLiveTracking,
  updateLocation,
  getTrackingHistory,
  simulateGPS,
} from '../controllers/trackingController.js';
import {
  getRoutes,
  getRoute,
  createRoute,
  updateRoute,
  deleteRoute,
  optimizeRouteHandler,
} from '../controllers/routeController.js';
import {
  getMaintenanceLogs,
  createMaintenanceLog,
  updateMaintenanceLog,
  getUpcomingMaintenance,
} from '../controllers/maintenanceController.js';
import { getFuelLogs, createFuelLog, getFuelAnalytics } from '../controllers/fuelController.js';
import { getDispatches, createDispatch, updateDispatch } from '../controllers/warehouseController.js';
import {
  getNotifications,
  markAsRead,
  markAllRead,
} from '../controllers/notificationController.js';
import {
  getDeliveryReport,
  getVehicleUtilization,
  getFuelReport,
  getDriverEfficiency,
  getExpensesReport,
} from '../controllers/reportController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/health', (req, res) => res.json({ success: true, message: 'TMS API Running' }));

router.use('/auth', authRoutes);
router.use('/vehicles', vehicleRoutes);
router.use('/drivers', driverRoutes);
router.use('/shipments', shipmentRoutes);

router.get('/dashboard', protect, getDashboardStats);

router.get('/tracking/live', protect, getLiveTracking);
router.post('/tracking/update', protect, updateLocation);
router.get('/tracking/history/:vehicleId?', protect, getTrackingHistory);
router.post('/tracking/simulate/:vehicleId', protect, authorize('super_admin', 'transport_manager', 'dispatcher'), simulateGPS);

router.use('/routes', protect);
router.route('/routes').get(getRoutes).post(authorize('super_admin', 'transport_manager', 'dispatcher'), createRoute);
router.route('/routes/:id').get(getRoute).put(updateRoute).delete(authorize('super_admin', 'transport_manager'), deleteRoute);
router.post('/routes/:id/optimize', authorize('super_admin', 'transport_manager', 'dispatcher'), optimizeRouteHandler);

router.get('/maintenance', protect, getMaintenanceLogs);
router.post('/maintenance', protect, authorize('super_admin', 'transport_manager'), createMaintenanceLog);
router.put('/maintenance/:id', protect, authorize('super_admin', 'transport_manager'), updateMaintenanceLog);
router.get('/maintenance/upcoming', protect, getUpcomingMaintenance);

router.get('/fuel', protect, getFuelLogs);
router.post('/fuel', protect, authorize('super_admin', 'transport_manager', 'driver'), createFuelLog);
router.get('/fuel/analytics', protect, getFuelAnalytics);

router.get('/warehouse', protect, authorize('super_admin', 'transport_manager', 'warehouse_staff', 'dispatcher'), getDispatches);
router.post('/warehouse', protect, authorize('super_admin', 'transport_manager', 'warehouse_staff'), createDispatch);
router.put('/warehouse/:id', protect, authorize('super_admin', 'transport_manager', 'warehouse_staff'), updateDispatch);

router.get('/notifications', protect, getNotifications);
router.patch('/notifications/read', protect, markAsRead);
router.patch('/notifications/read-all', protect, markAllRead);

router.get('/reports/delivery', protect, authorize('super_admin', 'transport_manager'), getDeliveryReport);
router.get('/reports/vehicles', protect, authorize('super_admin', 'transport_manager'), getVehicleUtilization);
router.get('/reports/fuel', protect, authorize('super_admin', 'transport_manager'), getFuelReport);
router.get('/reports/drivers', protect, authorize('super_admin', 'transport_manager'), getDriverEfficiency);
router.get('/reports/expenses', protect, authorize('super_admin', 'transport_manager'), getExpensesReport);

export default router;
