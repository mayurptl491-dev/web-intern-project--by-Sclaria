export default function VoiceSelector({ voices, value, onChange }) {
  return (
    <div className="field">
      <label htmlFor="voice">Voice</label>
      <select id="voice" value={value} onChange={(e) => onChange(e.target.value)} disabled={!voices.length}>
        {!voices.length && <option value="">No voices available</option>}
        {voices.map((v) => (
          <option key={v.id} value={v.id}>
            {v.name}{v.gender ? ` (${v.gender})` : ''}
          </option>
        ))}
      </select>
    </div>
  );
}
