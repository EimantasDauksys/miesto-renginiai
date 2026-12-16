import { Router } from 'express';
import mongoose from 'mongoose';
import Category from '../models/Category.js';
import Event from '../models/Event.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { isText } from '../validation.js';

const router = Router();

// GET /api/categories - visų kategorijų sąrašas pagal abėcėlę (mato visi, reikia paieškos filtrui)
router.get('/', async (req, res) => {
  res.json(await Category.find().sort('name').collation({ locale: 'lt' }));
});

// POST /api/categories - nauja kategorija (tik administratorius)
router.post('/', requireAuth, requireAdmin, async (req, res) => {
  const name = req.body?.name;
  if (!isText(name, 2, 50)) {
    return res.status(400).json({ message: 'Pavadinimas turi būti nuo 2 iki 50 simbolių' });
  }
  try {
    res.status(201).json(await Category.create({ name }));
  } catch (err) {
    // 11000 - tokia kategorija jau yra (unique)
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Tokia kategorija jau yra' });
    }
    throw err;
  }
});

// DELETE /api/categories/:id - kategorijos trynimas (tik administratorius)
router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(404).json({ message: 'Kategorija nerasta' });
  }
  // Jei kategorija turi renginių, netrinam - kitaip renginiai liktų be kategorijos
  if (await Event.exists({ category: id })) {
    return res.status(409).json({ message: 'Kategorija naudojama renginiuose, ištrinti negalima' });
  }
  const category = await Category.findByIdAndDelete(id);
  if (!category) {
    return res.status(404).json({ message: 'Kategorija nerasta' });
  }
  res.status(204).end();
});

export default router;
