import Route from '../models/Route.js';
import asyncHandler from '../utils/asyncHandler.js';
import { optimizeRoute } from '../services/aiService.js';

export const getRoutes = asyncHandler(async (req, res) => {
  const routes = await Route.find()
    .populate('assignedShipments', 'shipmentId status clientName')
    .sort('-createdAt');
  res.json({ success: true, count: routes.length, data: routes });
});

export const getRoute = asyncHandler(async (req, res) => {
  const route = await Route.findById(req.params.id).populate('assignedShipments');
  if (!route) return res.status(404).json({ success: false, message: 'Route not found' });
  res.json({ success: true, data: route });
});

export const createRoute = asyncHandler(async (req, res) => {
  req.body.createdBy = req.user._id;
  const route = await Route.create(req.body);
  res.status(201).json({ success: true, data: route });
});

export const optimizeRouteHandler = asyncHandler(async (req, res) => {
  const { origin, destination, stops } = req.body;
  const optimized = optimizeRoute(origin, destination, stops);

  const route = await Route.findByIdAndUpdate(
    req.params.id,
    {
      stops: optimized.optimizedOrder,
      distance: optimized.distance,
      estimatedDuration: optimized.estimatedDuration,
      fuelEstimate: optimized.fuelEstimate,
      tollEstimate: optimized.tollEstimate,
      suggestions: optimized.suggestions,
      status: 'active',
    },
    { new: true }
  );

  res.json({ success: true, data: route, optimization: optimized });
});

export const updateRoute = asyncHandler(async (req, res) => {
  const route = await Route.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!route) return res.status(404).json({ success: false, message: 'Route not found' });
  res.json({ success: true, data: route });
});

export const deleteRoute = asyncHandler(async (req, res) => {
  await Route.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Route deleted' });
});
