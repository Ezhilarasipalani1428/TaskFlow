import { motion } from 'framer-motion';
import { ArrowRight, Lock, Mail } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import AuthLayout from '../layouts/AuthLayout';

export default function Login() {
  const { login, user } = useAuth();
  const { syncTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '', remember: true });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to={location.state?.from ?? '/'} replace />;

  const setField = (key) => (event) => {
    const value = key === 'remember' ? event.target.checked : event.target.value;
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.email.trim()) nextErrors.email = 'Enter your email address.';
    if (!form.password) nextErrors.password = 'Enter your password.';
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setLoading(true);
    try {
      const profile = await login(form);
      syncTheme(profile.theme);
      toast.success(`Welcome back, ${profile.name.split(' ')[0]}.`);
      navigate(location.state?.from ?? '/', { replace: true });
    } catch (error) {
      setErrors(error.errors ?? {});
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Sign in to TaskFlow" subtitle="Pick up where you left off.">
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          label="Email"
          name="email"
          type="email"
          icon={Mail}
          placeholder="you@example.com"
          value={form.email}
          onChange={setField('email')}
          error={errors.email}
          autoComplete="email"
          autoFocus
        />
        <Input
          label="Password"
          name="password"
          type="password"
          icon={Lock}
          placeholder="Your password"
          value={form.password}
          onChange={setField('password')}
          error={errors.password}
          autoComplete="current-password"
        />

        <label className="flex cursor-pointer select-none items-center gap-2 text-[13px] text-ink-500 dark:text-ink-400">
          <input
            type="checkbox"
            checked={form.remember}
            onChange={setField('remember')}
            className="h-4 w-4 rounded border-ink-300 text-brand-600 focus:ring-brand-500/30"
          />
          Remember me for 30 days
        </label>

        <Button type="submit" loading={loading} className="w-full">
          Sign in
          {!loading && <ArrowRight className="h-4 w-4" />}
        </Button>
      </form>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.15 }}
        className="mt-6 text-center text-[13px] text-ink-500 dark:text-ink-400"
      >
        New to TaskFlow?{' '}
        <Link
          to="/register"
          className="font-medium text-brand-600 transition-colors hover:text-brand-700 dark:text-brand-300"
        >
          Create an account
        </Link>
      </motion.p>
    </AuthLayout>
  );
}
