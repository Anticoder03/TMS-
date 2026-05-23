import express from 'express';
import {
  getDrivers,
  getDriver,
  createDriver,
  updateDriver,
  deleteDriver,
  recordAttendance,
  getDriverAnalytics,
  addViolation,
} from '../controllers/driverController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

router
  .route('/')
  .get(authorize('super_admin', 'transport_manager', 'dispatcher'), getDrivers)
  .post(authorize('super_admin', 'transport_manager'), createDriver);

router
  .route('/:id')
  .get(getDriver)
  .put(authorize('super_admin', 'transport_manager', 'dispatcher'), updateDriver)
  .delete(authorize('super_admin', 'transport_manager'), deleteDriver);

router.post('/:id/attendance', authorize('super_admin', 'transport_manager'), recordAttendance);
router.get('/:id/analytics', authorize('super_admin', 'transport_manager'), getDriverAnalytics);
router.post('/:id/violations', authorize('super_admin', 'transport_manager'), addViolation);

export default router;
