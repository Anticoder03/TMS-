import mongoose from 'mongoose';

const warehouseDispatchSchema = new mongoose.Schema(
  {
    dispatchId: { type: String, unique: true },
    shipment: { type: mongoose.Schema.Types.ObjectId, ref: 'Shipment', required: true },
    warehouse: { name: String, location: String },
    dockNumber: String,
    scheduledLoadingTime: Date,
    actualLoadingTime: Date,
    scheduledDeparture: Date,
    actualDeparture: Date,
    loadingStatus: {
      type: String,
      enum: ['pending', 'loading', 'loaded', 'dispatched'],
      default: 'pending',
    },
    inventoryItems: [{
      sku: String,
      name: String,
      quantity: Number,
      weight: Number,
      loaded: { type: Boolean, default: false },
    }],
    assignedStaff: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' },
    driver: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver' },
    notes: String,
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

warehouseDispatchSchema.pre('validate', function (next) {
  if (!this.dispatchId) {
    this.dispatchId = `DSP-${Date.now().toString(36).toUpperCase()}`;
  }
  next();
});

export default mongoose.model('WarehouseDispatch', warehouseDispatchSchema);
