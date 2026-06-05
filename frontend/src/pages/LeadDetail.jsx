import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import StatusBadge from '../components/StatusBadge';
import api from '../api/axios';

const LeadDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lead, setLead] = useState(null);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [noteLoading, setNoteLoading] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const [noteContent, setNoteContent] = useState('');
  const [noteError, setNoteError] = useState('');
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchLead = useCallback(async () => {
    try {
      const { data } = await api.get(`/leads/${id}`);
      setLead(data.lead);
      document.title = `${data.lead.name} — LeadPilot CRM`;
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.content = `Lead details for ${data.lead.name}. Email: ${data.lead.email}. Status: ${data.lead.status}.`;
    } catch (err) {
      if (err.response?.status === 404) navigate('/dashboard');
    }
  }, [id, navigate]);

  const fetchNotes = useCallback(async () => {
    try {
      const { data } = await api.get(`/leads/${id}/notes`);
      setNotes(data.notes);
    } catch (err) {
      console.error('Notes fetch error:', err);
    }
  }, [id]);

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchLead(), fetchNotes()]).finally(() => setLoading(false));
  }, [fetchLead, fetchNotes]);

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;
    setStatusLoading(true);
    try {
      const { data } = await api.put(`/leads/${id}/status`, { status: newStatus });
      setLead(data.lead);
      showToast(`Status updated to ${newStatus}`, 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update status', 'error');
    } finally {
      setStatusLoading(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteContent.trim()) return setNoteError('Note cannot be empty');
    setNoteError('');
    setNoteLoading(true);
    try {
      await api.post(`/leads/${id}/notes`, { content: noteContent.trim() });
      setNoteContent('');
      await fetchNotes();
      showToast('Note added!', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add note', 'error');
    } finally {
      setNoteLoading(false);
    }
  };

  const formatDate = (d) =>
    d ? new Date(d).toLocaleString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    }) : '—';

  const InfoRow = ({ label, value, children }) => (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '4px',
      padding: '14px 0',
      borderBottom: '1px solid rgba(99,102,241,0.07)',
    }}>
      <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
        {label}
      </span>
      {children || <span style={{ fontSize: '0.9rem', color: '#e2e8f0', fontWeight: 500 }}>{value || '—'}</span>}
    </div>
  );

  if (loading) {
    return (
      <>
        <Navbar />
        <div style={{ maxWidth: '1000px', margin: '40px auto', padding: '0 24px' }}>
          <div className="skeleton" style={{ height: '280px', marginBottom: '24px' }} />
          <div className="skeleton" style={{ height: '200px' }} />
        </div>
      </>
    );
  }

  if (!lead) return null;

  const statusColors = {
    New: { bg: 'rgba(59,130,246,0.08)', border: 'rgba(59,130,246,0.2)' },
    Contacted: { bg: 'rgba(234,179,8,0.08)', border: 'rgba(234,179,8,0.2)' },
    Converted: { bg: 'rgba(34,197,94,0.08)', border: 'rgba(34,197,94,0.2)' },
  };
  const sc = statusColors[lead.status] || statusColors.New;

  return (
    <>
      <Navbar />
      <main style={{ minHeight: 'calc(100vh - 64px)', position: 'relative', padding: '0 0 60px' }}>
        <div className="orb orb-1" aria-hidden="true" />
        <div className="orb orb-2" aria-hidden="true" />

        <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '32px 24px', position: 'relative', zIndex: 1 }}>
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: '#64748b' }}>
            <Link to="/dashboard" style={{ color: '#818cf8', textDecoration: 'none' }}>Dashboard</Link>
            <span aria-hidden="true">›</span>
            <span style={{ color: '#94a3b8' }}>Lead Detail</span>
            <span aria-hidden="true">›</span>
            <span style={{ color: '#e2e8f0', fontWeight: 600 }}>{lead.name}</span>
          </nav>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px' }}>
            {/* ── Lead Info Card ─────────────────────────────────────────── */}
            <article
              className="glass-card animate-fade-in-up"
              style={{ padding: '28px', background: sc.bg, borderColor: sc.border }}
              aria-label="Lead information"
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '8px' }}>
                <div>
                  <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '6px' }}>{lead.name}</h1>
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <StatusBadge status={lead.status} />
                    <span style={{ color: '#64748b', fontSize: '0.8rem' }}>
                      Source: <strong style={{ color: '#818cf8' }}>{lead.source}</strong>
                    </span>
                  </div>
                </div>
                <Link to="/dashboard" className="btn-ghost" aria-label="Back to dashboard">
                  ← Back
                </Link>
              </div>

              <div style={{ marginTop: '16px' }}>
                <InfoRow label="Email">
                  <a href={`mailto:${lead.email}`} style={{ color: '#818cf8', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 500 }}>
                    {lead.email}
                  </a>
                </InfoRow>
                <InfoRow label="Phone">
                  {lead.phone ? (
                    <a href={`tel:${lead.phone}`} style={{ color: '#818cf8', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 500 }}>
                      {lead.phone}
                    </a>
                  ) : <span style={{ color: '#475569' }}>—</span>}
                </InfoRow>
                <InfoRow label="Message" value={lead.message} />
                <InfoRow label="Created" value={formatDate(lead.created_at)} />
                <InfoRow label="Last Updated" value={formatDate(lead.updated_at)} />

                {/* Inline Status Updater */}
                <div style={{ paddingTop: '16px' }}>
                  <label
                    htmlFor="status-select"
                    style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: '#64748b', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '8px' }}
                  >
                    Update Status
                  </label>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <select
                      id="status-select"
                      className="input-field"
                      value={lead.status}
                      onChange={handleStatusChange}
                      disabled={statusLoading}
                      style={{ width: '180px' }}
                      aria-label="Update lead status"
                    >
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Converted">Converted</option>
                    </select>
                    {statusLoading && (
                      <span style={{ color: '#64748b', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span
                          style={{
                            width: '14px', height: '14px',
                            border: '2px solid rgba(99,102,241,0.3)',
                            borderTopColor: '#818cf8',
                            borderRadius: '50%',
                            display: 'inline-block',
                            animation: 'spin 0.7s linear infinite',
                          }}
                        />
                        Saving…
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </article>

            {/* ── Notes Card ─────────────────────────────────────────────── */}
            <section className="glass-card animate-fade-in-up" style={{ padding: '28px', animationDelay: '100ms' }} aria-label="Notes section">
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                📝 Notes
                <span style={{
                  background: 'rgba(99,102,241,0.12)',
                  color: '#818cf8',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  padding: '2px 8px',
                  borderRadius: '999px',
                }}>
                  {notes.length}
                </span>
              </h2>

              {/* Add Note Form */}
              <form onSubmit={handleAddNote} aria-label="Add note form" style={{ marginBottom: '24px' }}>
                <textarea
                  id="note-textarea"
                  className="input-field"
                  placeholder="Write a note about this lead…"
                  rows={3}
                  value={noteContent}
                  onChange={e => { setNoteError(''); setNoteContent(e.target.value); }}
                  style={{ resize: 'vertical', marginBottom: '10px' }}
                  aria-label="Note content"
                  maxLength={5000}
                />
                {noteError && (
                  <p role="alert" style={{ color: '#f87171', fontSize: '0.8rem', marginBottom: '8px' }}>{noteError}</p>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.75rem', color: '#475569' }}>
                    {noteContent.length}/5000
                  </span>
                  <button
                    type="submit"
                    id="add-note-btn"
                    className="btn-brand"
                    style={{ padding: '9px 20px' }}
                    disabled={noteLoading}
                    aria-busy={noteLoading}
                  >
                    {noteLoading ? 'Adding…' : '➕ Add Note'}
                  </button>
                </div>
              </form>

              {/* Notes List */}
              {notes.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '32px', color: '#475569' }}>
                  <p style={{ fontSize: '1.8rem', marginBottom: '8px' }}>📭</p>
                  <p style={{ fontWeight: 500 }}>No notes yet</p>
                  <p style={{ fontSize: '0.8rem', color: '#374151' }}>Add the first note above</p>
                </div>
              ) : (
                <ol style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '12px' }} aria-label="Notes list">
                  {notes.map((note, idx) => (
                    <li
                      key={note._id}
                      style={{
                        background: 'rgba(99,102,241,0.05)',
                        border: '1px solid rgba(99,102,241,0.1)',
                        borderRadius: '12px',
                        padding: '14px 16px',
                        animation: `fadeInUp 0.3s ease ${idx * 50}ms both`,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{
                            width: '28px', height: '28px',
                            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                            borderRadius: '50%',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '0.7rem', fontWeight: 700, color: 'white', flexShrink: 0,
                          }} aria-hidden="true">
                            {notes.length - idx}
                          </div>
                          <span style={{ fontSize: '0.72rem', color: '#64748b' }}>
                            {formatDate(note.created_at)}
                          </span>
                        </div>
                      </div>
                      <p style={{ fontSize: '0.875rem', color: '#cbd5e1', lineHeight: 1.6, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                        {note.content}
                      </p>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </div>
        </div>
      </main>

      {toast && (
        <div className={`toast toast-${toast.type}`} role="alert" aria-live="polite">
          {toast.type === 'success' ? '✓' : '⚠️'} {toast.message}
        </div>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </>
  );
};

export default LeadDetail;
