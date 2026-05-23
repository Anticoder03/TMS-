import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { toast } from 'react-toastify';
import { useForm } from 'react-hook-form';
import api from '../services/api';
import DataTable from '../components/ui/DataTable';
import Modal from '../components/ui/Modal';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { STATUS_COLORS } from '../utils/roles';
import { hasPermission } from '../utils/roles';
import { useSelector } from 'react-redux';

export default function Vehicles() {
  const { user } = useSelector((s) => s.auth);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const { register, handleSubmit, reset } = useForm();
  const canEdit = hasPermission(user?.role, 'vehicles') && user?.role !== 'dispatcher';

  const fetchVehicles = async () => {
    try {
      const { data } = await api.get('/vehicles');
      setVehicles(data.data);
    } catch {
      toast.error('Failed to load vehicles');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchVehicles(); }, []);

  const onSubmit = async (formData) => {
    try {
      await api.post('/vehicles', formData);
      toast.success('Vehicle added');
      setModalOpen(false);
      reset();
      fetchVehicles();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add vehicle');
    }
  };

  const columns = [
    { key: 'vehicleNumber', label: 'Vehicle No.' },
    { key: 'category', label: 'Category', render: (r) => r.category?.toUpperCase() },
    { key: 'make', label: 'Make/Model', render: (r) => `${r.make || ''} ${r.model || ''}` },
    { key: 'status', label: 'Status', render: (r) => (
      <span className={`px-2 py-1 rounded-full text-xs ${STATUS_COLORS[r.status]}`}>{r.status?.replace('_', ' ')}</span>
    )},
    { key: 'fuelType', label: 'Fuel' },
    { key: 'capacity', label: 'Capacity', render: (r) => r.capacity ? `${r.capacity.value} ${r.capacity.unit}` : '-' },
  ];

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Vehicle Fleet</h1>
          <p className="text-slate-500">Manage trucks, vans, and fleet assets</p>
        </div>
        {canEdit && (
          <button onClick={() => setModalOpen(true)} className="btn-primary flex items-center gap-2">
            <Plus size={18} /> Add Vehicle
          </button>
        )}
      </div>
      <DataTable columns={columns} data={vehicles} />
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Vehicle">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <input {...register('vehicleNumber', { required: true })} className="input-field" placeholder="Vehicle Number" />
          <select {...register('category', { required: true })} className="input-field">
            <option value="truck">Truck</option>
            <option value="van">Van</option>
            <option value="container">Container</option>
            <option value="pickup">Pickup</option>
            <option value="trailer">Trailer</option>
          </select>
          <input {...register('rcNumber')} className="input-field" placeholder="RC Number" />
          <select {...register('fuelType')} className="input-field">
            <option value="diesel">Diesel</option>
            <option value="petrol">Petrol</option>
            <option value="cng">CNG</option>
            <option value="electric">Electric</option>
          </select>
          <input {...register('capacity.value')} type="number" className="input-field" placeholder="Capacity (tons)" />
          <input {...register('make')} className="input-field" placeholder="Make" />
          <input {...register('model')} className="input-field" placeholder="Model" />
          <input {...register('gpsDeviceId')} className="input-field" placeholder="GPS Device ID" />
          <button type="submit" className="btn-primary w-full">Save Vehicle</button>
        </form>
      </Modal>
    </div>
  );
}
