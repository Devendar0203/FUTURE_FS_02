/**
 * StatCard — dashboard KPI card with icon, value, label, and optional trend.
 * Improved: consistent icon alignment, more breathing room, tighter typography.
 */
const StatCard = ({ label, value, icon, color, trend, delay = 0 }) => {
  const colorMap = {
    indigo: { bg: 'rgba(99,102,241,0.08)',  border: 'rgba(99,102,241,0.2)',  iconBg: 'rgba(99,102,241,0.14)',  text: '#818cf8' },
    blue:   { bg: 'rgba(59,130,246,0.08)',  border: 'rgba(59,130,246,0.2)',  iconBg: 'rgba(59,130,246,0.14)',  text: '#60a5fa' },
    yellow: { bg: 'rgba(234,179,8,0.08)',   border: 'rgba(234,179,8,0.2)',   iconBg: 'rgba(234,179,8,0.14)',   text: '#facc15' },
    green:  { bg: 'rgba(34,197,94,0.08)',   border: 'rgba(34,197,94,0.2)',   iconBg: 'rgba(34,197,94,0.14)',   text: '#4ade80' },
    purple: { bg: 'rgba(168,85,247,0.08)',  border: 'rgba(168,85,247,0.2)',  iconBg: 'rgba(168,85,247,0.14)',  text: '#c084fc' },
  };

  const c = colorMap[color] || colorMap.indigo;

  return (
    <div
      className="stat-card glass-card animate-fade-in-up"
      style={{
        background: c.bg,
        borderColor: c.border,
        animationDelay: `${delay}ms`,
        padding: '22px 24px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        minHeight: '120px',
      }}
    >
      {/* Top row: label + icon */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <p style={{
          color: '#94a3b8', fontSize: '0.72rem', fontWeight: 700,
          letterSpacing: '0.08em', textTransform: 'uppercase',
          lineHeight: 1,
        }}>
          {label}
        </p>
        {/* Icon — fixed size, always vertically centered in its pill */}
        <div style={{
          background: c.iconBg,
          borderRadius: '10px',
          width: '40px',
          height: '40px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '1.2rem',
          flexShrink: 0,
          lineHeight: 1,
        }}>
          {icon}
        </div>
      </div>

      {/* Bottom: value + trend */}
      <div style={{ marginTop: '14px' }}>
        <p style={{
          fontSize: '2.4rem', fontWeight: 800,
          color: c.text, lineHeight: 1, letterSpacing: '-0.02em',
        }}>
          {value}
        </p>
        {trend && (
          <p style={{
            fontSize: '0.72rem', color: '#64748b',
            marginTop: '8px', lineHeight: 1.4,
            display: 'flex', alignItems: 'center', gap: '4px',
          }}>
            {trend}
          </p>
        )}
      </div>
    </div>
  );
};

export default StatCard;
