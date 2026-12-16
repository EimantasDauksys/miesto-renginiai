import { formatDate } from '../format.js';

// Viena renginio kortelė viešame puslapyje
export default function EventCard({ event }) {
  return (
    <article className="card event-card h-100">
      <img src={`/uploads/${event.photo}`} alt={event.title} className="card-img-top" loading="lazy" />
      <div className="card-body">
        <span className="small fw-semibold text-primary">{event.category.name}</span>
        <h2 className="h5 my-1 text-break">{event.title}</h2>
        <p className="text-body-secondary mb-0">
          <time dateTime={event.date}>{formatDate(event.date)}</time>
          <br />
          {event.place}
        </p>
      </div>
    </article>
  );
}
