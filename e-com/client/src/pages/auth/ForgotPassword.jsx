import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useForgotPasswordMutation } from '../../store/api/authApi';
import toast from 'react-hot-toast';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await forgotPassword({ email }).unwrap();
      setSent(true);
      toast.success('Reset email sent!');
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to send reset email');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-8 w-full max-w-md">
        <h1 className="font-heading text-3xl font-bold text-center">Reset Password</h1>
        {sent ? (
          <div className="text-center mt-6">
            <p className="text-green-400">Check your email for a reset link.</p>
            <Link to="/login" className="text-primary mt-4 inline-block">Back to Login</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <p className="text-gray-400 text-sm">Enter your email and we'll send you a reset link.</p>
            <input type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" />
            <button type="submit" disabled={isLoading} className="btn-primary w-full">
              {isLoading ? 'Sending...' : 'Send Reset Link'}
            </button>
            <Link to="/login" className="block text-center text-sm text-gray-400 hover:text-primary">Back to Login</Link>
          </form>
        )}
      </motion.div>
    </div>
  );
};

export default ForgotPassword;
