// Formos laukas: pavadinimas, įvedimas ir klaidos tekstas po juo.
// as="select" - vietoj įvedimo lauko rodomas pasirinkimų sąrašas.
export default function Field({ as: Tag = 'input', label, name, error, ...props }) {
  return (
    <div className="mb-3">
      <label className="form-label" htmlFor={name}>{label}</label>
      <Tag
        id={name}
        name={name}
        className={`${Tag === 'select' ? 'form-select' : 'form-control'} ${error ? 'is-invalid' : ''}`}
        aria-describedby={error ? `${name}-error` : undefined}
        {...props}
      />
      {error && <div id={`${name}-error`} className="invalid-feedback">{error}</div>}
    </div>
  );
}
