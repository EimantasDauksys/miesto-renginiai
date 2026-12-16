import { useState } from 'react';
import { api } from '../api.js';
import { dateParts } from '../format.js';

// Viena renginio kortelė viešame puslapyje. Dešinėje - žvaigždutė, virš jos bendras paspaudimų skaičius.
// featured - didelė kortelė per visą plotį artimiausiam renginiui.
export default function EventCard({ event, featured }) {
  const { day, month, weekday, time } = dateParts(event.date);
  const [rating, setRating] = useState(event.rating);
  const [rated, setRated] = useState(event.rated); // ar iš šitos naršyklės jau įvertinta
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  async function handleRate() {
    setError('');
    setSending(true);
    try {
      const result = await api(`/events/${event._id}/rate`, { method: 'POST' });
      setRating(result.rating); // rodom skaičių iš duomenų bazės, nes tuo metu galėjo spausti ir kiti
      setRated(true);
    } catch (err) {
      setError(err.message);
      if (err.status === 409) setRated(true); // jau įvertinta, pvz. kitame skirtuke
    }
    setSending(false);
  }

  return (
    <article className={`event-card ${featured ? 'featured' : ''}`}>
      <div className="event-photo">
        <img src={`/uploads/${event.photo}`} alt="" loading="lazy" />
        <time className="event-date" dateTime={event.date}>
          <strong>{day}</strong>
          {month}
        </time>
      </div>
      <div className="event-body">
        <div className="event-info">
          <span className="event-category">{featured && 'Artimiausias · '}{event.category.name}</span>
          <h2>{event.title}</h2>
          <p>
            {weekday}, {time}
            <br />
            {event.place}
          </p>
          {error && <p className="small text-danger" role="alert">{error}</p>}
        </div>
        <div className="event-rating">
          <span aria-live="polite">{rating}</span>
          <button
            type="button" className="star" onClick={handleRate} disabled={sending || rated}
            aria-label={rated ? `Renginys „${event.title}“ jau įvertintas` : `Įvertinti renginį „${event.title}“`}
          >
            {rated ? '★' : '☆'}
          </button>
        </div>
      </div>
    </article>
  );
}
