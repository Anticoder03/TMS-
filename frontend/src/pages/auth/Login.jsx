import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Truck, Mail, Lock } from 'lucide-react';
import { toast } from 'react-toastify';
import { login, clearError } from '../../store/slices/authSlice';

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((s) => s.auth);
  const { register, handleSubmit } = useForm();

  const onSubmit = async (data) => {
    dispatch(clearError());
    const result = await dispatch(login(data));
    if (login.fulfilled.match(result)) {
      toast.success('Welcome back!');
      navigate('/dashboard');
    } else {
      toast.error(result.payload || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 bg-hero-pattern items-center justify-center p-12">
        <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} className="text-white max-w-md">
          <Truck size={48} className="mb-6" />
          <h1 className="text-4xl font-bold mb-4">Manufacturing Transport & Logistics</h1>
          <p className="text-blue-100 text-lg">Enterprise-grade fleet management, real-time tracking, and logistics automation for manufacturing companies.</p>
        </motion.div>
      </div>
      <div className="flex-1 flex items-center justify-center p-6 bg-slate-50 dark:bg-slate-950">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md glass-card p-8">
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">Sign In</h2>
          <p className="text-slate-500 mb-6">Access your logistics dashboard</p>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 text-slate-400" size={18} />
                <input {...register('email', { required: true })} type="email" className="input-field pl-10" placeholder="admin@tms.com" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 text-slate-400" size={18} />
                <input {...register('password', { required: true })} type="password" className="input-field pl-10" placeholder="••••••••" />
              </div>
            </div>
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <div className="flex justify-between text-sm">
              <Link to="/forgot-password" className="text-primary-600 hover:underline">Forgot password?</Link>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-500">
            No account? <Link to="/register" className="text-primary-600 font-medium hover:underline">Register</Link>
          </p>
          <div className="mt-4 p-3 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs text-slate-500">
            <p className="font-medium mb-1">Demo: admin@tms.com / Admin@123</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
