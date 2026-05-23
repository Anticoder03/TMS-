import mongoose from 'mongoose';

const shipmentSchema = new mongoose.Schema(
  {
    shipmentId: { type: String, unique: true, required: true },
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    clientName: { type: String, required: true },
    clientEmail: String,
    clientPhone: String,
    pickupLocation: {
      address: String,
      coordinates: { type: [Number], default: [0, 0] },
      contactPerson: String,
      contactPhone: String,
    },
    destination: {
      address: String,
      coordinates: { type: [Number], default: [0, 0] },
      contactPerson: String,
      contactPhone: String,
    },
    productDetails: {
      name: String,
      description: String,
      sku: String,
    },
    weight: { value: Number, unit: { type: String, default: 'kg' } },
    quantity: { type: Number, default: 1 },
    deliveryDate: { type: Date, required: true },
    scheduledDate: Date,
    route: { type: mongoose.Schema.Types.ObjectId, ref: 'Route' },
    assignedVehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' },
    assignedDriver: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver' },
    status: {
      type: String,
      enum: ['pending', 'scheduled', 'dispatched', 'in_transit', 'delivered', 'delayed', 'cancelled'],
      default: 'pending',
    },
    priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
    proofOfDelivery: { image: String, signature: String, notes: String, deliveredAt: Date },
    invoice: {
      number: String,
      amount: Number,
      tax: Number,
      total: Number,
      generatedAt: Date,
      url: String,
    },
    estimatedArrival: Date,
    actualDeliveryDate: Date,
    delayReason: String,
    delayPrediction: { probability: Number, reason: String },
    trackingHistory: [{ type: mongoose.Schema.Types.ObjectId, ref: 'TrackingHistory' }],
    dispatchNotes: String,
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

shipmentSchema.index({ shipmentId: 1, status: 1, deliveryDate: 1 });
shipmentSchema.index({ client: 1, status: 1 });

shipmentSchema.pre('validate', async function (next) {
  if (!this.shipmentId) {
    const count = await mongoose.model('Shipment').countDocuments();
    this.shipmentId = `SHP-${Date.now().toString(36).toUpperCase()}-${(count + 1).toString().padStart(4, '0')}`;
  }
  next();
});

export default mongoose.model('Shipment', shipmentSchema);
