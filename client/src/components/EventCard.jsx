import { useState } from 'react';
import { api } from '../api.js';
import { dateParts } from '../format.js';

// Viena renginio kortelė viešame puslapyje. Dešinėje - žvaigždutė, virš jos bendras paspaudimų skaičius.
// Ta pati kortelė naudojama ir formos peržiūroje: tada photoUrl yra ką tik pasirinkta, dar neįkelta nuotrauka.
// featured - didelė kortelė per visą plotį artimiausiam renginiui.
export default function EventCard({ event, featured }) {
  const photo = event.photoUrl || (event.photo && `/uploads/${event.photo}`);
  const { day, month, weekday, time } = dateParts(event.date);
  const [{ rating, rated }, setVote] = useState(event); // rated - ar iš šitos naršyklės jau įvertinta
  const [error, setError] = useState('');

  // Pirmas paspaudimas įvertina, antras - atšaukia
  async function handleRate() {
    setError('');
    try {
      // Rodom skaičių iš duomenų bazės, nes tuo metu galėjo spausti ir kiti
      setVote(await api(`/events/${event._id}/rate`, { method: rated ? 'DELETE' : 'POST' }));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <article className={`event-card ${featured ? 'featured' : ''}`}>
      <div className="event-photo">
        {photo ? <img src={photo} alt="" loading="lazy" /> : <span className="no-photo">Čia bus nuotrauka</span>}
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
          {event.description && <p className="event-description">{event.description}</p>}
          {error && <p className="small text-danger" role="alert">{error}</p>}
        </div>
        <div className="event-rating">
          <span aria-live="polite">{rating}</span>
          <button type="button" className="star" aria-pressed={rated} aria-label={`Įvertinti renginį „${event.title}“`} onClick={handleRate}>
            <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
              <path d="M12 2.8l2.85 5.78 6.38.93-4.62 4.5 1.09 6.35L12 17.36l-5.7 3 1.09-6.35L2.77 9.51l6.38-.93z" />
            </svg>
          </button>
        </div>
      </div>
    </article>
  );
}
