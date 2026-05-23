import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../services/api';
import DataTable from '../components/ui/DataTable';
import LoadingSpinner from '../components/ui/LoadingSpinner';

export default function FuelLogs() {
  const [logs, setLogs] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/fuel'),
      api.get('/fuel/analytics'),
    ]).then(([logsRes, analyticsRes]) => {
      setLogs(logsRes.data.data);
      setAnalytics(analyticsRes.data.data);
    }).finally(() => setLoading(false));
  }, []);

  const columns = [
    { key: 'vehicle', label: 'Vehicle', render: (r) => r.vehicle?.vehicleNumber },
    { key: 'date', label: 'Date', render: (r) => new Date(r.date).toLocaleDateString() },
    { key: 'quantity', label: 'Quantity (L)' },
    { key: 'totalCost', label: 'Cost', render: (r) => `₹${r.totalCost || 0}` },
    { key: 'mileage', label: 'Mileage (km/L)', render: (r) => r.mileage?.toFixed(1) || '-' },
    { key: 'station', label: 'Station' },
  ];

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Fuel Management</h1>
      {analytics?.optimization?.suggestions && (
        <div className="glass-card p-4">
          <h3 className="font-semibold mb-2">AI Fuel Optimization</h3>
          <ul className="list-disc list-inside text-sm text-slate-600 dark:text-slate-300">
            {analytics.optimization.suggestions.map((s, i) => <li key={i}>{s}</li>)}
          </ul>
        </div>
      )}
      <div className="glass-card p-5">
        <h3 className="font-semibold mb-4">Monthly Fuel Cost</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={analytics?.byMonth || []}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis dataKey="_id" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="totalCost" fill="#10b981" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <DataTable columns={columns} data={logs} />
    </div>
  );
}
