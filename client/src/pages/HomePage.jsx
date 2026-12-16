import { Link } from 'react-router-dom';
import { useApi } from '../api.js';
import EventCard from '../components/EventCard.jsx';

// Vieša sritis: patvirtinti būsimi renginiai kortelėmis
export default function HomePage() {
  const { data: events, error } = useApi('/events');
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

      <section className="container py-5">
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {!events && !error && <p>Kraunama...</p>}
      {events?.length === 0 && <p>Artimiausių renginių dar nėra.</p>}
      <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-4">
        {events?.map((event) => (
          <div className="col" key={event._id}><EventCard event={event} /></div>
        ))}
      </div>
      </section>
    </>
  );
}
