// Sukuria pradinius duomenis: administratorių, vartotoją ir kategorijas.
// Paleidimas: npm run db:setup. Galima leisti kelis kartus - esami duomenys netrinami.
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDb } from '../src/db.js';
import Category from '../src/models/Category.js';
import User from '../src/models/User.js';

const { ADMIN_EMAIL, ADMIN_PASSWORD, USER_EMAIL, USER_PASSWORD } = process.env;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD || !USER_EMAIL || !USER_PASSWORD) {
  console.error('Faile server/.env užpildykite ADMIN_ ir USER_ reikšmes');
  process.exit(1);
}

await connectDb();

const accounts = [
  { name: 'Administratorius', email: ADMIN_EMAIL, password: ADMIN_PASSWORD, role: 'admin' },
  { name: 'Jonas Jonaitis', email: USER_EMAIL, password: USER_PASSWORD, role: 'user' },
];
for (const { password, email, ...rest } of accounts) {
  const passwordHash = await bcrypt.hash(password, 10);
  // upsert: jei tokio įrašo nėra - sukuria, jei yra - palieka kaip buvo
  await User.updateOne({ email }, { $setOnInsert: { ...rest, passwordHash } }, { upsert: true });
}

for (const name of ['Koncertas', 'Sportas', 'Teatras', 'Paroda', 'Šventė']) {
  await Category.updateOne({ name }, { name }, { upsert: true });
}

console.log('Pradiniai duomenys sukurti');
await mongoose.disconnect();
