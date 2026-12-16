import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import Field from '../components/Field.jsx';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation(); // čia ateina pranešimas po sėkmingos registracijos
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault(); // kad naršyklė neperkrautų puslapio
    setError('');
    setSending(true);
    try {
      await login(Object.fromEntries(new FormData(e.target)));
      navigate('/admin', { replace: true, state: null }); // išvalom registracijos pranešimą
    } catch (err) {
      setError(err.message);
      setSending(false);
    }
  }

  return (
    <div className="photo-page">
      <form onSubmit={handleSubmit}>
        <h1 className="h3 mb-3">Prisijungimas</h1>
        {state?.message && !error && <div className="alert alert-success" role="status">{state.message}</div>}
        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        <Field label="El. paštas" name="email" type="email" autoComplete="email" required />
        <Field label="Slaptažodis" name="password" type="password" autoComplete="current-password" required />
        <button className="btn btn-primary w-100" disabled={sending}>Prisijungti</button>
        <p className="mt-3">Neturite paskyros? <Link to="/registracija">Registruotis</Link></p>
      </form>
    </div>
  );
}
