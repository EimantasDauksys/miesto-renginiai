import { useState } from 'react';
import { api } from '../api.js';

// Žvaigždutė, virš jos - bendras paspaudimų skaičius. Naudojama kortelėje ir renginio puslapyje.
export default function StarRating({ event }) {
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
    <div className="event-rating">
      <span aria-live="polite">{rating}</span>
      <button type="button" className="star" aria-pressed={rated} aria-label={`Įvertinti renginį „${event.title}“`} onClick={handleRate}>
        <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
          <path d="M12 2.8l2.85 5.78 6.38.93-4.62 4.5 1.09 6.35L12 17.36l-5.7 3 1.09-6.35L2.77 9.51l6.38-.93z" />
        </svg>
      </button>
      {error && <p className="small text-danger" role="alert">{error}</p>}
    </div>
  );
}
