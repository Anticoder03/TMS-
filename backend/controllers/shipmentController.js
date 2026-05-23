import Shipment from '../models/Shipment.js';
import asyncHandler from '../utils/asyncHandler.js';
import APIFeatures from '../utils/apiFeatures.js';
import { predictDeliveryDelay } from '../services/aiService.js';
import { notifyShipmentUpdate, createNotification } from '../services/notificationService.js';
import { cacheDel } from '../config/redis.js';

const populateOpts = [
  { path: 'assignedVehicle', select: 'vehicleNumber category status' },
  { path: 'assignedDriver', populate: { path: 'user', select: 'name phone' } },
  { path: 'route' },
  { path: 'client', select: 'name email company' },
];

export const getShipments = asyncHandler(async (req, res) => {
  let filter = {};
  if (req.user.role === 'client') filter.client = req.user._id;
  if (req.user.role === 'driver') {
    const Driver = (await import('../models/Driver.js')).default;
    const driver = await Driver.findOne({ user: req.user._id });
    if (driver) filter.assignedDriver = driver._id;
  }

  const features = new APIFeatures(
    Shipment.find(filter).populate(populateOpts),
    req.query
  )
    .filter()
    .search(['shipmentId', 'clientName', 'productDetails.name'])
    .sort()
    .paginate();

  const shipments = await features.query;
  const total = await Shipment.countDocuments(filter);

  res.json({
    success: true,
    count: shipments.length,
    total,
    page: features.page,
    data: shipments,
  });
});

export const getShipment = asyncHandler(async (req, res) => {
  const shipment = await Shipment.findById(req.params.id).populate(populateOpts);
  if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found' });
  res.json({ success: true, data: shipment });
});

export const createShipment = asyncHandler(async (req, res) => {
  req.body.createdBy = req.user._id;
  if (req.user.role === 'client') {
    req.body.client = req.user._id;
    req.body.clientName = req.user.name;
    req.body.clientEmail = req.user.email;
  }

  const prediction = predictDeliveryDelay(req.body);
  req.body.delayPrediction = prediction;

  const shipment = await Shipment.create(req.body);
  await cacheDel('dashboard:*');

  const populated = await Shipment.findById(shipment._id).populate(populateOpts);
  if (req.io) req.io.emit('shipment:created', populated);

  res.status(201).json({ success: true, data: populated });
});

export const updateShipment = asyncHandler(async (req, res) => {
  let shipment = await Shipment.findById(req.params.id);
  if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found' });

  const prevStatus = shipment.status;
  shipment = await Shipment.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate(populateOpts);

  if (req.body.status && req.body.status !== prevStatus && req.io) {
    const typeMap = {
      dispatched: 'delivery_dispatched',
      delayed: 'delivery_delayed',
      delivered: 'delivery_delivered',
    };
    if (typeMap[req.body.status]) {
      await notifyShipmentUpdate(shipment, typeMap[req.body.status], req.io);
    }
    req.io.emit('shipment:updated', shipment);
  }

  await cacheDel('dashboard:*');
  res.json({ success: true, data: shipment });
});

export const assignShipment = asyncHandler(async (req, res) => {
  const { assignedDriver, assignedVehicle, route } = req.body;
  const shipment = await Shipment.findByIdAndUpdate(
    req.params.id,
    {
      assignedDriver,
      assignedVehicle,
      route,
      status: 'scheduled',
      scheduledDate: new Date(),
    },
    { new: true }
  ).populate(populateOpts);

  if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found' });

  if (assignedDriver) {
    const driver = await (await import('../models/Driver.js')).default.findById(assignedDriver);
    if (driver) {
      await createNotification({
        recipient: driver.user,
        type: 'driver_assigned',
        title: 'New Shipment Assignment',
        message: `You are assigned to shipment ${shipment.shipmentId}`,
        relatedModel: 'Shipment',
        relatedId: shipment._id,
        io: req.io,
      });
    }
  }

  res.json({ success: true, data: shipment });
});

export const uploadProofOfDelivery = asyncHandler(async (req, res) => {
  const update = {
    proofOfDelivery: {
      notes: req.body.notes,
      deliveredAt: new Date(),
    },
    status: 'delivered',
    actualDeliveryDate: new Date(),
  };
  if (req.files?.proofOfDelivery?.[0]) {
    update.proofOfDelivery.image = `/uploads/${req.files.proofOfDelivery[0].filename}`;
  }
  if (req.files?.signature?.[0]) {
    update.proofOfDelivery.signature = `/uploads/${req.files.signature[0].filename}`;
  }

  const shipment = await Shipment.findByIdAndUpdate(req.params.id, update, { new: true }).populate(populateOpts);
  if (req.io) await notifyShipmentUpdate(shipment, 'delivery_delivered', req.io);

  res.json({ success: true, data: shipment });
});

export const generateInvoice = asyncHandler(async (req, res) => {
  const shipment = await Shipment.findById(req.params.id);
  if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found' });

  const amount = req.body.amount || shipment.weight?.value * 10 || 5000;
  const tax = amount * 0.18;
  shipment.invoice = {
    number: `INV-${shipment.shipmentId}`,
    amount,
    tax,
    total: amount + tax,
    generatedAt: new Date(),
  };
  await shipment.save();
  res.json({ success: true, data: shipment });
});
