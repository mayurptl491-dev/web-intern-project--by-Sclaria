export default function LanguageSelector({ languages, value, onChange }) {
  return (
    <div className="field">
      <label htmlFor="language">Language</label>
      <select id="language" value={value} onChange={(e) => onChange(e.target.value)}>
        {languages.map((l) => (
          <option key={l.code} value={l.code}>{l.label}</option>
        ))}
      </select>
    </div>
  );
}
