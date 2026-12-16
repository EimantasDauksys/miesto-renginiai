import app from './app.js';
import { connectDb } from './db.js';

const PORT = process.env.PORT || 3001;

if (!process.env.JWT_SECRET) {
  console.error('Faile server/.env nenurodytas JWT_SECRET');
  process.exit(1);
}

// Pirma prisijungiam prie duomenų bazės, tik tada paleidžiam serverį
await connectDb();
console.log('Prisijungta prie MongoDB');

app.listen(PORT, () => {
  console.log(`Serveris veikia: http://localhost:${PORT}`);
});
