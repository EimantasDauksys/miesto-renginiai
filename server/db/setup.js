// Sukuria pradinius duomenis: administratorių, vartotoją, kategorijas ir pavyzdinius renginius.
// Paleidimas: npm run db:setup. Galima leisti kelis kartus - esami duomenys netrinami.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDb } from '../src/db.js';
import { savePhoto } from '../src/middleware/upload.js';
import Category from '../src/models/Category.js';
import Event from '../src/models/Event.js';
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

// Pavyzdiniai renginiai. Data skaičiuojama nuo šiandien, kad paleidus bet kada jie būtų būsimi.
const events = [
  { title: 'Kalėdų mugė', description: 'Karštas vynas, meduoliai ir vietinių meistrų dovanos po didžiąja miesto egle.', category: 'Šventė', inDays: 5, time: 11, place: 'Rotušės aikštė', photo: 'muge.jpg' },
  { title: 'Žiemos vakaro simfonija', description: 'Styginių orkestras groja žiemos klasiką. Vakaras visai šeimai.', category: 'Koncertas', inDays: 6, time: 19, place: 'Miesto filharmonija', photo: 'smuikai.jpg' },
  { title: 'Šešėlių spektaklis', description: 'Istorija be žodžių: tik šviesa, muzika ir šokėjų siluetai ant raudono ekrano.', category: 'Teatras', inDays: 9, time: 18, place: 'Dramos teatras', photo: 'teatras.jpg' },
  { title: 'Miesto menininkų paroda', description: 'Tapyba ir grafika, sukurta mūsų mieste. Autoriai darbus pristatys patys.', category: 'Paroda', inDays: 11, time: 12, place: 'Meno galerija', photo: 'paroda.jpg' },
  { title: 'Džiazo vakaras', description: 'Gyvas saksofonas, jaukios šviesos ir improvizacijos iki vidurnakčio.', category: 'Koncertas', inDays: 13, time: 20, place: 'Senamiesčio klubas', photo: 'dziazas.jpg' },
  { title: 'Bėgimas per miestą', description: 'Dešimt kilometrų pagrindinėmis gatvėmis. Bėgti gali ir pradedantieji.', category: 'Sportas', inDays: 18, time: 10, place: 'Centrinis prospektas', photo: 'begimas.jpg' },
];
const author = await User.findOne({ email: USER_EMAIL });
for (const { title, description, category, inDays, time, place, photo } of events) {
  if (await Event.exists({ title })) continue;
  const date = new Date();
  date.setDate(date.getDate() + inDays);
  date.setHours(time, 0, 0, 0);
  await Event.create({
    title,
    description,
    place,
    date,
    category: await Category.findOne({ name: category }),
    photo: await savePhoto({ mimetype: 'image/jpeg', buffer: await readFile(path.join(import.meta.dirname, 'photos', photo)) }),
    author,
    status: 'approved',
  });
}

console.log('Pradiniai duomenys sukurti');
await mongoose.disconnect();
