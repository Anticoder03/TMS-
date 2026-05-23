import { useEffect, useState } from 'react';
import { RefreshCw, Radio } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../services/api';
import TrackingMap from '../components/TrackingMap';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { getSocket, isSocketEnabled } from '../services/socket';

export default function Tracking() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTracking = async () => {
    try {
      const { data } = await api.get('/tracking/live');
      setVehicles(data.data);
    } catch {
      toast.error('Failed to load tracking');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTracking();
    const socket = getSocket();
    if (socket) {
      socket.on('tracking:update', fetchTracking);
      return () => socket.off('tracking:update');
    }
    if (!isSocketEnabled()) {
      const interval = setInterval(fetchTracking, 15000);
      return () => clearInterval(interval);
    }
  }, []);

  const simulate = async (vehicleId) => {
    try {
      await api.post(`/tracking/simulate/${vehicleId}`);
      toast.success('Location updated');
      fetchTracking();
    } catch {
      toast.error('Simulation failed');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <Radio className="text-green-500" /> Live Vehicle Tracking
          </h1>
          <p className="text-slate-500">Real-time GPS monitoring and route visualization</p>
        </div>
        <button onClick={fetchTracking} className="btn-secondary flex items-center gap-2">
          <RefreshCw size={18} /> Refresh
        </button>
      </div>

      <div className="glass-card p-4">
        <TrackingMap vehicles={vehicles} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {vehicles.map((v) => (
          <div key={v._id} className="glass-card p-4">
            <div className="flex justify-between items-start">
              <div>
                <p className="font-bold text-slate-800 dark:text-white">{v.vehicleNumber}</p>
                <p className="text-sm text-slate-500">{v.category} • {v.status}</p>
                <p className="text-xs text-slate-400 mt-1">{v.currentLocation?.address}</p>
              </div>
              <span className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
            </div>
            <button onClick={() => simulate(v._id)} className="mt-3 text-sm text-primary-600 hover:underline">
              Simulate GPS Update
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
