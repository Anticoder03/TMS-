import mongoose from 'mongoose';

const stopSchema = new mongoose.Schema({
  address: String,
  coordinates: [Number],
  sequence: Number,
  estimatedArrival: Date,
  actualArrival: Date,
  status: { type: String, enum: ['pending', 'completed', 'skipped'], default: 'pending' },
});

const routeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    origin: { address: String, coordinates: [Number] },
    destination: { address: String, coordinates: [Number] },
    stops: [stopSchema],
    distance: { value: Number, unit: { type: String, default: 'km' } },
    estimatedDuration: Number,
    tollEstimate: Number,
    fuelEstimate: Number,
    optimizedPath: [{ lat: Number, lng: Number }],
    trafficAware: { type: Boolean, default: false },
    suggestions: [String],
    assignedShipments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Shipment' }],
    status: { type: String, enum: ['draft', 'active', 'completed', 'archived'], default: 'draft' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

routeSchema.index({ status: 1 });

export default mongoose.model('Route', routeSchema);
