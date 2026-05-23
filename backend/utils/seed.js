import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Vehicle from '../models/Vehicle.js';
import Driver from '../models/Driver.js';
import Shipment from '../models/Shipment.js';
import connectDB from '../config/db.js';

const seed = async () => {
  await connectDB();
  await Promise.all([User.deleteMany(), Vehicle.deleteMany(), Driver.deleteMany(), Shipment.deleteMany()]);

  const admin = await User.create({
    name: 'Super Admin',
    email: 'admin@tms.com',
    password: 'Admin@123',
    role: 'super_admin',
    phone: '+919999999999',
  });

  const manager = await User.create({
    name: 'Transport Manager',
    email: 'manager@tms.com',
    password: 'Manager@123',
    role: 'transport_manager',
  });

  const dispatcher = await User.create({
    name: 'Dispatcher',
    email: 'dispatcher@tms.com',
    password: 'Dispatch@123',
    role: 'dispatcher',
  });

  const client = await User.create({
    name: 'ABC Manufacturing',
    email: 'client@tms.com',
    password: 'Client@123',
    role: 'client',
    company: 'ABC Manufacturing Pvt Ltd',
  });

  const driverUser = await User.create({
    name: 'Rajesh Kumar',
    email: 'driver@tms.com',
    password: 'Driver@123',
    role: 'driver',
    phone: '+919888888888',
  });

  const vehicles = await Vehicle.insertMany([
    {
      vehicleNumber: 'MH12AB1234',
      category: 'truck',
      rcNumber: 'RC123456',
      fuelType: 'diesel',
      capacity: { value: 10, unit: 'tons' },
      status: 'available',
      currentLocation: { type: 'Point', coordinates: [77.209, 28.6139], address: 'Delhi NCR' },
      make: 'Tata',
      model: 'LPT 1613',
      year: 2022,
      insuranceDetails: { provider: 'ICICI', policyNumber: 'POL001', expiryDate: new Date('2026-12-31') },
      createdBy: admin._id,
    },
    {
      vehicleNumber: 'DL01CD5678',
      category: 'van',
      rcNumber: 'RC789012',
      fuelType: 'diesel',
      capacity: { value: 2, unit: 'tons' },
      status: 'available',
      currentLocation: { type: 'Point', coordinates: [77.1025, 28.7041], address: 'Gurgaon' },
      make: 'Mahindra',
      model: 'Bolero Pickup',
      year: 2023,
      createdBy: admin._id,
    },
  ]);

  const driver = await Driver.create({
    user: driverUser._id,
    licenseNumber: 'DL0420210012345',
    licenseExpiry: new Date('2028-06-30'),
    experience: 8,
    assignedVehicle: vehicles[0]._id,
    availability: 'available',
    rating: 4.8,
    totalTrips: 156,
  });

  driverUser.driverProfile = driver._id;
  await driverUser.save();
  vehicles[0].assignedDriver = driver._id;
  await vehicles[0].save();

  await Shipment.create({
    shipmentId: 'SHP-DEMO-0001',
    client: client._id,
    clientName: client.name,
    clientEmail: client.email,
    pickupLocation: { address: 'Plot 12, MIDC Pune', coordinates: [73.8567, 18.5204] },
    destination: { address: 'Sector 62, Noida', coordinates: [77.391, 28.5355] },
    productDetails: { name: 'Industrial Components', description: 'Steel parts batch #4421' },
    weight: { value: 2500, unit: 'kg' },
    quantity: 50,
    deliveryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    status: 'scheduled',
    assignedVehicle: vehicles[0]._id,
    assignedDriver: driver._id,
    priority: 'high',
    createdBy: dispatcher._id,
  });

  console.log('Seed completed!');
  console.log('Admin: admin@tms.com / Admin@123');
  console.log('Manager: manager@tms.com / Manager@123');
  console.log('Dispatcher: dispatcher@tms.com / Dispatch@123');
  console.log('Driver: driver@tms.com / Driver@123');
  console.log('Client: client@tms.com / Client@123');
  process.exit(0);
};

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
