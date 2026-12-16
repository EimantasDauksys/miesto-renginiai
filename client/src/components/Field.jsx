// Formos laukas: pavadinimas, įvedimas ir klaidos tekstas po juo
export default function Field({ label, name, error, ...inputProps }) {
  return (
    <div className="mb-3">
      <label className="form-label" htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        className={`form-control ${error ? 'is-invalid' : ''}`}
        aria-describedby={error ? `${name}-error` : undefined}
        {...inputProps}
      />
      {error && <div id={`${name}-error`} className="invalid-feedback">{error}</div>}
    </div>
  );
}
