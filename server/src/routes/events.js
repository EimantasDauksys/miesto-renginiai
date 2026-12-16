import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import mongoose from 'mongoose';
import Category from '../models/Category.js';
import Event from '../models/Event.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { deletePhoto, savePhoto, uploadPhoto } from '../middleware/upload.js';
import { validateEvent } from '../validation.js';

const router = Router();

// Laukai, kuriuos mato visi. Kas autorius, viešai nerodom.
const PUBLIC_FIELDS = 'title description price priceFrom category date place photo rating';

// Slapukas su atsitiktiniu numeriu: pagal jį atpažįstam naršyklę, bet ne žmogų
function getVisitor(req, res) {
  const known = req.headers.cookie?.match(/(?:^|; )lankytojas=([\w-]{36})(?:;|$)/)?.[1];
  if (known) return known;
  const visitor = randomUUID();
  // httpOnly - slapuko negali perskaityti puslapio programos, galioja metus
  res.cookie('lankytojas', visitor, { httpOnly: true, sameSite: 'lax', maxAge: 365 * 24 * 60 * 60 * 1000 });
  return visitor;
}

// Patikrina renginio formą. oldEvent - keičiamas renginys (naujam renginiui jo nėra).
async function checkForm(req, oldEvent) {
  const data = req.body ?? {};
  const errors = validateEvent(data);

  // Laikas turi būti ateityje. Keičiant seną renginį, jo paties laiką palikti galima.
  const sameDate = oldEvent && Number(new Date(data.date)) === Number(oldEvent.date);
  if (!errors.date && !sameDate && new Date(data.date) < new Date()) errors.date = 'Renginio laikas jau praėjo';

  if (!errors.category && !(await Category.exists({ _id: data.category }))) errors.category = 'Tokios kategorijos nėra';

  // Naujam renginiui nuotrauka būtina, keičiant galima palikti seną
  if (req.wrongPhoto || (!req.file && !oldEvent)) errors.photo = 'Įkelkite JPG, PNG arba WEBP nuotrauką';
  return errors;
}

// Suranda renginį pagal id ir praleidžia tik jo autorių arba administratorių
async function requireOwner(req, res, next) {
  const { id } = req.params;
  const event = mongoose.isValidObjectId(id) ? await Event.findById(id) : null;
  if (!event) {
    return res.status(404).json({ message: 'Renginys nerastas' });
  }
  if (req.user.role !== 'admin' && !event.author.equals(req.user._id)) {
    return res.status(403).json({ message: 'Galite keisti tik savo renginius' });
  }
  req.event = event;
  next();
}

// GET /api/events?category=&from=&to= - vieša paieška, prisijungti nereikia
router.get('/', async (req, res) => {
  const { category, from, to } = req.query;

  // Viešai rodomi tik patvirtinti renginiai. Nenurodžius laiko - tik būsimi.
  const filter = { status: 'approved', date: { $gte: new Date() } };

  if (category) {
    if (typeof category !== 'string' || !mongoose.isValidObjectId(category)) {
      return res.status(400).json({ message: 'Neteisinga kategorija' });
    }
    filter.category = category;
  }
  if (from) filter.date.$gte = new Date(from); // nuo kada
  if (to) filter.date.$lte = new Date(to); // iki kada
  if (Object.values(filter.date).some((date) => Number.isNaN(date.getTime()))) {
    return res.status(400).json({ message: 'Neteisinga data' });
  }

  // populate vietoj kategorijos id įdeda jos pavadinimą (kaip JOIN SQL bazėje).
  // shortcut: grąžinami visi renginiai, kai jų bus šimtai - reikės puslapiavimo.
  const events = await Event.find(filter)
    .select(PUBLIC_FIELDS)
    .populate('category', 'name')
    .sort('date');

  // rated - ar iš šitos naršyklės renginys jau įvertintas.
  // Numeris duodamas jau atidarius puslapį, kad ir pirmas greitas dvigubas paspaudimas būtų vienas balsas.
  const rated = new Set((await Event.distinct('_id', { voters: getVisitor(req, res) })).map(String));
  res.json(events.map((event) => ({ ...event.toObject(), rated: rated.has(event.id) })));
});

// GET /api/events/manage - valdymo sąrašas: vartotojas mato savo renginius, administratorius - visus
router.get('/manage', requireAuth, async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { author: req.user._id };
  const events = await Event.find(filter)
    .populate('category', 'name')
    .populate('author', 'name email')
    .sort('-createdAt'); // naujausi viršuje
  res.json(events);
});

// GET /api/events/:id - vieno patvirtinto renginio informacija, prisijungti nereikia.
// Turi būti po /manage, kitaip žodis "manage" būtų palaikytas renginio id.
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  const event = mongoose.isValidObjectId(id)
    ? await Event.findOne({ _id: id, status: 'approved' }).select(PUBLIC_FIELDS).populate('category', 'name')
    : null;
  if (!event) {
    return res.status(404).json({ message: 'Renginys nerastas' });
  }
  const rated = Boolean(await Event.exists({ _id: id, voters: getVisitor(req, res) }));
  res.json({ ...event.toObject(), rated });
});

// POST /api/events - naujas renginys (tik prisijungęs vartotojas)
router.post('/', requireAuth, uploadPhoto, async (req, res) => {
  const errors = await checkForm(req);
  if (Object.keys(errors).length) {
    return res.status(400).json({ message: 'Patikrinkite formos laukus', errors });
  }

  const { title, description, price, priceFrom, category, date, place } = req.body;
  const event = await Event.create({
    title,
    description,
    price,
    priceFrom,
    category,
    date,
    place,
    photo: await savePhoto(req.file),
    author: req.user._id, // autorius imamas iš žetono, ne iš formos - svetimu vardu skelbti negalima
    // Vartotojo renginys laukia patvirtinimo, administratoriaus - rodomas iš karto
    status: req.user.role === 'admin' ? 'approved' : 'pending',
  });
  res.status(201).json(event);
});

// PUT /api/events/:id - renginio keitimas (tik autorius arba administratorius)
router.put('/:id', requireAuth, requireOwner, uploadPhoto, async (req, res) => {
  const { event } = req;
  const errors = await checkForm(req, event);
  if (Object.keys(errors).length) {
    return res.status(400).json({ message: 'Patikrinkite formos laukus', errors });
  }

  const { title, description, price, priceFrom, category, date, place } = req.body;
  event.set({ title, description, price, priceFrom, category, date, place });
  // Vartotojo pakeistą renginį administratorius turi patvirtinti iš naujo.
  // Kitaip būtų galima gauti patvirtinimą ir tada įrašyti bet ką.
  if (req.user.role !== 'admin') event.status = 'pending';

  const oldPhoto = event.photo;
  if (req.file) event.photo = await savePhoto(req.file);
  await event.save();
  if (req.file) await deletePhoto(oldPhoto); // seną nuotrauką trinam tik sėkmingai išsaugoję naują
  res.json(event);
});

// PATCH /api/events/:id/status - patvirtinti arba užblokuoti renginį (tik administratorius)
router.patch('/:id/status', requireAuth, requireAdmin, requireOwner, async (req, res) => {
  const status = req.body?.status;
  if (!['approved', 'blocked'].includes(status)) {
    return res.status(400).json({ message: 'Neteisinga būsena' });
  }
  req.event.status = status;
  await req.event.save();
  res.json({ status });
});

// DELETE /api/events/:id - renginio trynimas kartu su nuotrauka (tik autorius arba administratorius)
router.delete('/:id', requireAuth, requireOwner, async (req, res) => {
  await req.event.deleteOne();
  await deletePhoto(req.event.photo);
  res.status(204).end();
});

// Uždeda arba nuima žvaigždutę. Vertinti gali visi, bet tik patvirtintus renginius ir iš vienos naršyklės tik kartą.
async function rate(req, res, add) {
  const { id } = req.params;
  const visitor = getVisitor(req, res);
  if (!mongoose.isValidObjectId(id)) {
    return res.status(404).json({ message: 'Renginys nerastas' });
  }

  // Patikrinimas ir skaičiaus pakeitimas atliekami vienu veiksmu duomenų bazėje,
  // todėl net greitai spaudant tas pats balsas neprisideda ir neatsiima dukart
  await Event.updateOne(
    { _id: id, status: 'approved', voters: add ? { $ne: visitor } : visitor },
    { $inc: { rating: add ? 1 : -1 }, [add ? '$push' : '$pull']: { voters: visitor } },
  );
  const event = await Event.findOne({ _id: id, status: 'approved' });
  if (!event) {
    return res.status(404).json({ message: 'Renginys nerastas' });
  }
  res.json({ rating: event.rating, rated: add });
}

// POST /api/events/:id/rate - įvertinti, DELETE - atšaukti savo įvertinimą
router.post('/:id/rate', (req, res) => rate(req, res, true));
router.delete('/:id/rate', (req, res) => rate(req, res, false));

export default router;
