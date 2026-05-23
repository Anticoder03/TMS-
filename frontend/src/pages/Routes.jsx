import { useEffect, useState } from 'react';
import { Route as RouteIcon } from 'lucide-react';
import api from '../services/api';
import DataTable from '../components/ui/DataTable';
import LoadingSpinner from '../components/ui/LoadingSpinner';

export default function RoutesPage() {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/routes').then(({ data }) => setRoutes(data.data)).finally(() => setLoading(false));
  }, []);

  const columns = [
    { key: 'name', label: 'Route Name' },
    { key: 'origin', label: 'Origin', render: (r) => r.origin?.address },
    { key: 'destination', label: 'Destination', render: (r) => r.destination?.address },
    { key: 'distance', label: 'Distance', render: (r) => r.distance ? `${r.distance.value} ${r.distance.unit}` : '-' },
    { key: 'fuelEstimate', label: 'Fuel Est.', render: (r) => r.fuelEstimate ? `₹${r.fuelEstimate}` : '-' },
    { key: 'status', label: 'Status' },
    { key: 'stops', label: 'Stops', render: (r) => r.stops?.length || 0 },
  ];

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold flex items-center gap-2 text-slate-800 dark:text-white">
        <RouteIcon /> Route Management
      </h1>
      <DataTable columns={columns} data={routes} emptyMessage="No routes configured" />
    </div>
  );
}
