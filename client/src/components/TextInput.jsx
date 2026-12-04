export default function TextInput({ value, onChange, maxLength, onClear }) {
  const words = value.trim() ? value.trim().split(/\s+/).length : 0;
  const over = value.length > maxLength;

  return (
    <div className="field">
      <label htmlFor="text">Enter your text</label>
      <textarea
        id="text"
        rows="7"
        value={value}
        placeholder="Type or paste your text here…"
        aria-invalid={over}
        aria-describedby="counts"
        onChange={(e) => onChange(e.target.value)}
      />
      <div className="meta" id="counts">
        <span className={over ? 'over' : ''}>Characters: {value.length}/{maxLength}</span>
        <span>Words: {words}</span>
        <button type="button" className="link" onClick={onClear} disabled={!value}>Clear</button>
      </div>
    </div>
  );
}
