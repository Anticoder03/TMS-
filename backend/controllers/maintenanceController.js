import MaintenanceLog from '../models/MaintenanceLog.js';
import Vehicle from '../models/Vehicle.js';
import asyncHandler from '../utils/asyncHandler.js';
import { createNotification } from '../services/notificationService.js';

export const getMaintenanceLogs = asyncHandler(async (req, res) => {
  const filter = req.query.vehicle ? { vehicle: req.query.vehicle } : {};
  const logs = await MaintenanceLog.find(filter)
    .populate('vehicle', 'vehicleNumber category')
    .sort('-serviceDate');
  res.json({ success: true, count: logs.length, data: logs });
});

export const createMaintenanceLog = asyncHandler(async (req, res) => {
  req.body.performedBy = req.user._id;
  const log = await MaintenanceLog.create(req.body);

  if (req.body.status === 'scheduled') {
    await Vehicle.findByIdAndUpdate(req.body.vehicle, { status: 'under_maintenance' });
  }

  res.status(201).json({ success: true, data: log });
});

export const updateMaintenanceLog = asyncHandler(async (req, res) => {
  const log = await MaintenanceLog.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!log) return res.status(404).json({ success: false, message: 'Log not found' });

  if (req.body.status === 'completed') {
    await Vehicle.findByIdAndUpdate(log.vehicle, { status: 'available' });
  }

  res.json({ success: true, data: log });
});

export const getUpcomingMaintenance = asyncHandler(async (req, res) => {
  const in30Days = new Date();
  in30Days.setDate(in30Days.getDate() + 30);

  const upcoming = await MaintenanceLog.find({
    nextDueDate: { $lte: in30Days },
    status: { $in: ['scheduled', 'overdue'] },
  }).populate('vehicle', 'vehicleNumber insuranceDetails');

  res.json({ success: true, data: upcoming });
});

export const sendMaintenanceReminders = asyncHandler(async (req, res) => {
  const in7Days = new Date();
  in7Days.setDate(in7Days.getDate() + 7);

  const due = await MaintenanceLog.find({
    nextDueDate: { $lte: in7Days },
    reminderSent: false,
  }).populate('vehicle');

  const managers = await (await import('../models/User.js')).default.find({
    role: { $in: ['transport_manager', 'super_admin'] },
  });

  for (const log of due) {
    for (const manager of managers) {
      await createNotification({
        recipient: manager._id,
        type: 'maintenance_due',
        title: 'Maintenance Due',
        message: `${log.type} due for vehicle ${log.vehicle?.vehicleNumber}`,
        relatedModel: 'MaintenanceLog',
        relatedId: log._id,
        sendEmailAlert: true,
        io: req.io,
      });
    }
    log.reminderSent = true;
    await log.save();
  }

  res.json({ success: true, remindersSent: due.length });
});
