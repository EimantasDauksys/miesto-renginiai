import { Router } from 'express';
import Category from '../models/Category.js';
import Event from '../models/Event.js';
import { requireAuth } from '../middleware/auth.js';
import { savePhoto, uploadPhoto } from '../middleware/upload.js';
import { validateEvent } from '../validation.js';

const router = Router();

// POST /api/events - naujas renginys (tik prisijungęs vartotojas)
router.post('/', requireAuth, uploadPhoto, async (req, res) => {
  const data = req.body ?? {};
  const errors = validateEvent(data);
  if (!errors.date && new Date(data.date) < new Date()) errors.date = 'Renginio laikas jau praėjo';
  if (!errors.category && !(await Category.exists({ _id: data.category }))) errors.category = 'Tokios kategorijos nėra';
  if (!req.file) errors.photo = 'Įkelkite JPG, PNG arba WEBP nuotrauką';
  if (Object.keys(errors).length) {
    return res.status(400).json({ message: 'Patikrinkite formos laukus', errors });
  }

  const event = await Event.create({
    title: data.title,
    category: data.category,
    date: data.date,
    place: data.place,
    photo: await savePhoto(req.file),
    author: req.user._id, // autorius imamas iš žetono, ne iš formos - svetimu vardu skelbti negalima
    // Vartotojo renginys laukia patvirtinimo, administratoriaus - rodomas iš karto
    status: req.user.role === 'admin' ? 'approved' : 'pending',
  });
  res.status(201).json(event);
});

export default router;
