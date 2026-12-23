import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Mail, Lock, Eye, EyeOff, Loader2, AlertCircle, ArrowRight } from 'lucide-react';
import AuthLayout from '../layouts/AuthLayout';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';

export default function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath = location.state?.from?.pathname || '/dashboard';

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!form.password) {
      next.password = 'Password is required.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
    if (serverError) setServerError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setServerError('');
    try {
      const user = await login({
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });
      toast.success(`Welcome back, ${user?.name || 'User'}.`, 'Signed In');
      navigate(redirectPath, { replace: true });
    } catch (err) {
      const msg = getErrorMessage(err, 'Invalid email or password.');
      setServerError(msg);
      toast.error(msg, 'Sign In Failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout kicker="Sign In · Academic Portal">
      <div className="og-form-head">
        <span className="og-form-kicker">Welcome Back</span>
        <h1 className="og-form-title">Enter the Registry</h1>
        <p className="og-form-subtitle">
          Sign in with your account credentials to manage student records and analytics.
        </p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {serverError && (
          <motion.div
            className="alert-banner error"
            role="alert"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{serverError}</span>
          </motion.div>
        )}

        <div className="form-group">
          <label htmlFor="login-email" className="form-label">
            Email Address
          </label>
          <div className="input-wrapper">
            <span className="input-icon">
              <Mail size={16} strokeWidth={1.8} />
            </span>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              className={`form-input has-icon ${errors.email ? 'error' : ''}`}
              placeholder="name@institution.edu"
              value={form.email}
              onChange={handleChange('email')}
            />
          </div>
          {errors.email && <span className="form-error">{errors.email}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="login-password" className="form-label">
            Password
          </label>
          <div className="input-wrapper">
            <span className="input-icon">
              <Lock size={16} strokeWidth={1.8} />
            </span>
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              className={`form-input has-icon has-action ${errors.password ? 'error' : ''}`}
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange('password')}
            />
            <button
              type="button"
              className="input-action"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.password && <span className="form-error">{errors.password}</span>}
        </div>

        <motion.button
          type="submit"
          whileTap={{ scale: 0.985 }}
          className="btn btn-primary og-auth-submit"
          disabled={submitting}
        >
          {submitting ? (
            <>
              <Loader2 size={16} className="spin" />
              Signing in…
            </>
          ) : (
            <>
              <span>Sign In</span>
              <ArrowRight size={16} />
            </>
          )}
        </motion.button>
      </form>

      <div className="og-auth-divider">
        <span />
      </div>

      <p className="auth-switch">
        New to the platform? <Link to="/register">Create an account</Link>
      </p>
    </AuthLayout>
  );
}
