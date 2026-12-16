import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, useApi } from '../../api.js';
import { useAuth } from '../../auth.jsx';
import Field from '../../components/Field.jsx';

// Datą iš serverio paverčia į formos lauko formatą (vietos laikas, pvz. "2026-12-20T18:00")
const toInputDate = (date) => {
  const d = new Date(date);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

// Ta pati forma naujam renginiui (/admin/naujas) ir keitimui (/admin/renginiai/:id)
export default function EventFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const categories = useApi('/categories');
  const events = useApi('/events/manage');
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  const loadError = categories.error || events.error;
  if (loadError) return <div className="alert alert-danger" role="alert">{loadError}</div>;
  if (!categories.data || !events.data) return <p>Kraunama...</p>;

  const event = id && events.data.find((e) => e._id === id);
  if (id && !event) return <p>Renginys nerastas.</p>;

  async function handleSubmit(e) {
    e.preventDefault();
    const form = new FormData(e.target);
    // Datą siunčiam su laiko juosta, kad serveris ją suprastų teisingai
    const date = form.get('date');
    if (date) form.set('date', new Date(date).toISOString());

    setError(null);
    setSending(true);
    try {
      await api(id ? `/events/${id}` : '/events', { method: id ? 'PUT' : 'POST', body: form });
      navigate('/admin');
    } catch (err) {
      setError(err);
      setSending(false);
    }
  }

  const fields = error?.fields ?? {};
  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 500 }} noValidate>
      <h1 className="h3 mb-3">{id ? 'Keisti renginį' : 'Naujas renginys'}</h1>
      {user.role !== 'admin' && (
        <p className="text-body-secondary">Išsaugotas renginys bus rodomas viešai, kai jį patvirtins administratorius.</p>
      )}
      {error && <div className="alert alert-danger" role="alert">{error.message}</div>}

      <Field label="Pavadinimas" name="title" defaultValue={event?.title} error={fields.title} />
      <Field as="select" label="Kategorija" name="category" defaultValue={event?.category._id ?? ''} error={fields.category}>
        <option value="" disabled>Pasirinkite</option>
        {categories.data.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
      </Field>
      <Field label="Data ir laikas" name="date" type="datetime-local" defaultValue={event && toInputDate(event.date)} error={fields.date} />
      <Field label="Vieta" name="place" defaultValue={event?.place} error={fields.place} />
      {event && <img src={`/uploads/${event.photo}`} alt="Dabartinė nuotrauka" className="img-fluid rounded mb-2" style={{ maxHeight: 200 }} />}
      <Field
        label={event ? 'Nauja nuotrauka (nebūtina)' : 'Nuotrauka'}
        name="photo" type="file" accept="image/jpeg,image/png,image/webp" error={fields.photo}
      />

      <button className="btn btn-primary" disabled={sending}>Išsaugoti</button>
      <Link className="btn btn-link" to="/admin">Atšaukti</Link>
    </form>
  );
}
