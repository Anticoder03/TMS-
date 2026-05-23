import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../services/api';
import DataTable from '../components/ui/DataTable';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { STATUS_COLORS } from '../utils/roles';

export default function Drivers() {
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/drivers').then(({ data }) => setDrivers(data.data)).catch(() => toast.error('Failed to load')).finally(() => setLoading(false));
  }, []);

  const columns = [
    { key: 'name', label: 'Name', render: (r) => r.user?.name },
    { key: 'email', label: 'Email', render: (r) => r.user?.email },
    { key: 'licenseNumber', label: 'License' },
    { key: 'experience', label: 'Experience', render: (r) => `${r.experience} yrs` },
    { key: 'vehicle', label: 'Vehicle', render: (r) => r.assignedVehicle?.vehicleNumber || '-' },
    { key: 'availability', label: 'Status', render: (r) => (
      <span className={`px-2 py-1 rounded-full text-xs ${STATUS_COLORS[r.availability] || 'bg-slate-100'}`}>{r.availability?.replace('_', ' ')}</span>
    )},
    { key: 'rating', label: 'Rating', render: (r) => (
      <span className="flex items-center gap-1"><Star size={14} className="text-amber-500 fill-amber-500" />{r.rating?.toFixed(1)}</span>
    )},
    { key: 'totalTrips', label: 'Trips' },
  ];

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Driver Management</h1>
      <DataTable columns={columns} data={drivers} />
    </div>
  );
}
