import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import Field from '../components/Field.jsx';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const { repeat, ...form } = Object.fromEntries(new FormData(e.target));
    if (form.password !== repeat) {
      setError({ fields: { repeat: 'Slaptažodžiai nesutampa' } });
      return;
    }
    setError(null);
    setSending(true);
    try {
      const { message } = await api('/auth/register', { method: 'POST', body: form });
      navigate('/admin', { state: { message } }); // toliau - prisijungimo langas
    } catch (err) {
      setError(err);
      setSending(false);
    }
  }

  const fields = error?.fields ?? {};
  return (
    // noValidate - klaidas lietuviškai parodo mūsų serveris, ne naršyklė
    <div className="photo-page">
      <form onSubmit={handleSubmit} noValidate>
        <h1 className="h3 mb-3">Registracija</h1>
        {error?.message && <div className="alert alert-danger" role="alert">{error.message}</div>}
        <Field label="Vardas" name="name" autoComplete="name" error={fields.name} />
        <Field label="El. paštas" name="email" type="email" autoComplete="email" error={fields.email} />
        <Field label="Slaptažodis (bent 8 simboliai)" name="password" type="password" autoComplete="new-password" error={fields.password} />
        <Field label="Pakartokite slaptažodį" name="repeat" type="password" autoComplete="new-password" error={fields.repeat} />
        <button className="btn btn-primary w-100" disabled={sending}>Registruotis</button>
        <p className="mt-3">Jau turite paskyrą? <Link to="/admin">Prisijungti</Link></p>
      </form>
    </div>
  );
}
