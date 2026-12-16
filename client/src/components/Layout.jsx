import { Link, NavLink, Outlet } from 'react-router-dom';

// Bendras visų puslapių rėmas: viršuje meniu, po juo puslapio turinys (Outlet)
export default function Layout() {
  return (
    <>
      <nav className="navbar border-bottom mb-4">
        <div className="container">
          <Link className="navbar-brand" to="/">Miesto renginiai</Link>
          <div className="d-flex gap-3">
            <NavLink className="nav-link" to="/admin">Administravimas</NavLink>
          </div>
        </div>
      </nav>
      <main className="container pb-5">
        <Outlet />
      </main>
    </>
  );
}
