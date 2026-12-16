import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import HomePage from './pages/HomePage.jsx';

// Puslapių adresai. Keičiantis adresui puslapis neperkraunamas (SPA).
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="*" element={<h1 className="h3">Puslapis nerastas</h1>} />
      </Route>
    </Routes>
  );
}
