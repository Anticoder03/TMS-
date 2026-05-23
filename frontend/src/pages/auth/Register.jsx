import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { register as registerUser } from '../../store/slices/authSlice';

export default function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { register, handleSubmit } = useForm();

  const onSubmit = async (data) => {
    const result = await dispatch(registerUser({ ...data, role: 'client' }));
    if (registerUser.fulfilled.match(result)) {
      toast.success('Account created!');
      navigate('/dashboard');
    } else {
      toast.error(result.payload || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 dark:bg-slate-950">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md glass-card p-8">
        <h2 className="text-2xl font-bold mb-6">Create Client Account</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <input {...register('name', { required: true })} className="input-field" placeholder="Company / Name" />
          <input {...register('email', { required: true })} type="email" className="input-field" placeholder="Email" />
          <input {...register('phone')} className="input-field" placeholder="Phone" />
          <input {...register('company')} className="input-field" placeholder="Company Name" />
          <input {...register('password', { required: true, minLength: 6 })} type="password" className="input-field" placeholder="Password (min 6 chars)" />
          <button type="submit" className="btn-primary w-full py-3">Register</button>
        </form>
        <p className="mt-4 text-center text-sm">
          Have an account? <Link to="/login" className="text-primary-600 hover:underline">Sign In</Link>
        </p>
      </motion.div>
    </div>
  );
}
