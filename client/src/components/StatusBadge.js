function StatusBadge({ status }) {
  const isActive = status === 'Active';

  return (
    <span className={`status-badge ${isActive ? 'status-badge-active' : 'status-badge-inactive'}`}>
      {isActive ? (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      ) : (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <line x1="8" y1="12" x2="16" y2="12" />
        </svg>
      )}
      <span>{status || 'Active'}</span>
    </span>
  );
}

export default StatusBadge;
