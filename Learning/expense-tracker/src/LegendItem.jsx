function LegendItem({ color, label, value }) {
  return (
    <div className="legend-item">
      <div className="legend-color" style={{ backgroundColor: color }}></div>
      <span style={{ flex: 1 }}>{label}</span>
      <span style={{ fontWeight: 600, color: 'white' }}>{value}</span>
    </div>
  );
}

export default LegendItem;