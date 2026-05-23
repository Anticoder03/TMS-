import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../../services/api';

export default function ForgotPassword() {
  const { register, handleSubmit } = useForm();

  const onSubmit = async ({ email }) => {
    try {
      await api.post('/auth/forgot-password', { email });
      toast.success('If email exists, reset link has been sent');
    } catch {
      toast.error('Something went wrong');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 dark:bg-slate-950">
      <div className="w-full max-w-md glass-card p-8">
        <h2 className="text-2xl font-bold mb-4">Reset Password</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <input {...register('email', { required: true })} type="email" className="input-field" placeholder="Enter your email" />
          <button type="submit" className="btn-primary w-full">Send Reset Link</button>
        </form>
        <Link to="/login" className="block mt-4 text-center text-primary-600 text-sm hover:underline">Back to Login</Link>
      </div>
    </div>
  );
}
