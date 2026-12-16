import { useState } from 'react';
import { api } from '../api.js';
import { formatDate } from '../format.js';

// Viena renginio kortelė viešame puslapyje. Dešinėje - žvaigždutė, virš jos bendras paspaudimų skaičius.
export default function EventCard({ event }) {
  const [rating, setRating] = useState(event.rating);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  async function handleRate() {
    setError('');
    setSending(true);
    try {
      const result = await api(`/events/${event._id}/rate`, { method: 'POST' });
      setRating(result.rating); // rodom skaičių iš duomenų bazės, nes tuo metu galėjo spausti ir kiti
    } catch (err) {
      setError(err.message);
    }
    setSending(false);
  }

  return (
    <article className="card event-card h-100">
      <img src={`/uploads/${event.photo}`} alt={event.title} className="card-img-top" loading="lazy" />
      <div className="card-body d-flex gap-3">
        <div className="flex-grow-1 text-break">
          <span className="small fw-semibold text-primary">{event.category.name}</span>
          <h2 className="h5 my-1">{event.title}</h2>
          <p className="text-body-secondary mb-0">
            <time dateTime={event.date}>{formatDate(event.date)}</time>
            <br />
            {event.place}
          </p>
          {error && <p className="small text-danger mt-2 mb-0" role="alert">{error}</p>}
        </div>
        <div className="text-center align-self-center">
          <div className="fs-5 fw-semibold" aria-live="polite">{rating}</div>
          <button type="button" className="star" aria-label={`Įvertinti renginį „${event.title}“`} onClick={handleRate} disabled={sending}>
            ★
          </button>
        </div>
      </div>
    </article>
  );
}
