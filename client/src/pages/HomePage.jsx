import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../api.js';
import EventCard from '../components/EventCard.jsx';
import EventFilter, { EMPTY_FILTER } from '../components/EventFilter.jsx';

// Iš paieškos laukų sudaro adresą, pvz. /events?category=...&from=...
// Diena "iki" įskaitoma visa, iki pat vidurnakčio.
function eventsPath({ category, from, to }) {
  const query = new URLSearchParams();
  if (category) query.set('category', category);
  if (from) query.set('from', new Date(`${from}T00:00`).toISOString());
  if (to) query.set('to', new Date(`${to}T23:59:59`).toISOString());
  return `/events?${query}`;
}

// Vieša sritis: patvirtinti būsimi renginiai ir jų paieška
export default function HomePage() {
  const [filter, setFilter] = useState(EMPTY_FILTER);
  const { data: events, error } = useApi(eventsPath(filter));

  return (
    <>
      <header className="hero" data-bs-theme="dark">
        <div className="hero-photo hero-day" />
        <div className="hero-photo hero-night" />
        <div className="container">
          <h1>Kas mieste<br />vakarop?</h1>
          <p>Koncertai, parodos, sportas ir šventės. Rask, kur eiti šiandien, arba pakviesk miestą į savo renginį.</p>
          <Link className="btn btn-primary btn-lg" to="/admin/naujas">Paskelbti renginį</Link>
        </div>
      </header>

      <section className="container pb-5">
        <EventFilter filter={filter} onChange={setFilter} />

        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        {!events && !error && <p>Kraunama...</p>}
        {events?.length === 0 && (
          <div className="text-center py-5">
            <h2>Renginių nerasta</h2>
            <p className="text-body-secondary">Pabandyk kitą kategoriją arba laiką.</p>
          </div>
        )}
        <div className="events">
          {/* Serveris rikiuoja pagal datą, todėl pirmas sąraše yra artimiausias */}
          {events?.map((event, index) => <EventCard key={event._id} event={event} featured={index === 0} />)}
        </div>
      </section>
    </>
  );
}
