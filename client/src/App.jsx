import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import AdminLayout from './pages/admin/AdminLayout.jsx';
import EventsPage from './pages/admin/EventsPage.jsx';
import HomePage from './pages/HomePage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';

// Puslapių adresai. Keičiantis adresui puslapis neperkraunamas (SPA).
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<EventsPage />} />
        </Route>
        <Route path="/registracija" element={<RegisterPage />} />
        <Route path="*" element={<h1 className="h3">Puslapis nerastas</h1>} />
      </Route>
    </Routes>
  );
}
