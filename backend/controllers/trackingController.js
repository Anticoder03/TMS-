import TrackingHistory from '../models/TrackingHistory.js';
import Vehicle from '../models/Vehicle.js';
import Shipment from '../models/Shipment.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getLiveTracking = asyncHandler(async (req, res) => {
  const vehicles = await Vehicle.find({
    status: { $in: ['in_transit', 'available'] },
  })
    .populate({ path: 'assignedDriver', populate: { path: 'user', select: 'name phone' } })
    .select('vehicleNumber category status currentLocation gpsDeviceId assignedDriver');

  res.json({ success: true, data: vehicles });
});

export const updateLocation = asyncHandler(async (req, res) => {
  const { vehicleId, shipmentId, coordinates, address, speed, heading, event } = req.body;

  const tracking = await TrackingHistory.create({
    vehicle: vehicleId,
    shipment: shipmentId,
    location: { type: 'Point', coordinates, address },
    speed,
    heading,
    event: event || 'location_update',
    eta: req.body.eta,
  });

  if (vehicleId) {
    await Vehicle.findByIdAndUpdate(vehicleId, {
      currentLocation: { type: 'Point', coordinates, address },
      status: 'in_transit',
    });
  }

  if (shipmentId) {
    await Shipment.findByIdAndUpdate(shipmentId, {
      $push: { trackingHistory: tracking._id },
      estimatedArrival: req.body.eta,
    });
  }

  if (req.io) {
    req.io.emit('tracking:update', {
      vehicleId,
      shipmentId,
      coordinates,
      address,
      speed,
      timestamp: tracking.createdAt,
    });
  }

  res.json({ success: true, data: tracking });
});

export const getTrackingHistory = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.params.vehicleId) filter.vehicle = req.params.vehicleId;
  if (req.params.shipmentId) filter.shipment = req.params.shipmentId;

  const history = await TrackingHistory.find(filter)
    .sort('-createdAt')
    .limit(parseInt(req.query.limit, 10) || 100);

  res.json({ success: true, count: history.length, data: history });
});

export const simulateGPS = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findById(req.params.vehicleId);
  if (!vehicle) return res.status(404).json({ success: false, message: 'Vehicle not found' });

  const base = vehicle.currentLocation?.coordinates?.length === 2
    ? vehicle.currentLocation.coordinates
    : [77.209, 28.6139];

  const offset = (Math.random() - 0.5) * 0.05;
  const coordinates = [base[0] + offset, base[1] + offset];

  req.body = {
    vehicleId: vehicle._id,
    coordinates,
    address: `Simulated location near ${coordinates[1].toFixed(4)}, ${coordinates[0].toFixed(4)}`,
    speed: Math.floor(Math.random() * 60) + 20,
    heading: Math.floor(Math.random() * 360),
    event: 'location_update',
  };

  return updateLocation(req, res);
});
