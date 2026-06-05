import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

/**
 * Login Page — /
 * SEO: title/meta updated dynamically for each page.
 * Stores JWT + user in localStorage on success.
 */
const Login = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);

  // Update page title for SEO
  useEffect(() => {
    document.title = 'Login — LeadPilot CRM';
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.content = 'Sign in to LeadPilot CRM to manage your leads, track conversions, and grow your business.';

    // Redirect if already logged in
    const token = localStorage.getItem('crm_token');
    if (token) navigate('/dashboard', { replace: true });
  }, [navigate]);

  const handleChange = (e) => {
    setError('');
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const validate = () => {
    if (!form.email.trim()) return 'Email is required';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return 'Enter a valid email';
    if (!form.password) return 'Password is required';
    if (form.password.length < 6) return 'Password must be at least 6 characters';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) return setError(err);

    setLoading(true);
    setError('');

    try {
      const { data } = await api.post('/auth/login', form);
      localStorage.setItem('crm_token', data.token);
      localStorage.setItem('crm_user', JSON.stringify(data.user));
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        position: 'relative',
        overflow: 'hidden',
      }}
      aria-label="Login page"
    >
      {/* Background Orbs */}
      <div className="orb orb-1" aria-hidden="true" />
      <div className="orb orb-2" aria-hidden="true" />

      {/* Animated grid background */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          backgroundImage: `
            linear-gradient(rgba(99,102,241,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(99,102,241,0.04) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
          zIndex: 0,
        }}
        aria-hidden="true"
      />

      <div style={{ width: '100%', maxWidth: '420px', position: 'relative', zIndex: 1 }}>
        {/* Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <div
            style={{
              width: '68px', height: '68px',
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              borderRadius: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2rem',
              margin: '0 auto 16px',
              boxShadow: '0 8px 32px rgba(99, 102, 241, 0.5)',
              animation: 'pulse-glow 3s ease-in-out infinite',
            }}
            aria-hidden="true"
          >
            🎯
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '6px' }}>
            Lead<span className="gradient-text">Pilot</span>
          </h1>
          <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
            Client Lead Management System
          </p>
        </div>

        {/* Login Card */}
        <div className="glass-card animate-fade-in-up" style={{ padding: '36px' }}>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '4px', color: '#e2e8f0' }}>
            Welcome back
          </h2>
          <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '28px' }}>
            Sign in to your CRM dashboard
          </p>

          {error && (
            <div
              role="alert"
              style={{
                background: 'rgba(239,68,68,0.1)',
                border: '1px solid rgba(239,68,68,0.25)',
                borderRadius: '10px',
                padding: '12px 14px',
                marginBottom: '20px',
                color: '#f87171',
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate aria-label="Login form">
            {/* Email */}
            <div style={{ marginBottom: '18px' }}>
              <label
                htmlFor="email"
                style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#94a3b8', marginBottom: '7px', letterSpacing: '0.04em' }}
              >
                EMAIL ADDRESS
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                className="input-field"
                placeholder="admin@gmail.com"
                value={form.email}
                onChange={handleChange}
                required
                aria-required="true"
                aria-describedby={error ? 'login-error' : undefined}
              />
            </div>

            {/* Password */}
            <div style={{ marginBottom: '28px' }}>
              <label
                htmlFor="password"
                style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#94a3b8', marginBottom: '7px', letterSpacing: '0.04em' }}
              >
                PASSWORD
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  id="password"
                  name="password"
                  type={showPwd ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="input-field"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  required
                  aria-required="true"
                  style={{ paddingRight: '44px' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: '#64748b',
                    cursor: 'pointer',
                    fontSize: '1rem',
                    padding: '4px',
                  }}
                  aria-label={showPwd ? 'Hide password' : 'Show password'}
                >
                  {showPwd ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              id="login-submit-btn"
              className="btn-brand"
              style={{ width: '100%', padding: '13px', fontSize: '0.95rem' }}
              disabled={loading}
              aria-busy={loading}
            >
              {loading ? (
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <span
                    style={{
                      width: '16px', height: '16px',
                      border: '2px solid rgba(255,255,255,0.3)',
                      borderTopColor: 'white',
                      borderRadius: '50%',
                      display: 'inline-block',
                      animation: 'spin 0.7s linear infinite',
                    }}
                  />
                  Signing in…
                </span>
              ) : '→ Sign In'}
            </button>
          </form>

          <p style={{ textAlign: 'center', color: '#475569', fontSize: '0.78rem', marginTop: '20px' }}>
            Default: <code style={{ color: '#818cf8', background: 'rgba(99,102,241,0.1)', padding: '2px 6px', borderRadius: '4px' }}>admin@gmail.com</code> / <code style={{ color: '#818cf8', background: 'rgba(99,102,241,0.1)', padding: '2px 6px', borderRadius: '4px' }}>Admin@123</code>
          </p>
        </div>

        <p style={{ textAlign: 'center', color: '#334155', fontSize: '0.75rem', marginTop: '24px' }}>
          © {new Date().getFullYear()} LeadPilot CRM. All rights reserved.
        </p>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 8px 32px rgba(99,102,241,0.5); }
          50% { box-shadow: 0 8px 48px rgba(139,92,246,0.7); }
        }
      `}</style>
    </main>
  );
};

export default Login;
