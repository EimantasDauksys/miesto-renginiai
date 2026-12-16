import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Praleidžia tik prisijungusį vartotoją. Žetonas ateina antraštėje: Authorization: Bearer <žetonas>
export async function requireAuth(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: 'Reikia prisijungti' });
  }

  // Vartotojas kaskart tikrinamas duomenų bazėje, todėl užblokavimas suveikia iš karto
  const user = await User.findById(payload.id);
  if (!user || user.blocked) {
    return res.status(401).json({ message: 'Paskyra nerasta arba užblokuota' });
  }
  req.user = user;
  next();
}

// Praleidžia tik administratorių. Naudojama po requireAuth.
export function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Šis veiksmas leidžiamas tik administratoriui' });
  }
  next();
}
