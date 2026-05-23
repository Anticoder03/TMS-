import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  LayoutDashboard, Truck, Users, Package, MapPin, Route,
  Wrench, Fuel, BarChart3, Settings, Warehouse, X,
} from 'lucide-react';
import { hasPermission } from '../utils/roles';

const navItems = [
  { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', page: 'dashboard' },
  { path: '/vehicles', icon: Truck, label: 'Vehicles', page: 'vehicles' },
  { path: '/drivers', icon: Users, label: 'Drivers', page: 'drivers' },
  { path: '/shipments', icon: Package, label: 'Shipments', page: 'shipments' },
  { path: '/tracking', icon: MapPin, label: 'Live Tracking', page: 'tracking' },
  { path: '/routes', icon: Route, label: 'Routes', page: 'routes' },
  { path: '/maintenance', icon: Wrench, label: 'Maintenance', page: 'maintenance' },
  { path: '/fuel', icon: Fuel, label: 'Fuel Logs', page: 'fuel' },
  { path: '/warehouse', icon: Warehouse, label: 'Warehouse', page: 'warehouse' },
  { path: '/reports', icon: BarChart3, label: 'Reports', page: 'reports' },
  { path: '/settings', icon: Settings, label: 'Settings', page: 'settings' },
];

export default function Sidebar({ open, onClose }) {
  const { user } = useSelector((s) => s.auth);
  const filtered = navItems.filter((item) => hasPermission(user?.role, item.page));

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={onClose} />}
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transform transition-transform ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="flex items-center justify-between p-5 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary-600 to-cyan-500 flex items-center justify-center">
              <Truck className="text-white" size={20} />
            </div>
            <div>
              <h1 className="font-bold text-sm text-slate-800 dark:text-white">Manufacturing TMS</h1>
              <p className="text-xs text-slate-500">Logistics Platform</p>
            </div>
          </div>
          <button className="lg:hidden p-1" onClick={onClose}><X size={20} /></button>
        </div>
        <nav className="p-3 space-y-1">
          {filtered.map(({ path, icon: Icon, label }) => (
            <NavLink
              key={path}
              to={path}
              onClick={onClose}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={20} />
              <span className="font-medium">{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
