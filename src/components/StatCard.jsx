export default function StatCard({ label, value }) {
  return (
    <div className='stat'>
      <span className='stat-icon' aria-hidden='true'>
        {label === 'Total events' ? 'E' : label === 'Showing' ? 'F' : 'R'}
      </span>
      <div>
        <h2>{value}</h2>
        <p>{label}</p>
      </div>
    </div>
  );
}
