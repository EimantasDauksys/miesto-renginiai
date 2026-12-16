import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, useApi } from '../../api.js';
import { useAuth } from '../../auth.jsx';
import EventCard from '../../components/EventCard.jsx';
import EventDetails from '../../components/EventDetails.jsx';
import Field from '../../components/Field.jsx';

// Datą iš serverio paverčia į formos lauko formatą (vietos laikas, pvz. "2026-12-20T18:00")
const toInputDate = (date) => {
  const d = new Date(date);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

// Puslapis naujam renginiui (/admin/naujas) ir keitimui (/admin/renginiai/:id).
// Pirma gaunam duomenis, tik tada rodom formą, kad laukai iškart būtų užpildyti.
export default function EventFormPage() {
  const { id } = useParams();
  const categories = useApi('/categories');
  const events = useApi('/events/manage');

  const loadError = categories.error || events.error;
  if (loadError) return <div className="alert alert-danger" role="alert">{loadError}</div>;
  if (!categories.data || !events.data) return <p>Kraunama...</p>;

  const event = id && events.data.find((e) => e._id === id);
  if (id && !event) return <p>Renginys nerastas.</p>;
  return <EventForm event={event} categories={categories.data} />;
}

// Kairėje forma, dešinėje - kaip renginys atrodys lankytojams
function EventForm({ event, categories }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);
  const [draft, setDraft] = useState({ ...event, category: event?.category._id }); // tai, kas dabar įrašyta formoje

  // Keičiant bet kurį lauką atnaujinama peržiūra
  function handleChange({ target }) {
    if (target.name !== 'photo') return setDraft({ ...draft, [target.name]: target.value });
    if (draft.photoUrl) URL.revokeObjectURL(draft.photoUrl); // atlaisvinam ankstesnės nuotraukos atmintį
    const [file] = target.files;
    // Laikinas adresas leidžia parodyti nuotrauką dar neįkėlus jos į serverį
    setDraft({ ...draft, photoUrl: file && URL.createObjectURL(file) });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const form = new FormData(e.target);
    // Datą siunčiam su laiko juosta, kad serveris ją suprastų teisingai
    const date = form.get('date');
    if (date) form.set('date', new Date(date).toISOString());

    setError(null);
    setSending(true);
    try {
      await api(event ? `/events/${event._id}` : '/events', { method: event ? 'PUT' : 'POST', body: form });
      navigate('/admin');
    } catch (err) {
      setError(err);
      setSending(false);
    }
  }

  const fields = error?.fields ?? {};
  const priceFrom = String(draft.priceFrom) === 'true'; // iš formos ateina tekstas, iš serverio - true arba false
  const preview = {
    ...draft,
    priceFrom,
    title: draft.title || 'Renginio pavadinimas',
    place: draft.place || 'Vieta',
    date: draft.date || Date.now(),
    category: { name: categories.find((c) => c._id === draft.category)?.name ?? 'Kategorija' },
    rating: event?.rating ?? 0,
  };

  return (
    <div className="event-editor">
      <form className="panel" onSubmit={handleSubmit} onChange={handleChange} noValidate>
        <h1 className="h2 mb-3">{event ? 'Keisti renginį' : 'Naujas renginys'}</h1>
        {user.role !== 'admin' && (
          <p className="text-body-secondary">Išsaugotas renginys bus rodomas viešai, kai jį patvirtins administratorius.</p>
        )}
        {error && <div className="alert alert-danger" role="alert">{error.message}</div>}

        <Field label="Pavadinimas" name="title" defaultValue={event?.title} error={fields.title} />
        <Field
          as="textarea" label="Aprašymas (nebūtinas)" name="description" rows="5" maxLength="2000"
          defaultValue={event?.description} error={fields.description}
        />
        <div className="row">
          <div className="col-sm-6">
            <Field as="select" label="Kategorija" name="category" defaultValue={event?.category._id ?? ''} error={fields.category}>
              <option value="" disabled>Pasirinkite</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </Field>
          </div>
          <div className="col-sm-6">
            <Field label="Data ir laikas" name="date" type="datetime-local" defaultValue={event && toInputDate(event.date)} error={fields.date} />
          </div>
        </div>
        <Field label="Vieta" name="place" defaultValue={event?.place} error={fields.place} />
        <div className="row">
          <div className="col-sm-6">
            <Field as="select" label="Bilietai" name="priceFrom" defaultValue={String(priceFrom)} error={fields.priceFrom}>
              <option value="false">Vienas bilieto tipas</option>
              <option value="true">Keli bilietų variantai</option>
            </Field>
          </div>
          <div className="col-sm-6">
            <Field
              label={priceFrom ? 'Pigiausio bilieto kaina, €' : 'Kaina, € (0 – nemokamai)'}
              name="price" type="number" min="0" step="0.01" placeholder={priceFrom ? '' : 'Nebūtina'}
              defaultValue={event?.price} error={fields.price}
            />
          </div>
        </div>
        <Field
          label={event ? 'Nauja nuotrauka (nebūtina)' : 'Nuotrauka (JPG, PNG arba WEBP, iki 5 MB)'}
          name="photo" type="file" accept="image/jpeg,image/png,image/webp" error={fields.photo}
        />

        <button className="btn btn-primary" disabled={sending}>Išsaugoti</button>
        <Link className="btn btn-link" to="/admin">Atšaukti</Link>
      </form>

      <section className="preview" aria-label="Peržiūra">
        <h2 className="h4 text-center mb-3">Taip matys lankytojai</h2>
        {/* inert - peržiūroje žvaigždutė ir nuorodos nespaudžiamos */}
        <div inert>
          <EventCard event={preview} />
          <h2 className="h4 text-center mt-4 mb-3">Paspaudus kortelę</h2>
          <div className="panel"><EventDetails event={preview} /></div>
        </div>
      </section>
    </div>
  );
}
