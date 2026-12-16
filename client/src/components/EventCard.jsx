import { Link } from 'react-router-dom';
import { dateParts } from '../format.js';
import StarRating from './StarRating.jsx';

// Viena renginio kortelė: tik svarbiausia informacija, paspaudus atsidaro renginio puslapis.
// Ta pati kortelė naudojama ir formos peržiūroje: tada photoUrl yra ką tik pasirinkta, dar neįkelta nuotrauka.
// featured - didelė kortelė per visą plotį artimiausiam renginiui.
export default function EventCard({ event, featured }) {
  const photo = event.photoUrl || (event.photo && `/uploads/${event.photo}`);
  const { day, month, weekday, time } = dateParts(event.date);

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
          {/* stretched-link - nuoroda veikia paspaudus bet kurią kortelės vietą, išskyrus žvaigždutę */}
          <h2><Link className="stretched-link" to={`/renginys/${event._id}`}>{event.title}</Link></h2>
          <p>
            {weekday}, {time}
            <br />
            {event.place}
          </p>
        </div>
        <StarRating event={event} />
      </div>
    </article>
  );
}
