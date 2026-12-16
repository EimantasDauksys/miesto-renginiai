import express from 'express';
import authRouter from './routes/auth.js';
import categoriesRouter from './routes/categories.js';

const app = express();

// Leidžia skaityti JSON duomenis iš užklausos (req.body)
app.use(express.json());

// Patikrinimas, ar serveris veikia
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// API maršrutai
app.use('/api/auth', authRouter);
app.use('/api/categories', categoriesRouter);

// Jei toks API adresas neegzistuoja
app.use('/api', (req, res) => {
  res.status(404).json({ message: 'Maršrutas nerastas' });
});

// Bendras klaidų apdorojimas: visos serverio klaidos ateina čia
app.use((err, req, res, next) => {
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ message: 'Netinkama užklausa' });
  }
  console.error(err);
  res.status(500).json({ message: 'Serverio klaida' });
});

export default app;
