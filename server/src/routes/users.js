import { Router } from 'express';
import mongoose from 'mongoose';
import User from '../models/User.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = Router();

// Visi šio failo veiksmai leidžiami tik administratoriui
router.use(requireAuth, requireAdmin);

// GET /api/users - vartotojų sąrašas (slaptažodžio hash niekada nesiunčiam)
router.get('/', async (req, res) => {
  res.json(await User.find().select('name email role blocked createdAt').sort('name').collation({ locale: 'lt' }));
});

// PATCH /api/users/:id/blocked - užblokuoti arba atblokuoti vartotoją
router.patch('/:id/blocked', async (req, res) => {
  const { id } = req.params;
  const blocked = req.body?.blocked;
  if (typeof blocked !== 'boolean') {
    return res.status(400).json({ message: 'Nurodykite, ar blokuoti' });
  }
  const user = mongoose.isValidObjectId(id) ? await User.findById(id) : null;
  if (!user) {
    return res.status(404).json({ message: 'Vartotojas nerastas' });
  }
  // Administratorių blokuoti negalima, kitaip sistema galėtų likti be administratoriaus
  if (user.role === 'admin') {
    return res.status(403).json({ message: 'Administratoriaus blokuoti negalima' });
  }
  user.blocked = blocked;
  await user.save();
  res.json({ blocked });
});

export default router;
