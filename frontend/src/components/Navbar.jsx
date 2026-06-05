import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const user = (() => {
    try { return JSON.parse(localStorage.getItem('crm_user')); }
    catch { return null; }
  })();

  const handleLogout = () => {
    localStorage.removeItem('crm_token');
    localStorage.removeItem('crm_user');
    navigate('/');
  };

  return (
    <nav
      style={{
        background: 'rgba(15, 15, 26, 0.92)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        borderBottom: '1px solid rgba(99, 102, 241, 0.12)',
        padding: '0 28px',
        height: '60px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        gap: '16px',
      }}
      aria-label="Main navigation"
    >
      {/* ── Logo ──────────────────────────────────────────────────────────── */}
      <Link
        to="/dashboard"
        style={{
          textDecoration: 'none',
          display: 'flex',
          alignItems: 'center',
          gap: '9px',
          flexShrink: 0,
        }}
        aria-label="LeadPilot CRM Home"
      >
        <div style={{
          width: '32px', height: '32px',
          background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
          borderRadius: '9px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '0.95rem',
          boxShadow: '0 4px 14px rgba(99,102,241,0.4)',
          flexShrink: 0,
        }}>
          🎯
        </div>
        <span style={{ fontWeight: 800, fontSize: '1.05rem', color: '#e2e8f0', letterSpacing: '-0.01em' }}>
          Lead<span className="gradient-text">Pilot</span>
        </span>
      </Link>

      {/* ── Center Nav Link ───────────────────────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }} className="hide-mobile">
        <Link
          to="/dashboard"
          className={`nav-link ${location.pathname === '/dashboard' ? 'active' : ''}`}
          aria-current={location.pathname === '/dashboard' ? 'page' : undefined}
          style={{ padding: '8px 14px', fontSize: '0.85rem', fontWeight: 600 }}
        >
          📊 Dashboard
        </Link>
      </div>

      {/* ── Right: User pill + Logout ─────────────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
        {user && (
          <div
            className="hide-mobile"
            style={{
              display: 'flex', alignItems: 'center', gap: '9px',
              background: 'rgba(99,102,241,0.07)',
              border: '1px solid rgba(99,102,241,0.14)',
              borderRadius: '999px',
              padding: '5px 14px 5px 5px',
              height: '36px',
              transition: 'background 0.2s',
            }}
          >
            {/* Avatar */}
            <div style={{
              width: '26px', height: '26px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.7rem', fontWeight: 800, color: 'white',
              flexShrink: 0,
            }} aria-hidden="true">
              {user.name?.[0]?.toUpperCase() || 'A'}
            </div>

            {/* Name + role */}
            <div style={{ lineHeight: 1 }}>
              <p style={{ fontSize: '0.78rem', fontWeight: 700, color: '#e2e8f0', marginBottom: '1px' }}>
                {user.name}
              </p>
              <p style={{ fontSize: '0.65rem', color: '#64748b', textTransform: 'capitalize' }}>
                {user.role}
              </p>
            </div>
          </div>
        )}

        {/* Logout — uniform height to match user pill */}
        <button
          onClick={handleLogout}
          aria-label="Logout"
          style={{
            height: '36px',
            display: 'flex', alignItems: 'center', gap: '6px',
            padding: '0 14px',
            background: 'rgba(239,68,68,0.08)',
            border: '1px solid rgba(239,68,68,0.2)',
            borderRadius: '999px',
            color: '#f87171',
            fontSize: '0.8rem', fontWeight: 600,
            cursor: 'pointer',
            transition: 'all 0.2s',
            fontFamily: 'inherit',
            whiteSpace: 'nowrap',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = 'rgba(239,68,68,0.16)';
            e.currentTarget.style.borderColor = 'rgba(239,68,68,0.4)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'rgba(239,68,68,0.08)';
            e.currentTarget.style.borderColor = 'rgba(239,68,68,0.2)';
          }}
        >
          <span style={{ fontSize: '0.9rem' }}>⏻</span>
          <span className="hide-mobile">Logout</span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
