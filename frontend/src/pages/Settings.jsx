import { useForm } from 'react-hook-form';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import api from '../services/api';
import { ROLES } from '../utils/roles';

export default function Settings() {
  const { user } = useSelector((s) => s.auth);
  const { register, handleSubmit } = useForm({
    defaultValues: { name: user?.name, phone: user?.phone, company: user?.company },
  });

  const onSubmit = async (data) => {
    try {
      await api.put('/auth/profile', data);
      toast.success('Profile updated');
    } catch {
      toast.error('Update failed');
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Settings</h1>
      <div className="glass-card p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-500 to-cyan-500 flex items-center justify-center text-white text-2xl font-bold">
            {user?.name?.[0]}
          </div>
          <div>
            <p className="font-semibold text-lg">{user?.name}</p>
            <p className="text-slate-500">{ROLES[user?.role]}</p>
            <p className="text-sm text-slate-400">{user?.email}</p>
          </div>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Name</label>
            <input {...register('name')} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Phone</label>
            <input {...register('phone')} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Company</label>
            <input {...register('company')} className="input-field" />
          </div>
          <button type="submit" className="btn-primary">Save Changes</button>
        </form>
      </div>
    </div>
  );
}
