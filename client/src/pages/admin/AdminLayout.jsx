import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../auth.jsx';
import LoginPage from '../LoginPage.jsx';

// Administracinės srities rėmas. Neprisijungusiam vietoj turinio rodoma prisijungimo forma.
export default function AdminLayout() {
  const { user, loading } = useAuth();
  if (loading) return <p>Kraunama...</p>;
  if (!user) return <LoginPage />;

  return (
    <>
      <p className="text-body-secondary">Prisijungęs: {user.name}</p>
      {user.role === 'admin' && (
        <ul className="nav nav-tabs mb-4">
          <li className="nav-item"><NavLink className="nav-link" to="/admin" end>Renginiai</NavLink></li>
          <li className="nav-item"><NavLink className="nav-link" to="/admin/kategorijos">Kategorijos</NavLink></li>
          <li className="nav-item"><NavLink className="nav-link" to="/admin/vartotojai">Vartotojai</NavLink></li>
        </ul>
      )}
      <Outlet />
    </>
  );
}
