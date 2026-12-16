import { Router } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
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

export default router;
