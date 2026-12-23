import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { User, Mail, Lock, Eye, EyeOff, Loader2, AlertCircle, ArrowRight } from 'lucide-react';
import AuthLayout from '../layouts/AuthLayout';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage, getFieldErrors } from '../services/api';
import { calculatePasswordStrength } from '../components/helpers';

const STRENGTH_COLORS = [
  'var(--border-light)',
  'var(--danger)',
  'var(--warning)',
  'var(--accent-sage)',
  'var(--success)',
];
const STRENGTH_LABELS = ['', 'Weak', 'Fair', 'Good', 'Strong'];

export default function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const strength = calculatePasswordStrength(form.password);

  const validate = () => {
    const next = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      next.name = 'Full name must be at least 2 characters.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (form.password.length < 8) {
      next.password = 'Password must be at least 8 characters long.';
    } else if (
      !/[A-Z]/.test(form.password) ||
      !/[a-z]/.test(form.password) ||
      !/[0-9]/.test(form.password)
    ) {
      next.password = 'Include uppercase, lowercase, and at least one number.';
    }
    if (form.password !== form.confirmPassword) {
      next.confirmPassword = 'Passwords do not match.';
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
      const user = await register({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        confirmPassword: form.confirmPassword,
      });
      toast.success(`Account created. Welcome, ${user?.name || 'User'}.`, 'Welcome');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const apiFieldErrors = getFieldErrors(err);
      if (Object.keys(apiFieldErrors).length > 0) setErrors(apiFieldErrors);
      const msg = getErrorMessage(err, 'Registration failed. Please try again.');
      setServerError(msg);
      toast.error(msg, 'Registration Failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout kicker="Registration · New Account">
      <div className="og-form-head">
        <span className="og-form-kicker">Create Account</span>
        <h1 className="og-form-title">Begin Your Workspace</h1>
        <p className="og-form-subtitle">
          Establish your private, database-backed workspace for managing academic records.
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
          <label htmlFor="reg-name" className="form-label">
            Full Name
          </label>
          <div className="input-wrapper">
            <span className="input-icon">
              <User size={16} strokeWidth={1.8} />
            </span>
            <input
              id="reg-name"
              type="text"
              autoComplete="name"
              className={`form-input has-icon ${errors.name ? 'error' : ''}`}
              placeholder="e.g., Priya Sharma"
              value={form.name}
              onChange={handleChange('name')}
            />
          </div>
          {errors.name && <span className="form-error">{errors.name}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="reg-email" className="form-label">
            Email Address
          </label>
          <div className="input-wrapper">
            <span className="input-icon">
              <Mail size={16} strokeWidth={1.8} />
            </span>
            <input
              id="reg-email"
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
          <label htmlFor="reg-password" className="form-label">
            Password
          </label>
          <div className="input-wrapper">
            <span className="input-icon">
              <Lock size={16} strokeWidth={1.8} />
            </span>
            <input
              id="reg-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              className={`form-input has-icon has-action ${errors.password ? 'error' : ''}`}
              placeholder="Min. 8 chars (A–Z, a–z, 0–9)"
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
          {form.password && (
            <>
              <div className="password-meter" aria-hidden="true">
                {[1, 2, 3, 4].map((level) => (
                  <div
                    key={level}
                    className="password-bar"
                    style={{
                      backgroundColor:
                        strength >= level ? STRENGTH_COLORS[strength] : 'var(--border-light)',
                    }}
                  />
                ))}
              </div>
              <span className="form-hint">
                Strength: <strong>{STRENGTH_LABELS[strength] || 'Weak'}</strong>
              </span>
            </>
          )}
          {errors.password && <span className="form-error">{errors.password}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="reg-confirm" className="form-label">
            Confirm Password
          </label>
          <div className="input-wrapper">
            <span className="input-icon">
              <Lock size={16} strokeWidth={1.8} />
            </span>
            <input
              id="reg-confirm"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              className={`form-input has-icon ${errors.confirmPassword ? 'error' : ''}`}
              placeholder="Re-enter your password"
              value={form.confirmPassword}
              onChange={handleChange('confirmPassword')}
            />
          </div>
          {errors.confirmPassword && <span className="form-error">{errors.confirmPassword}</span>}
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
              Creating account…
            </>
          ) : (
            <>
              <span>Create Account</span>
              <ArrowRight size={16} />
            </>
          )}
        </motion.button>
      </form>

      <div className="og-auth-divider">
        <span />
      </div>

      <p className="auth-switch">
        Already registered? <Link to="/login">Sign in to your account</Link>
      </p>
    </AuthLayout>
  );
}
