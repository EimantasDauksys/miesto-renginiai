import express from 'express';
import multer from 'multer';
import { MAX_SIZE_MB, UPLOAD_DIR } from './middleware/upload.js';
import authRouter from './routes/auth.js';
import categoriesRouter from './routes/categories.js';
import eventsRouter from './routes/events.js';
import usersRouter from './routes/users.js';

const app = express();

// Leidžia skaityti JSON duomenis iš užklausos (req.body)
app.use(express.json());

// Įkeltos nuotraukos. "nosniff" - naršyklė failą traktuos tik kaip nuotrauką, ne kaip programą.
app.use('/uploads', express.static(UPLOAD_DIR, {
  setHeaders: (res) => res.set('X-Content-Type-Options', 'nosniff'),
}));

// Patikrinimas, ar serveris veikia
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// API maršrutai
app.use('/api/auth', authRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/events', eventsRouter);
app.use('/api/users', usersRouter);

// Jei toks API adresas neegzistuoja
app.use('/api', (req, res) => {
  res.status(404).json({ message: 'Maršrutas nerastas' });
});

// Bendras klaidų apdorojimas: visos serverio klaidos ateina čia
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    const message = err.code === 'LIMIT_FILE_SIZE'
      ? `Nuotrauka per didelė (daugiausia ${MAX_SIZE_MB} MB)`
      : 'Nepavyko įkelti nuotraukos';
    return res.status(400).json({ message, errors: { photo: message } });
  }
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ message: 'Netinkama užklausa' });
  }
  console.error(err);
  res.status(500).json({ message: 'Serverio klaida' });
});

export default app;
