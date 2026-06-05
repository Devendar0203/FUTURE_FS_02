import { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, ReferenceLine,
} from 'recharts';
import Navbar from '../components/Navbar';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import api from '../api/axios';

// ─── Custom Chart Tooltip ──────────────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label, currentYear, prevYear }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: '#1a1a2e', border: '1px solid rgba(99,102,241,0.4)',
      borderRadius: '12px', padding: '12px 16px', fontSize: '0.82rem',
      boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
    }}>
      <p style={{ color: '#94a3b8', marginBottom: '8px', fontWeight: 700 }}>{label}</p>
      {payload.map((p) => (
        <div key={p.name} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
          <span style={{ width: 10, height: 10, borderRadius: p.name === 'trend' ? '50%' : '3px', background: p.color, display: 'inline-block', flexShrink: 0 }} />
          <span style={{ color: '#cbd5e1' }}>
            {p.name === 'currentYear' ? currentYear
              : p.name === 'previousYear' ? prevYear
              : 'Trend'}:
          </span>
          <span style={{ color: p.color, fontWeight: 700 }}>
            {p.name === 'trend' ? p.value?.toFixed(1) : p.value} leads
          </span>
        </div>
      ))}
    </div>
  );
};

// ─── Custom Legend ─────────────────────────────────────────────────────────────
const CustomLegend = ({ currentYear, prevYear }) => (
  <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '8px' }}>
    {[
      { color: '#818cf8', label: `${currentYear} (This Year)`, shape: 'bar' },
      { color: 'rgba(148,163,184,0.4)', label: `${prevYear} (Last Year)`, shape: 'bar' },
      { color: '#f59e0b', label: 'Trend Line', shape: 'line' },
    ].map(({ color, label, shape }) => (
      <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: '#94a3b8' }}>
        {shape === 'bar'
          ? <span style={{ width: 12, height: 10, borderRadius: '3px', background: color, display: 'inline-block' }} />
          : <span style={{ width: 16, height: 2, background: color, display: 'inline-block', borderRadius: '2px' }} />
        }
        {label}
      </div>
    ))}
  </div>
);

// ─── Add Lead Modal (enhanced form) ───────────────────────────────────────────
const SOURCES = ['Website', 'Referral', 'Social Media', 'Email Campaign', 'Cold Call', 'Event', 'Other'];
const STATUSES = ['New', 'Contacted', 'Converted'];

const initialForm = { name: '', email: '', phone: '', source: 'Website', message: '', status: 'New' };

const validators = {
  name: v => !v.trim() ? 'Name is required' : v.trim().length < 2 ? 'Min 2 characters' : v.length > 150 ? 'Max 150 characters' : '',
  email: v => !v.trim() ? 'Email is required' : !/^\S+@\S+\.\S+$/.test(v) ? 'Enter a valid email address' : '',
  phone: v => v && !/^[+\d\s\-().]{7,20}$/.test(v) ? 'Enter a valid phone (7–20 digits)' : '',
  message: v => v.length > 2000 ? 'Max 2000 characters' : '',
};

const FieldError = ({ msg }) => msg
  ? <p role="alert" style={{ color: '#f87171', fontSize: '0.74rem', marginTop: '5px', display: 'flex', alignItems: 'center', gap: '4px' }}>⚠ {msg}</p>
  : null;

const FieldSuccess = ({ show }) => show
  ? <span style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: '#4ade80', fontSize: '0.9rem' }}>✓</span>
  : null;

const AddLeadModal = ({ onClose, onSuccess, showToast }) => {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [loading, setLoading] = useState(false);
  const firstInputRef = useRef(null);

  useEffect(() => { firstInputRef.current?.focus(); }, []);

  const validate = (field, value) => {
    const fn = validators[field];
    return fn ? fn(value) : '';
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(p => ({ ...p, [name]: value }));
    if (touched[name]) {
      setErrors(p => ({ ...p, [name]: validate(name, value) }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched(p => ({ ...p, [name]: true }));
    setErrors(p => ({ ...p, [name]: validate(name, value) }));
  };

  const validateAll = () => {
    const e = {};
    ['name', 'email', 'phone', 'message'].forEach(f => {
      const msg = validate(f, form[f]);
      if (msg) e[f] = msg;
    });
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const allTouched = Object.fromEntries(['name', 'email', 'phone', 'message'].map(f => [f, true]));
    setTouched(allTouched);
    const e = validateAll();
    if (Object.keys(e).length) return setErrors(e);

    setLoading(true);
    try {
      await api.post('/leads', form);
      showToast('Lead created successfully!', 'success');
      onSuccess();
      onClose();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create lead', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fieldStyle = (name) => ({
    width: '100%',
    background: errors[name]
      ? 'rgba(239,68,68,0.05)'
      : touched[name] && !errors[name] && form[name]
        ? 'rgba(74,222,128,0.05)'
        : 'rgba(255,255,255,0.04)',
    border: `1px solid ${
      errors[name] ? 'rgba(239,68,68,0.5)'
      : touched[name] && !errors[name] && form[name] ? 'rgba(74,222,128,0.4)'
      : 'rgba(99,102,241,0.2)'}`,
    borderRadius: '10px',
    padding: '10px 14px',
    paddingRight: touched[name] && !errors[name] && form[name] ? '38px' : '14px',
    color: '#e2e8f0',
    fontSize: '0.88rem',
    fontFamily: 'inherit',
    outline: 'none',
    transition: 'all 0.2s',
  });

  const labelStyle = {
    display: 'block', fontSize: '0.75rem', fontWeight: 700,
    color: '#94a3b8', marginBottom: '6px', letterSpacing: '0.06em',
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Add new lead"
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="glass-card animate-fade-in-up" style={{
        width: '100%', maxWidth: '620px', padding: '32px',
        maxHeight: '92vh', overflowY: 'auto',
      }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#e2e8f0' }}>➕ Add New Lead</h2>
            <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>All fields marked * are required</p>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', color: '#94a3b8', fontSize: '1rem', cursor: 'pointer', padding: '6px 10px' }} aria-label="Close">✕</button>
        </div>

        {/* Progress bar: completion */}
        {(() => {
          const filled = ['name','email','phone','source','status']
            .filter(f => form[f] && !errors[f]).length;
          const pct = Math.round((filled / 5) * 100);
          return (
            <div style={{ marginBottom: '24px', marginTop: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: '#64748b', marginBottom: '5px' }}>
                <span>Form completion</span>
                <span style={{ color: pct === 100 ? '#4ade80' : '#818cf8', fontWeight: 700 }}>{pct}%</span>
              </div>
              <div style={{ height: '4px', background: 'rgba(99,102,241,0.1)', borderRadius: '999px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${pct}%`, background: pct === 100 ? 'linear-gradient(90deg,#4ade80,#22c55e)' : 'linear-gradient(90deg,#6366f1,#8b5cf6)', borderRadius: '999px', transition: 'width 0.4s ease' }} />
              </div>
            </div>
          );
        })()}

        <form onSubmit={handleSubmit} noValidate>
          {/* Row 1: Name + Email */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label htmlFor="lead-name" style={labelStyle}>NAME *</label>
              <div style={{ position: 'relative' }}>
                <input ref={firstInputRef} id="lead-name" name="name" type="text"
                  style={fieldStyle('name')} placeholder="Full name"
                  value={form.name} onChange={handleChange} onBlur={handleBlur}
                  autoComplete="name" aria-required="true" />
                <FieldSuccess show={touched.name && !errors.name && !!form.name} />
              </div>
              <FieldError msg={errors.name} />
            </div>
            <div>
              <label htmlFor="lead-email" style={labelStyle}>EMAIL *</label>
              <div style={{ position: 'relative' }}>
                <input id="lead-email" name="email" type="email"
                  style={fieldStyle('email')} placeholder="email@company.com"
                  value={form.email} onChange={handleChange} onBlur={handleBlur}
                  autoComplete="email" aria-required="true" />
                <FieldSuccess show={touched.email && !errors.email && !!form.email} />
              </div>
              <FieldError msg={errors.email} />
            </div>
          </div>

          {/* Row 2: Phone + Source */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label htmlFor="lead-phone" style={labelStyle}>PHONE</label>
              <div style={{ position: 'relative' }}>
                <input id="lead-phone" name="phone" type="tel"
                  style={fieldStyle('phone')} placeholder="+91-9876543210"
                  value={form.phone} onChange={handleChange} onBlur={handleBlur}
                  autoComplete="tel" />
                <FieldSuccess show={touched.phone && !errors.phone && !!form.phone} />
              </div>
              <FieldError msg={errors.phone} />
            </div>
            <div>
              <label htmlFor="lead-source" style={labelStyle}>SOURCE</label>
              <select id="lead-source" name="source" className="input-field"
                value={form.source} onChange={handleChange}>
                {SOURCES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          {/* Row 3: Status */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{ ...labelStyle, marginBottom: '10px' }}>INITIAL STATUS</label>
            <div style={{ display: 'flex', gap: '10px' }}>
              {STATUSES.map(s => {
                const colors = {
                  New: { active: 'rgba(59,130,246,0.2)', border: 'rgba(59,130,246,0.5)', text: '#60a5fa' },
                  Contacted: { active: 'rgba(234,179,8,0.2)', border: 'rgba(234,179,8,0.5)', text: '#facc15' },
                  Converted: { active: 'rgba(34,197,94,0.2)', border: 'rgba(34,197,94,0.5)', text: '#4ade80' },
                };
                const c = colors[s];
                const isActive = form.status === s;
                return (
                  <button key={s} type="button"
                    onClick={() => setForm(p => ({ ...p, status: s }))}
                    style={{
                      flex: 1, padding: '9px 6px', borderRadius: '10px', cursor: 'pointer',
                      background: isActive ? c.active : 'rgba(255,255,255,0.03)',
                      border: `1px solid ${isActive ? c.border : 'rgba(99,102,241,0.15)'}`,
                      color: isActive ? c.text : '#64748b',
                      fontWeight: isActive ? 700 : 500, fontSize: '0.82rem',
                      transition: 'all 0.2s', fontFamily: 'inherit',
                    }}
                    aria-pressed={isActive}
                  >
                    {s === 'New' ? '✨' : s === 'Contacted' ? '📞' : '🏆'} {s}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 4: Message */}
          <div style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <label htmlFor="lead-message" style={labelStyle}>MESSAGE / NOTES</label>
              <span style={{ fontSize: '0.72rem', color: form.message.length > 1800 ? '#f87171' : '#64748b' }}>
                {form.message.length}/2000
              </span>
            </div>
            <textarea id="lead-message" name="message" rows={3}
              style={{ ...fieldStyle('message'), resize: 'vertical', paddingRight: '14px' }}
              placeholder="Lead's enquiry, requirements, or context…"
              value={form.message} onChange={handleChange} onBlur={handleBlur}
              maxLength={2000}
            />
            <FieldError msg={errors.message} />
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: '12px' }}>
            <button type="button" onClick={onClose} className="btn-ghost"
              style={{ flex: 1, justifyContent: 'center', padding: '12px', fontSize: '0.875rem' }}>
              Cancel
            </button>
            <button type="submit" id="submit-add-lead-btn" className="btn-brand"
              style={{ flex: 2, padding: '12px', fontSize: '0.9rem' }} disabled={loading}
              aria-busy={loading}>
              {loading
                ? <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                    <span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />
                    Creating Lead…
                  </span>
                : '✓ Create Lead'
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── Delete Modal ──────────────────────────────────────────────────────────────
const DeleteModal = ({ lead, onClose, onSuccess, showToast }) => {
  const [loading, setLoading] = useState(false);
  const handleDelete = async () => {
    setLoading(true);
    try {
      await api.delete(`/leads/${lead._id}`);
      showToast('Lead deleted', 'success');
      onSuccess();
      onClose();
    } catch {
      showToast('Failed to delete lead', 'error');
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="glass-card" style={{ width: '100%', maxWidth: '380px', padding: '28px', textAlign: 'center' }}>
        <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>🗑️</div>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '8px' }}>Delete Lead?</h3>
        <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '24px' }}>
          This will permanently delete <strong style={{ color: '#e2e8f0' }}>{lead.name}</strong> and all their notes.
        </p>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={onClose} className="btn-ghost" style={{ flex: 1, justifyContent: 'center', padding: '10px' }}>Cancel</button>
          <button onClick={handleDelete} id="confirm-delete-btn" className="btn-danger" style={{ flex: 1, padding: '10px' }} disabled={loading}>
            {loading ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Sort Icon ─────────────────────────────────────────────────────────────────
const SortIcon = ({ col, sortCol, sortDir }) => {
  if (sortCol !== col) return <span style={{ color: '#334155', marginLeft: '4px' }}>⇅</span>;
  return <span style={{ color: '#818cf8', marginLeft: '4px' }}>{sortDir === 'asc' ? '↑' : '↓'}</span>;
};

// ─── Dashboard ─────────────────────────────────────────────────────────────────
const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [leads, setLeads] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sourceFilter, setSourceFilter] = useState('');
  const [sortCol, setSortCol] = useState('created_at');
  const [sortDir, setSortDir] = useState('desc');
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState(null);
  const [chartView, setChartView] = useState('comparison'); // 'comparison' | 'trend'
  const searchTimer = useRef(null);

  useEffect(() => {
    document.title = 'Dashboard — LeadPilot CRM';
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.content = 'View your lead pipeline, conversion analytics, and manage all leads from your LeadPilot CRM dashboard.';
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await api.get('/leads/stats');
      setStats(data);
    } catch (err) { console.error('Stats error:', err); }
  }, []);

  const fetchLeads = useCallback(async (q = '', s = '', src = '') => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q) params.set('search', q);
      if (s) params.set('status', s);
      const { data } = await api.get(`/leads?${params}`);
      setLeads(data.leads);
      setTotal(data.total);
    } catch (err) { console.error('Leads error:', err); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchStats(); fetchLeads(); }, [fetchStats, fetchLeads]);

  // Client-side sort
  const sortedLeads = [...leads]
    .filter(l => !sourceFilter || l.source === sourceFilter)
    .sort((a, b) => {
      let av = a[sortCol] || '', bv = b[sortCol] || '';
      if (sortCol === 'created_at') { av = new Date(av); bv = new Date(bv); }
      else { av = String(av).toLowerCase(); bv = String(bv).toLowerCase(); }
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

  const handleSort = (col) => {
    if (sortCol === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortCol(col); setSortDir('asc'); }
  };

  const handleSearch = (e) => {
    const v = e.target.value;
    setSearch(v);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => fetchLeads(v, statusFilter, sourceFilter), 350);
  };

  const handleStatusFilter = (e) => {
    const v = e.target.value;
    setStatusFilter(v);
    fetchLeads(search, v, sourceFilter);
  };

  const refresh = () => { fetchStats(); fetchLeads(search, statusFilter, sourceFilter); };

  const formatDate = (d) =>
    d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

  const thStyle = (col) => ({
    cursor: 'pointer', userSelect: 'none',
    color: sortCol === col ? '#818cf8' : '#94a3b8',
    transition: 'color 0.2s',
    whiteSpace: 'nowrap',
  });

  // Unique sources from leads for filter
  const uniqueSources = [...new Set(leads.map(l => l.source).filter(Boolean))];

  return (
    <>
      <Navbar />
      <div style={{ minHeight: 'calc(100vh - 60px)', position: 'relative', padding: '0 0 40px' }}>
        <div className="orb orb-1" aria-hidden="true" />
        <div className="orb orb-2" aria-hidden="true" />

        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '20px 28px 40px', position: 'relative', zIndex: 1 }}>

          {/* Header */}
          <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h1 style={{ fontSize: '1.65rem', fontWeight: 800, marginBottom: '3px', letterSpacing: '-0.02em' }}>📊 Dashboard</h1>
              <p style={{ color: '#64748b', fontSize: '0.82rem' }}>
                {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
            <button id="add-lead-btn" className="btn-brand"
              onClick={() => setShowAddModal(true)} style={{ padding: '10px 20px', fontSize: '0.875rem' }}>
              ➕ Add Lead
            </button>
          </header>

          {/* Stat Cards — 5-col on large screens, responsive below */}
          <section
            className="stats-grid"
            aria-label="Lead statistics"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(5, 1fr)',
              gap: '14px',
              marginBottom: '24px',
            }}
          >
            <StatCard label="Total Leads" value={stats?.total ?? '—'} icon="👥" color="indigo" delay={0} trend="All time" />
            <StatCard label="New" value={stats?.New ?? '—'} icon="✨" color="blue" delay={60} trend="Awaiting contact" />
            <StatCard label="Contacted" value={stats?.Contacted ?? '—'} icon="📞" color="yellow" delay={120} trend="In progress" />
            <StatCard label="Converted" value={stats?.Converted ?? '—'} icon="🏆" color="green" delay={180} trend="Deals closed" />
            <StatCard
              label="Conversion Rate"
              value={stats ? `${stats.conversionRate}%` : '—'}
              icon="📈" color="purple" delay={240}
              trend={stats?.growthRate != null
                ? `${Number(stats.growthRate) >= 0 ? '▲' : '▼'} ${Math.abs(stats.growthRate)}% vs ${stats.prevYear}`
                : 'Converted / Total'}
            />
          </section>

          {/* ── Chart Section ──────────────────────────────────────────────── */}
          {stats?.monthly && (
            <section aria-label="Monthly leads chart" className="glass-card animate-fade-in-up"
              style={{ padding: '24px', marginBottom: '32px' }}>

              {/* Chart header + view toggle */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
                <div>
                  <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#e2e8f0', marginBottom: '2px' }}>
                    📅 Monthly Lead Acquisition
                  </h2>
                  {stats.growthRate != null && (
                    <p style={{ fontSize: '0.78rem', color: Number(stats.growthRate) >= 0 ? '#4ade80' : '#f87171' }}>
                      {Number(stats.growthRate) >= 0 ? '▲' : '▼'} {Math.abs(stats.growthRate)}% YoY vs {stats.prevYear}
                    </p>
                  )}
                </div>

                {/* Toggle */}
                <div style={{ display: 'flex', gap: '6px', background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)', borderRadius: '10px', padding: '4px' }}>
                  {[
                    { key: 'comparison', label: '📊 YoY Comparison' },
                    { key: 'trend', label: '📈 Trend Line' },
                  ].map(({ key, label }) => (
                    <button key={key} onClick={() => setChartView(key)}
                      style={{
                        padding: '6px 14px', borderRadius: '7px', border: 'none', cursor: 'pointer',
                        background: chartView === key ? 'rgba(99,102,241,0.3)' : 'transparent',
                        color: chartView === key ? '#818cf8' : '#64748b',
                        fontWeight: chartView === key ? 700 : 500,
                        fontSize: '0.78rem', fontFamily: 'inherit', transition: 'all 0.2s',
                      }}
                      aria-pressed={chartView === key}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <CustomLegend currentYear={stats.currentYear} prevYear={stats.prevYear} />

              <ResponsiveContainer width="100%" height={280}>
                <ComposedChart
                  data={stats.monthly}
                  margin={{ top: 12, right: 8, left: -10, bottom: 0 }}
                  barCategoryGap="28%"
                >
                  <defs>
                    <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#818cf8" />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity={0.65} />
                    </linearGradient>
                  </defs>

                  <CartesianGrid strokeDasharray="4 4" stroke="rgba(99,102,241,0.07)" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'inherit' }}
                    axisLine={{ stroke: 'rgba(99,102,241,0.1)' }}
                    tickLine={false}
                    dy={6}
                  />
                  <YAxis
                    tick={{ fill: '#64748b', fontSize: 11, fontFamily: 'inherit' }}
                    axisLine={false}
                    tickLine={false}
                    allowDecimals={false}
                    width={28}
                    tickCount={5}
                  />
                  <Tooltip
                    content={<CustomTooltip currentYear={stats.currentYear} prevYear={stats.prevYear} />}
                    cursor={{ fill: 'rgba(99,102,241,0.06)', radius: 4 }}
                  />

                  {/* Previous year — shown only in comparison mode */}
                  {chartView === 'comparison' && (
                    <Bar
                      dataKey="previousYear" name="previousYear"
                      fill="rgba(148,163,184,0.22)"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={22}
                    />
                  )}

                  {/* Current year */}
                  <Bar
                    dataKey="currentYear" name="currentYear"
                    fill="url(#barGrad)"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={chartView === 'comparison' ? 22 : 32}
                  />

                  {/* Trend line — shown in trend mode */}
                  {chartView === 'trend' && (
                    <Line
                      type="monotone" dataKey="trend" name="trend"
                      stroke="#f59e0b" strokeWidth={2.5}
                      dot={{ fill: '#f59e0b', r: 3, strokeWidth: 0 }}
                      activeDot={{ r: 5, fill: '#f59e0b' }}
                      strokeDasharray="6 3"
                    />
                  )}
                </ComposedChart>
              </ResponsiveContainer>
            </section>
          )}

          {/* ── Leads Table ────────────────────────────────────────────────── */}
          <section aria-label="Leads table" className="glass-card" style={{ overflow: 'hidden' }}>

            {/* Table toolbar */}
            <div style={{ padding: '18px 24px', borderBottom: '1px solid rgba(99,102,241,0.1)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '12px' }}>
                <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>
                  🗂️ Leads
                  <span style={{ color: '#64748b', fontWeight: 400, fontSize: '0.82rem', marginLeft: '6px' }}>
                    ({sortedLeads.length}{leads.length !== sortedLeads.length ? ` of ${leads.length}` : ''})
                  </span>
                </h2>
                {/* Active filters chips */}
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {statusFilter && (
                    <span style={{ background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.25)', borderRadius: '999px', padding: '3px 10px', fontSize: '0.74rem', color: '#818cf8', display: 'flex', alignItems: 'center', gap: '5px' }}>
                      Status: {statusFilter}
                      <button onClick={() => { setStatusFilter(''); fetchLeads(search, '', sourceFilter); }} style={{ background: 'none', border: 'none', color: '#818cf8', cursor: 'pointer', padding: '0', lineHeight: 1, fontSize: '0.8rem' }}>✕</button>
                    </span>
                  )}
                  {sourceFilter && (
                    <span style={{ background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.25)', borderRadius: '999px', padding: '3px 10px', fontSize: '0.74rem', color: '#818cf8', display: 'flex', alignItems: 'center', gap: '5px' }}>
                      Source: {sourceFilter}
                      <button onClick={() => setSourceFilter('')} style={{ background: 'none', border: 'none', color: '#818cf8', cursor: 'pointer', padding: '0', lineHeight: 1, fontSize: '0.8rem' }}>✕</button>
                    </span>
                  )}
                </div>
              </div>

              {/* Filter row */}
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <input id="lead-search-input" type="search" className="input-field"
                  placeholder="🔍 Search name, email, phone…"
                  value={search} onChange={handleSearch}
                  style={{ flex: '1 1 200px', minWidth: '160px' }}
                  aria-label="Search leads" />
                <select id="status-filter-select" className="input-field"
                  value={statusFilter} onChange={handleStatusFilter}
                  style={{ width: '148px', flexShrink: 0 }} aria-label="Filter by status">
                  <option value="">All Status</option>
                  {['New','Contacted','Converted'].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <select id="source-filter-select" className="input-field"
                  value={sourceFilter} onChange={e => setSourceFilter(e.target.value)}
                  style={{ width: '148px', flexShrink: 0 }} aria-label="Filter by source">
                  <option value="">All Sources</option>
                  {uniqueSources.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                {(search || statusFilter || sourceFilter) && (
                  <button className="btn-ghost"
                    onClick={() => { setSearch(''); setStatusFilter(''); setSourceFilter(''); fetchLeads(); }}
                    style={{ whiteSpace: 'nowrap', padding: '8px 14px', fontSize: '0.8rem' }}>
                    ✕ Clear
                  </button>
                )}
              </div>
            </div>

            {/* Table */}
            <div style={{ overflowX: 'auto' }}>
              {loading ? (
                <div style={{ padding: '40px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {[1,2,3,4,5].map(i => <div key={i} className="skeleton" style={{ height: '48px', opacity: 1 - i * 0.1 }} />)}
                </div>
              ) : sortedLeads.length === 0 ? (
                <div style={{ padding: '60px', textAlign: 'center' }}>
                  <p style={{ fontSize: '2.5rem', marginBottom: '12px' }}>🔍</p>
                  <p style={{ color: '#94a3b8', fontWeight: 600 }}>No leads found</p>
                  <p style={{ color: '#475569', fontSize: '0.85rem' }}>Try adjusting your search or filters</p>
                </div>
              ) : (
                <table className="crm-table" aria-label="Leads list">
                  <thead>
                    <tr>
                      <th scope="col" style={{ width: '40px' }}>#</th>
                      <th scope="col" style={thStyle('name')} onClick={() => handleSort('name')} aria-sort={sortCol === 'name' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}>
                        Name <SortIcon col="name" sortCol={sortCol} sortDir={sortDir} />
                      </th>
                      <th scope="col" style={thStyle('email')} className="hide-mobile" onClick={() => handleSort('email')} aria-sort={sortCol === 'email' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}>
                        Email <SortIcon col="email" sortCol={sortCol} sortDir={sortDir} />
                      </th>
                      <th scope="col" className="hide-mobile">Phone</th>
                      <th scope="col" style={thStyle('source')} className="hide-mobile" onClick={() => handleSort('source')} aria-sort={sortCol === 'source' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}>
                        Source <SortIcon col="source" sortCol={sortCol} sortDir={sortDir} />
                      </th>
                      <th scope="col" style={thStyle('status')} onClick={() => handleSort('status')} aria-sort={sortCol === 'status' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}>
                        Status <SortIcon col="status" sortCol={sortCol} sortDir={sortDir} />
                      </th>
                      <th scope="col" style={thStyle('created_at')} className="hide-mobile" onClick={() => handleSort('created_at')} aria-sort={sortCol === 'created_at' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}>
                        Created <SortIcon col="created_at" sortCol={sortCol} sortDir={sortDir} />
                      </th>
                      <th scope="col">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedLeads.map((lead, idx) => (
                      <tr key={lead._id} style={{ animationDelay: `${idx * 20}ms` }}>
                        <td style={{ color: '#475569', fontSize: '0.78rem' }}>{idx + 1}</td>
                        <td>
                          <div style={{ fontWeight: 600, color: '#e2e8f0', fontSize: '0.875rem' }}>{lead.name}</div>
                          <div style={{ fontSize: '0.72rem', color: '#64748b' }}>{lead.email}</div>
                        </td>
                        <td className="hide-mobile" style={{ color: '#94a3b8', fontSize: '0.82rem' }}>{lead.email}</td>
                        <td className="hide-mobile" style={{ color: '#94a3b8', fontSize: '0.82rem' }}>{lead.phone || '—'}</td>
                        <td className="hide-mobile">
                          <span style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)', color: '#818cf8', padding: '2px 8px', borderRadius: '6px', fontSize: '0.74rem', whiteSpace: 'nowrap' }}>
                            {lead.source}
                          </span>
                        </td>
                        <td><StatusBadge status={lead.status} /></td>
                        <td className="hide-mobile" style={{ color: '#64748b', fontSize: '0.78rem', whiteSpace: 'nowrap' }}>{formatDate(lead.created_at)}</td>
                        <td>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <Link to={`/leads/${lead._id}`} className="btn-ghost"
                              style={{ padding: '5px 10px', fontSize: '0.74rem' }}
                              aria-label={`View ${lead.name}`}>
                              👁 View
                            </Link>
                            <button className="btn-danger"
                              onClick={() => setDeleteTarget(lead)}
                              style={{ padding: '5px 10px', fontSize: '0.74rem' }}
                              aria-label={`Delete ${lead.name}`}>
                              🗑
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </section>
        </div>
      </div>

      {showAddModal && <AddLeadModal onClose={() => setShowAddModal(false)} onSuccess={refresh} showToast={showToast} />}
      {deleteTarget && <DeleteModal lead={deleteTarget} onClose={() => setDeleteTarget(null)} onSuccess={refresh} showToast={showToast} />}

      {toast && (
        <div className={`toast toast-${toast.type}`} role="alert" aria-live="polite">
          {toast.type === 'success' ? '✓' : '⚠️'} {toast.message}
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </>
  );
};

export default Dashboard;
