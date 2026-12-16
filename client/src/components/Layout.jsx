import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import Logo from './Logo.jsx';
import ThemeToggle from './ThemeToggle.jsx';

// Bendras visų puslapių rėmas: viršuje meniu, po juo puslapio turinys (Outlet)
export default function Layout() {
  const { user, loading, logout } = useAuth();
  const [open, setOpen] = useState(false); // ar telefone išskleistas meniu
  const close = () => setOpen(false);

  return (
    <div className="d-flex flex-column min-vh-100">
      <nav className="navbar navbar-expand-md border-bottom mb-4">
        <div className="container">
          <Link className="navbar-brand" to="/" onClick={close}><Logo /></Link>
          <button
            type="button" className="navbar-toggler" aria-label="Meniu"
            aria-expanded={open} aria-controls="meniu" onClick={() => setOpen(!open)}
          >
            <span className="navbar-toggler-icon" />
          </button>

          <div id="meniu" className={`navbar-collapse collapse ${open ? 'show' : ''}`}>
            <div className="navbar-nav me-auto" onClick={close}>
              <NavLink className="nav-link" to="/" end>Renginiai</NavLink>
              {user && (
                <NavLink className="nav-link" to="/admin">
                  {user.role === 'admin' ? 'Administravimas' : 'Mano renginiai'}
                </NavLink>
              )}
            </div>
            <div className="d-flex flex-wrap align-items-center gap-2 py-2 py-md-0">
              <ThemeToggle />
              {user && (
                <>
                  <span className="text-body-secondary mx-1">{user.name}</span>
                  <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => { close(); logout(); }}>Atsijungti</button>
                </>
              )}
              {!user && !loading && (
                <>
                  <Link className="btn btn-outline-secondary btn-sm" to="/registracija" onClick={close}>Registruotis</Link>
                  <Link className="btn btn-primary btn-sm" to="/admin" onClick={close}>Prisijungti</Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>
      <main className="container pb-5">
        <Outlet />
      </main>
      <footer className="mt-auto text-center text-body-secondary small">
        <div className="skyline" />
        <p className="py-3 mb-0">VakarOP.lt – visi miesto renginiai vienoje vietoje</p>
      </footer>
    </div>
  );
}
