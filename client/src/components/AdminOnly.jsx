import { Outlet } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

// Puslapiai, kuriuos mato tik administratorius. Pačius duomenis papildomai saugo serveris (requireAdmin).
export default function AdminOnly() {
  const { user } = useAuth();
  return user.role === 'admin' ? <Outlet /> : <p>Šis puslapis skirtas tik administratoriui.</p>;
}
