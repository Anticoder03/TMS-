import { useEffect, useState } from 'react';
import { Plus, FileText } from 'lucide-react';
import { toast } from 'react-toastify';
import { useForm } from 'react-hook-form';
import { useSelector } from 'react-redux';
import api from '../services/api';
import DataTable from '../components/ui/DataTable';
import Modal from '../components/ui/Modal';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { STATUS_COLORS } from '../utils/roles';

export default function Shipments() {
  const { user } = useSelector((s) => s.auth);
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const { register, handleSubmit, reset } = useForm();

  const fetch = async () => {
    const { data } = await api.get('/shipments');
    setShipments(data.data);
    setLoading(false);
  };

  useEffect(() => { fetch(); }, []);

  const onSubmit = async (formData) => {
    try {
      await api.post('/shipments', {
        ...formData,
        pickupLocation: { address: formData.pickupAddress },
        destination: { address: formData.destinationAddress },
        productDetails: { name: formData.productName, description: formData.productDescription },
        weight: { value: parseFloat(formData.weight) },
        quantity: parseInt(formData.quantity, 10),
        deliveryDate: formData.deliveryDate,
      });
      toast.success('Shipment created');
      setModalOpen(false);
      reset();
      fetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const generateInvoice = async (id) => {
    try {
      await api.post(`/shipments/${id}/invoice`, { amount: 15000 });
      toast.success('Invoice generated');
      fetch();
    } catch {
      toast.error('Failed to generate invoice');
    }
  };

  const columns = [
    { key: 'shipmentId', label: 'Shipment ID' },
    { key: 'clientName', label: 'Client' },
    { key: 'product', label: 'Product', render: (r) => r.productDetails?.name },
    { key: 'deliveryDate', label: 'Delivery', render: (r) => new Date(r.deliveryDate).toLocaleDateString() },
    { key: 'status', label: 'Status', render: (r) => (
      <span className={`px-2 py-1 rounded-full text-xs ${STATUS_COLORS[r.status]}`}>{r.status?.replace('_', ' ')}</span>
    )},
    { key: 'actions', label: 'Actions', render: (r) => (
      <button onClick={() => generateInvoice(r._id)} className="text-primary-600 hover:underline flex items-center gap-1 text-sm">
        <FileText size={14} /> Invoice
      </button>
    )},
  ];

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Shipments & Deliveries</h1>
        {['super_admin', 'transport_manager', 'dispatcher', 'client'].includes(user?.role) && (
          <button onClick={() => setModalOpen(true)} className="btn-primary flex items-center gap-2">
            <Plus size={18} /> New Shipment
          </button>
        )}
      </div>
      <DataTable columns={columns} data={shipments} />
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create Shipment" size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input {...register('clientName', { required: true })} className="input-field" placeholder="Client Name" />
          <input {...register('productName', { required: true })} className="input-field" placeholder="Product Name" />
          <input {...register('pickupAddress', { required: true })} className="input-field md:col-span-2" placeholder="Pickup Location" />
          <input {...register('destinationAddress', { required: true })} className="input-field md:col-span-2" placeholder="Destination" />
          <input {...register('weight', { required: true })} type="number" className="input-field" placeholder="Weight (kg)" />
          <input {...register('quantity')} type="number" className="input-field" placeholder="Quantity" defaultValue={1} />
          <input {...register('deliveryDate', { required: true })} type="date" className="input-field" />
          <select {...register('priority')} className="input-field">
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
          <textarea {...register('productDescription')} className="input-field md:col-span-2" placeholder="Product details" rows={2} />
          <button type="submit" className="btn-primary md:col-span-2">Create Shipment</button>
        </form>
      </Modal>
    </div>
  );
}
