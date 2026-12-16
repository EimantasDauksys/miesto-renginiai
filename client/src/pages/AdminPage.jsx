import { useAuth } from '../auth.jsx';
import LoginPage from './LoginPage.jsx';

// Administracinė sritis. Neprisijungusiam vietoj jos rodoma prisijungimo forma.
export default function AdminPage() {
  const { user, loading } = useAuth();
  if (loading) return <p>Kraunama...</p>;
  if (!user) return <LoginPage />;

  return (
    <>
      <h1 className="h3">Administravimas</h1>
      <p>Sveiki, {user.name}! Renginių valdymas ruošiamas.</p>
    </>
  );
}
