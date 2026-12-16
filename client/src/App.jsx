import { Route, Routes } from 'react-router-dom';
import AdminOnly from './components/AdminOnly.jsx';
import Layout from './components/Layout.jsx';
import AdminLayout from './pages/admin/AdminLayout.jsx';
import CategoriesPage from './pages/admin/CategoriesPage.jsx';
import EventFormPage from './pages/admin/EventFormPage.jsx';
import EventsPage from './pages/admin/EventsPage.jsx';
import UsersPage from './pages/admin/UsersPage.jsx';
import EventPage from './pages/EventPage.jsx';
import HomePage from './pages/HomePage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';

// Puslapių adresai. Keičiantis adresui puslapis neperkraunamas (SPA).
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/renginys/:id" element={<EventPage />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<EventsPage />} />
          {/* key - pereinant tarp puslapių forma sukuriama iš naujo, tuščia */}
          <Route path="naujas" element={<EventFormPage key="naujas" />} />
          <Route path="renginiai/:id" element={<EventFormPage key="keisti" />} />
          <Route element={<AdminOnly />}>
            <Route path="kategorijos" element={<CategoriesPage />} />
            <Route path="vartotojai" element={<UsersPage />} />
          </Route>
        </Route>
        <Route path="/registracija" element={<RegisterPage />} />
        <Route path="*" element={<h1 className="h3">Puslapis nerastas</h1>} />
      </Route>
    </Routes>
  );
}
