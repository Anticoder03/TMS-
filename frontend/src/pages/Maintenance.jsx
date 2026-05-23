import { useEffect, useState } from 'react';
import api from '../services/api';
import DataTable from '../components/ui/DataTable';
import LoadingSpinner from '../components/ui/LoadingSpinner';

export default function Maintenance() {
  const [logs, setLogs] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/maintenance'),
      api.get('/maintenance/upcoming'),
    ]).then(([logsRes, upcomingRes]) => {
      setLogs(logsRes.data.data);
      setUpcoming(upcomingRes.data.data);
    }).finally(() => setLoading(false));
  }, []);

  const columns = [
    { key: 'vehicle', label: 'Vehicle', render: (r) => r.vehicle?.vehicleNumber },
    { key: 'type', label: 'Type', render: (r) => r.type?.replace('_', ' ') },
    { key: 'serviceDate', label: 'Service Date', render: (r) => new Date(r.serviceDate).toLocaleDateString() },
    { key: 'nextDueDate', label: 'Next Due', render: (r) => r.nextDueDate ? new Date(r.nextDueDate).toLocaleDateString() : '-' },
    { key: 'cost', label: 'Cost', render: (r) => r.cost ? `₹${r.cost}` : '-' },
    { key: 'status', label: 'Status' },
  ];

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Maintenance Management</h1>
      {upcoming.length > 0 && (
        <div className="glass-card p-4 border-l-4 border-amber-500">
          <h3 className="font-semibold text-amber-700 dark:text-amber-400 mb-2">Upcoming Maintenance ({upcoming.length})</h3>
          <div className="space-y-2">
            {upcoming.map((u) => (
              <p key={u._id} className="text-sm text-slate-600 dark:text-slate-300">
                {u.vehicle?.vehicleNumber} — {u.type} due {new Date(u.nextDueDate).toLocaleDateString()}
              </p>
            ))}
          </div>
        </div>
      )}
      <DataTable columns={columns} data={logs} />
    </div>
  );
}
