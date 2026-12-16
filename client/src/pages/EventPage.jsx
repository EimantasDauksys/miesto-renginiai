import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useApi } from '../api.js';
import EventDetails from '../components/EventDetails.jsx';
import StarRating from '../components/StarRating.jsx';

// Vieno renginio puslapis, atsidaro paspaudus kortelę. Prisijungti nereikia.
export default function EventPage() {
  const { id } = useParams();
  const { data: event, error } = useApi(`/events/${id}`);

  // Atėjus iš sąrašo vidurio puslapis rodomas nuo viršaus
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [id]);

  return (
    <>
      <Link className="d-inline-block mb-3" to="/">← Visi renginiai</Link>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {!event && !error && <p>Kraunama...</p>}
      {event && (
        <article className="event-page">
          <img src={`/uploads/${event.photo}`} alt="" />
          <div className="panel">
            <header>
              <div>
                <span className="event-category">{event.category.name}</span>
                <h1>{event.title}</h1>
              </div>
              <StarRating event={event} />
            </header>
            <EventDetails event={event} />
          </div>
        </article>
      )}
    </>
  );
}
