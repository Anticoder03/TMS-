import { useState } from 'react';
import { Download } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../services/api';

const reportTypes = [
  { key: 'delivery', label: 'Delivery Performance', endpoint: '/reports/delivery' },
  { key: 'fuel', label: 'Fuel Consumption', endpoint: '/reports/fuel' },
  { key: 'vehicles', label: 'Vehicle Utilization', endpoint: '/reports/vehicles' },
  { key: 'drivers', label: 'Driver Efficiency', endpoint: '/reports/drivers' },
  { key: 'expenses', label: 'Monthly Expenses', endpoint: '/reports/expenses' },
];

export default function Reports() {
  const [active, setActive] = useState('delivery');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadReport = async (key) => {
    setActive(key);
    setLoading(true);
    const report = reportTypes.find((r) => r.key === key);
    try {
      const { data: res } = await api.get(report.endpoint);
      setData(res);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  const exportCSV = async () => {
    const report = reportTypes.find((r) => r.key === active);
    window.open(`${import.meta.env.VITE_API_URL || '/api'}${report.endpoint}?format=csv&token=${localStorage.getItem('accessToken')}`, '_blank');
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Reports & Analytics</h1>
        <button onClick={exportCSV} className="btn-secondary flex items-center gap-2">
          <Download size={18} /> Export CSV
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {reportTypes.map((r) => (
          <button
            key={r.key}
            onClick={() => loadReport(r.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              active === r.key ? 'bg-primary-600 text-white' : 'bg-slate-200 dark:bg-slate-800'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      <div className="glass-card p-6 min-h-[300px]">
        {loading ? (
          <p className="text-center text-slate-500">Loading report...</p>
        ) : !data ? (
          <p className="text-center text-slate-500">Select a report type to view analytics</p>
        ) : (
          <div>
            {active === 'delivery' && data.stats && (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data.stats.map((s) => ({ name: s._id, count: s.count, revenue: s.revenue }))}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            )}
            {active === 'expenses' && data.data && (
              <pre className="text-sm overflow-auto text-slate-600 dark:text-slate-300">
                {JSON.stringify(data.data, null, 2)}
              </pre>
            )}
            {(active === 'fuel' || active === 'drivers' || active === 'vehicles') && (
              <pre className="text-sm overflow-auto max-h-96 text-slate-600 dark:text-slate-300">
                {JSON.stringify(data.data || data, null, 2)}
              </pre>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
