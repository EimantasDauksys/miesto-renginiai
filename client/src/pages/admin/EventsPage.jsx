import { useState } from 'react';
import { api, useApi } from '../../api.js';
import { useAuth } from '../../auth.jsx';
import { formatDate, STATUS } from '../../format.js';

// Renginių valdymas. Vartotojui serveris grąžina tik jo renginius, administratoriui - visus.
export default function EventsPage() {
  const { user } = useAuth();
  const isAdmin = user.role === 'admin';
  const { data: events, error, reload } = useApi('/events/manage');
  const [actionError, setActionError] = useState('');

  async function handleDelete(event) {
    if (!window.confirm(`Ar tikrai ištrinti renginį „${event.title}“?`)) return;
    setActionError('');
    try {
      await api(`/events/${event._id}`, { method: 'DELETE' });
    } catch (err) {
      setActionError(err.message);
    }
    reload();
  }

  return (
    <>
      <h1 className="h3 mb-3">{isAdmin ? 'Visi renginiai' : 'Mano renginiai'}</h1>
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
