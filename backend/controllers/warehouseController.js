import WarehouseDispatch from '../models/WarehouseDispatch.js';
import Shipment from '../models/Shipment.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getDispatches = asyncHandler(async (req, res) => {
  const dispatches = await WarehouseDispatch.find()
    .populate('shipment', 'shipmentId clientName status')
    .populate('vehicle', 'vehicleNumber')
    .populate({ path: 'driver', populate: { path: 'user', select: 'name' } })
    .sort('-createdAt');
  res.json({ success: true, count: dispatches.length, data: dispatches });
});

export const createDispatch = asyncHandler(async (req, res) => {
  req.body.createdBy = req.user._id;
  const dispatch = await WarehouseDispatch.create(req.body);

  await Shipment.findByIdAndUpdate(req.body.shipment, {
    status: 'scheduled',
  });

  if (req.io) req.io.emit('dispatch:created', dispatch);
  res.status(201).json({ success: true, data: dispatch });
});

export const updateDispatch = asyncHandler(async (req, res) => {
  const dispatch = await WarehouseDispatch.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
  }).populate('shipment vehicle driver');

  if (req.body.loadingStatus === 'dispatched') {
    await Shipment.findByIdAndUpdate(dispatch.shipment, { status: 'dispatched' });
    if (req.io) req.io.emit('dispatch:departed', dispatch);
  }

  res.json({ success: true, data: dispatch });
});
