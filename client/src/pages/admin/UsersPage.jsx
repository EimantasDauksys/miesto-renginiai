import { useState } from 'react';
import { api, useApi } from '../../api.js';

// Vartotojų sąrašas ir blokavimas (tik administratoriui)
export default function UsersPage() {
  const { data: users, error, reload } = useApi('/users');
  const [actionError, setActionError] = useState('');

  async function toggleBlocked(user) {
    setActionError('');
    try {
      await api(`/users/${user._id}/blocked`, { method: 'PATCH', body: { blocked: !user.blocked } });
    } catch (err) {
      setActionError(err.message);
    }
    reload();
  }

  return (
    <>
      <h1 className="h3 mb-3">Vartotojai</h1>
      {(error || actionError) && <div className="alert alert-danger" role="alert">{error || actionError}</div>}
      {!users && !error && <p>Kraunama...</p>}
      {users && (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr><th>Vardas</th><th>El. paštas</th><th>Rolė</th><th>Būsena</th><th></th></tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.role === 'admin' ? 'Administratorius' : 'Vartotojas'}</td>
                  <td>
                    <span className={`badge text-bg-${user.blocked ? 'danger' : 'success'}`}>
                      {user.blocked ? 'Užblokuotas' : 'Aktyvus'}
                    </span>
                  </td>
                  <td className="text-end">
                    {user.role !== 'admin' && (
                      <button className={`btn btn-sm btn-${user.blocked ? 'success' : 'warning'}`} onClick={() => toggleBlocked(user)}>
                        {user.blocked ? 'Atblokuoti' : 'Blokuoti'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
