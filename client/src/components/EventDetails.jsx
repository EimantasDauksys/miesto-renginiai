import { formatLongDate, formatPrice, dateParts } from '../format.js';

// Išsami renginio informacija. Naudojama renginio puslapyje ir formos peržiūroje.
export default function EventDetails({ event }) {
  return (
    <>
      <dl className="event-facts">
        <div><dt>Data</dt><dd>{formatLongDate(event.date)}</dd></div>
        <div><dt>Pradžia</dt><dd>{dateParts(event.date).time}</dd></div>
        <div>
          <dt>Vieta</dt>
          <dd>
            {event.place}
            <br />
            <a
              className="small" target="_blank" rel="noreferrer"
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.place)}`}
            >
              Rodyti žemėlapyje
            </a>
          </dd>
        </div>
        <div><dt>Kaina</dt><dd>{formatPrice(event.price)}</dd></div>
      </dl>
      {event.description && <p className="event-description">{event.description}</p>}
    </>
  );
}
