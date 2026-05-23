import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import {
  Package, Truck, Wrench, Clock, Users, Fuel, DollarSign, TrendingUp,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line,
} from 'recharts';
import StatCard from '../components/ui/StatCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { fetchDashboard } from '../store/slices/dashboardSlice';
import { getSocket, isSocketEnabled } from '../services/socket';
import { STATUS_COLORS } from '../utils/roles';

const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#6b7280'];

export default function Dashboard() {
  const dispatch = useDispatch();
  const { data, loading } = useSelector((s) => s.dashboard);

  useEffect(() => {
    dispatch(fetchDashboard());
    const socket = getSocket();
    if (socket) {
      socket.on('shipment:updated', () => dispatch(fetchDashboard()));
      socket.on('tracking:update', () => dispatch(fetchDashboard()));
      return undefined;
    }
    if (!isSocketEnabled()) {
      const interval = setInterval(() => dispatch(fetchDashboard()), 30000);
      return () => clearInterval(interval);
    }
  }, [dispatch]);

  if (loading && !data) return <LoadingSpinner />;

  const kpis = data?.kpis || {};
  const stats = [
    { title: 'Total Deliveries', value: kpis.totalDeliveries || 0, icon: Package },
    { title: 'Active Vehicles', value: kpis.activeVehicles || 0, icon: Truck },
    { title: 'In Maintenance', value: kpis.maintenanceVehicles || 0, icon: Wrench },
    { title: 'Delayed Deliveries', value: kpis.delayedDeliveries || 0, icon: Clock },
    { title: 'Available Drivers', value: kpis.availableDrivers || 0, icon: Users },
    { title: 'Fuel (L/month)', value: Math.round(kpis.fuelConsumption || 0), icon: Fuel },
    { title: 'Monthly Cost', value: `₹${(kpis.monthlyLogisticsCost || 0).toLocaleString()}`, icon: DollarSign },
    { title: 'Performance', value: kpis.deliveryPerformance || 0, icon: TrendingUp, suffix: '%' },
  ];

  const pieData = (data?.charts?.deliveryByStatus || []).map((d) => ({
    name: d._id?.replace('_', ' ') || 'Unknown',
    value: d.count,
  }));

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Logistics Dashboard</h1>
        <p className="text-slate-500">Real-time overview of your transport operations</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <StatCard key={s.title} {...s} index={i} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-5">
          <h3 className="font-semibold mb-4 text-slate-800 dark:text-white">Monthly Deliveries</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={data?.charts?.monthlyDeliveries || []}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="deliveries" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card p-5">
          <h3 className="font-semibold mb-4 text-slate-800 dark:text-white">Delivery by Status</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="glass-card p-5">
        <h3 className="font-semibold mb-4 text-slate-800 dark:text-white">Recent Dispatch Activities</h3>
        <div className="space-y-3">
          {(data?.recentDispatches || []).map((s) => (
            <div key={s._id} className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50">
              <div>
                <p className="font-medium text-slate-800 dark:text-white">{s.shipmentId}</p>
                <p className="text-sm text-slate-500">{s.clientName}</p>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[s.status] || ''}`}>
                {s.status?.replace('_', ' ')}
              </span>
            </div>
          ))}
          {!data?.recentDispatches?.length && (
            <p className="text-center text-slate-500 py-4">No active dispatches</p>
          )}
        </div>
      </div>
    </div>
  );
}
