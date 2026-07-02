export function StatusBadge({ status }) {
  return <span className={`badge ${String(status).toLowerCase()}`}>{status}</span>;
}