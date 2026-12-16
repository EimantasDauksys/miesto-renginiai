import app from './app.js';
import { connectDb } from './db.js';

const PORT = process.env.PORT || 3001;

// Pirma prisijungiam prie duomenų bazės, tik tada paleidžiam serverį
await connectDb();
console.log('Prisijungta prie MongoDB');

app.listen(PORT, () => {
  console.log(`Serveris veikia: http://localhost:${PORT}`);
});
