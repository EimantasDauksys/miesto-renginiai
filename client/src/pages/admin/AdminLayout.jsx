import { Outlet } from 'react-router-dom';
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
      <Outlet />
    </>
  );
}
