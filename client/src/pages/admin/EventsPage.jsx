import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, useApi } from '../../api.js';
import { useAuth } from '../../auth.jsx';
import { formatDate, STATUS } from '../../format.js';

// Renginių valdymas. Vartotojui serveris grąžina tik jo renginius, administratoriui - visus.
export default function EventsPage() {
  const { user } = useAuth();
  const isAdmin = user.role === 'admin';
  const { data: events, error, reload } = useApi('/events/manage');
  const [actionError, setActionError] = useState('');

  // Atlieka veiksmą serveryje ir atnaujina sąrašą
  async function run(path, options) {
    setActionError('');
    try {
      await api(path, options);
    } catch (err) {
      setActionError(err.message);
    }
    reload();
  }

  const setStatus = (event, status) => run(`/events/${event._id}/status`, { method: 'PATCH', body: { status } });

  function handleDelete(event) {
    if (window.confirm(`Ar tikrai ištrinti renginį „${event.title}“?`)) {
      run(`/events/${event._id}`, { method: 'DELETE' });
    }
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h3 mb-0">{isAdmin ? 'Visi renginiai' : 'Mano renginiai'}</h1>
        <Link className="btn btn-primary" to="/admin/naujas">Naujas renginys</Link>
      </div>
      {(error || actionError) && <div className="alert alert-danger" role="alert">{error || actionError}</div>}
      {!events && !error && <p>Kraunama...</p>}
      {events?.length === 0 && <p>Renginių dar nėra.</p>}
      {events?.length > 0 && (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Nuotrauka</th>
                <th>Pavadinimas</th>
                <th>Kategorija</th>
                <th>Laikas</th>
                <th>Vieta</th>
                {isAdmin && <th>Autorius</th>}
                <th>Būsena</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => {
                const [statusText, color] = STATUS[event.status];
                return (
                  <tr key={event._id}>
                    <td><img src={`/uploads/${event.photo}`} alt="" width="80" height="50" style={{ objectFit: 'cover' }} /></td>
                    <td>{event.title}</td>
                    <td>{event.category.name}</td>
                    <td className="text-nowrap">{formatDate(event.date)}</td>
                    <td>{event.place}</td>
                    {isAdmin && <td>{event.author.name}</td>}
                    <td><span className={`badge text-bg-${color}`}>{statusText}</span></td>
                    <td className="text-nowrap text-end">
                      {isAdmin && event.status !== 'approved' && (
                        <button className="btn btn-sm btn-success me-2" onClick={() => setStatus(event, 'approved')}>Patvirtinti</button>
                      )}
                      {isAdmin && event.status !== 'blocked' && (
                        <button className="btn btn-sm btn-warning me-2" onClick={() => setStatus(event, 'blocked')}>Blokuoti</button>
                      )}
                      <Link className="btn btn-sm btn-outline-secondary me-2" to={`/admin/renginiai/${event._id}`}>Keisti</Link>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(event)}>Ištrinti</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
