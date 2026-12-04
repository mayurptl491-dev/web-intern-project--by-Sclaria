export default function GenerateButton({ loading, disabled, onClick, label }) {
  return (
    <button type="button" className="primary" onClick={onClick} disabled={disabled || loading} aria-busy={loading}>
      {loading && <span className="spinner" aria-hidden="true" />}
      {loading ? 'Generating…' : label}
    </button>
  );
}
