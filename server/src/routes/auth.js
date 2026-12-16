import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { validateRegister } from '../validation.js';

const router = Router();

// POST /api/auth/register - naujo vartotojo registracija
router.post('/register', async (req, res) => {
  const data = req.body ?? {};
  const errors = validateRegister(data);
  if (Object.keys(errors).length) {
    return res.status(400).json({ message: 'Patikrinkite formos laukus', errors });
  }

  // Slaptažodis užšifruojamas (hash). Iš šio teksto tikro slaptažodžio atgauti neįmanoma.
  const passwordHash = await bcrypt.hash(data.password, 10);

  try {
    // Rolės iš formos neimam, kitaip bet kas galėtų užsiregistruoti administratoriumi
    await User.create({ name: data.name, email: data.email, passwordHash });
  } catch (err) {
    // 11000 - MongoDB klaida, kai toks el. paštas jau yra (unique)
    if (err.code === 11000) {
      const message = 'Vartotojas su tokiu el. paštu jau yra';
      return res.status(409).json({ message, errors: { email: message } });
    }
    throw err;
  }
  res.status(201).json({ message: 'Registracija sėkminga, galite prisijungti' });
});

// POST /api/auth/login - prisijungimas
router.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ message: 'Įveskite el. paštą ir slaptažodį' });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() });
  // Ta pati klaida abiem atvejais: nesakom, ar neteisingas paštas, ar slaptažodis
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ message: 'Neteisingas el. paštas arba slaptažodis' });
  }
  if (user.blocked) {
    return res.status(403).json({ message: 'Jūsų paskyra užblokuota' });
  }

  // Žetonas (JWT) įrodo, kad vartotojas prisijungęs. Naršyklė jį siunčia su kiekviena užklausa.
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '8h' });
  res.json({ token, user: { id: user._id, name: user.name, role: user.role } });
});

// GET /api/auth/me - kas dabar prisijungęs (naudojama perkrovus puslapį)
router.get('/me', requireAuth, (req, res) => {
  res.json({ id: req.user._id, name: req.user.name, role: req.user.role });
});

export default router;
