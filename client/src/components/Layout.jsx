import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import Logo from './Logo.jsx';
import ThemeToggle from './ThemeToggle.jsx';

// Bendras visų puslapių rėmas: viršuje meniu, po juo puslapio turinys (Outlet)
export default function Layout() {
  const { user, loading, logout } = useAuth();
  const [open, setOpen] = useState(false); // ar telefone išskleistas meniu
  const close = () => setOpen(false);
  const isHome = useLocation().pathname === '/'; // pradiniame puslapyje meniu guli ant nuotraukos

  return (
    <div className="d-flex flex-column min-vh-100">
      <nav
        className={`navbar navbar-expand-md ${isHome ? `navbar-over ${open ? 'open' : ''}` : 'border-bottom'}`}
        data-bs-theme={isHome ? 'dark' : undefined}
      >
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
      <main className={isHome ? '' : 'container py-4'}>
        <Outlet />
      </main>
      <footer className="mt-auto border-top">
        <div className="container d-flex flex-wrap justify-content-between align-items-center gap-2 py-4 text-body-secondary small">
          <Logo />
          <span>Visi miesto renginiai vienoje vietoje</span>
          <span>Nuotraukos: Colin Lloyd, Krys Amon (Unsplash)</span>
        </div>
      </footer>
    </div>
  );
}
