import { useEffect, useState } from 'react';
import api from '../services/api';
import DataTable from '../components/ui/DataTable';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { STATUS_COLORS } from '../utils/roles';

export default function Warehouse() {
  const [dispatches, setDispatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/warehouse').then(({ data }) => setDispatches(data.data)).finally(() => setLoading(false));
  }, []);

  const columns = [
    { key: 'dispatchId', label: 'Dispatch ID' },
    { key: 'shipment', label: 'Shipment', render: (r) => r.shipment?.shipmentId },
    { key: 'dockNumber', label: 'Dock' },
    { key: 'loadingStatus', label: 'Status', render: (r) => (
      <span className={`px-2 py-1 rounded-full text-xs ${STATUS_COLORS[r.loadingStatus] || 'bg-slate-100'}`}>
        {r.loadingStatus}
      </span>
    )},
    { key: 'vehicle', label: 'Vehicle', render: (r) => r.vehicle?.vehicleNumber },
    { key: 'scheduledDeparture', label: 'Departure', render: (r) =>
      r.scheduledDeparture ? new Date(r.scheduledDeparture).toLocaleString() : '-' },
  ];

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Warehouse & Dispatch</h1>
      <p className="text-slate-500">Workflow: Warehouse → Dispatch → Transit → Delivery</p>
      <DataTable columns={columns} data={dispatches} />
    </div>
  );
}
