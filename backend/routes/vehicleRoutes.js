import express from 'express';
import {
  getVehicles,
  getVehicle,
  createVehicle,
  updateVehicle,
  deleteVehicle,
  addMaintenanceHistory,
} from '../controllers/vehicleController.js';
import { protect, authorize } from '../middleware/auth.js';
import { uploadFields } from '../middleware/upload.js';

const router = express.Router();
router.use(protect);

router
  .route('/')
  .get(getVehicles)
  .post(authorize('super_admin', 'transport_manager'), uploadFields, createVehicle);

router
  .route('/:id')
  .get(getVehicle)
  .put(authorize('super_admin', 'transport_manager'), uploadFields, updateVehicle)
  .delete(authorize('super_admin', 'transport_manager'), deleteVehicle);

router.post('/:id/maintenance', authorize('super_admin', 'transport_manager'), addMaintenanceHistory);

export default router;
