export function Alert({ message, type = "success" }) {
  if (!message) return null;

  return <div className={`alert ${type}`}>{message}</div>;
}