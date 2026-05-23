import express from 'express';
import {
  getShipments,
  getShipment,
  createShipment,
  updateShipment,
  assignShipment,
  uploadProofOfDelivery,
  generateInvoice,
} from '../controllers/shipmentController.js';
import { protect, authorize } from '../middleware/auth.js';
import { uploadFields } from '../middleware/upload.js';

const router = express.Router();
router.use(protect);

router
  .route('/')
  .get(getShipments)
  .post(
    authorize('super_admin', 'transport_manager', 'dispatcher', 'client', 'warehouse_staff'),
    createShipment
  );

router
  .route('/:id')
  .get(getShipment)
  .put(authorize('super_admin', 'transport_manager', 'dispatcher', 'driver'), updateShipment);

router.put('/:id/assign', authorize('super_admin', 'transport_manager', 'dispatcher'), assignShipment);
router.post('/:id/invoice', authorize('super_admin', 'transport_manager', 'dispatcher'), generateInvoice);
router.post(
  '/:id/pod',
  authorize('driver', 'super_admin', 'transport_manager'),
  uploadFields,
  uploadProofOfDelivery
);

export default router;
