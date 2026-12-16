import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import Logo from './Logo.jsx';
import ThemeToggle from './ThemeToggle.jsx';

// Bendras visų puslapių rėmas: viršuje meniu, po juo puslapio turinys (Outlet)
export default function Layout() {
  const { user, logout } = useAuth();
  return (
    <>
      <nav className="navbar border-bottom mb-4">
        <div className="container">
          <Link className="navbar-brand" to="/"><Logo /></Link>
          <div className="d-flex align-items-center gap-3">
            <ThemeToggle />
            <NavLink className="nav-link" to="/admin">Administravimas</NavLink>
            {user && <button className="btn btn-outline-secondary btn-sm" onClick={logout}>Atsijungti</button>}
          </div>
        </div>
      </nav>
      <main className="container pb-5">
        <Outlet />
      </main>
    </>
  );
}
