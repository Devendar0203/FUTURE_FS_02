/**
 * StatusBadge — renders a colored pill badge for a lead status.
 * New = blue | Contacted = yellow | Converted = green
 */
const StatusBadge = ({ status }) => {
  const classMap = {
    New: 'badge-new',
    Contacted: 'badge-contacted',
    Converted: 'badge-converted',
  };

  const iconMap = {
    New: '●',
    Contacted: '◐',
    Converted: '✓',
  };

  return (
    <span className={classMap[status] || 'badge-new'}>
      {iconMap[status] || '●'} {status}
    </span>
  );
};

export default StatusBadge;
