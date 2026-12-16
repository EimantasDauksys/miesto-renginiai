import { useApi } from '../api.js';
import EventCard from '../components/EventCard.jsx';

// Vieša sritis: patvirtinti būsimi renginiai kortelėmis
export default function HomePage() {
  const { data: events, error } = useApi('/events');
  return (
    <>
      <header className="hero mb-4">
        <h1 className="display-5 fw-bold">Kas mieste vakarop?</h1>
        <p className="fs-5 mb-0">Koncertai, parodos, sportas ir šventės – viskas vienoje vietoje.</p>
      </header>

      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {!events && !error && <p>Kraunama...</p>}
      {events?.length === 0 && <p>Artimiausių renginių dar nėra.</p>}
      <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-4">
        {events?.map((event) => (
          <div className="col" key={event._id}><EventCard event={event} /></div>
        ))}
      </div>
    </>
  );
}
