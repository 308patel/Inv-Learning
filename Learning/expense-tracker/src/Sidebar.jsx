function SidebarItem({ icon, label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`sidebar-item ${active ? 'active' : ''}`}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        padding: '0.875rem 1rem',
        borderRadius: '0.75rem',
        width: '100%',
        color: active ? 'white' : 'var(--text-dim)',
        background: active ? 'rgba(255, 255, 255, 0.05)' : 'transparent',
        textAlign: 'left'
      }}
    >
      <span style={{ color: active ? 'var(--primary)' : 'inherit', display: 'flex' }}>{icon}</span>
      <span className="sidebar-label" style={{ fontWeight: active ? 600 : 400 }}>{label}</span>
    </button>
  );
}

export default SidebarItem;