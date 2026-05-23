export const ROLES = {
  super_admin: 'Super Admin',
  transport_manager: 'Transport Manager',
  dispatcher: 'Dispatcher',
  driver: 'Driver',
  warehouse_staff: 'Warehouse Staff',
  client: 'Client',
};

export const ROLE_PERMISSIONS = {
  super_admin: ['dashboard', 'vehicles', 'drivers', 'shipments', 'tracking', 'routes', 'maintenance', 'fuel', 'reports', 'settings', 'warehouse'],
  transport_manager: ['dashboard', 'vehicles', 'drivers', 'shipments', 'tracking', 'routes', 'maintenance', 'fuel', 'reports', 'settings', 'warehouse'],
  dispatcher: ['dashboard', 'shipments', 'tracking', 'routes', 'warehouse', 'drivers', 'vehicles'],
  driver: ['dashboard', 'shipments', 'tracking', 'fuel'],
  warehouse_staff: ['dashboard', 'warehouse', 'shipments'],
  client: ['dashboard', 'shipments', 'tracking'],
};

export const hasPermission = (role, page) =>
  ROLE_PERMISSIONS[role]?.includes(page) ?? false;

export const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-800',
  scheduled: 'bg-blue-100 text-blue-800',
  dispatched: 'bg-indigo-100 text-indigo-800',
  in_transit: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  delayed: 'bg-red-100 text-red-800',
  cancelled: 'bg-gray-100 text-gray-800',
  available: 'bg-green-100 text-green-800',
  under_maintenance: 'bg-orange-100 text-orange-800',
  out_of_service: 'bg-red-100 text-red-800',
};
