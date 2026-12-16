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
  { title: 'Kalėdų mugė', price: 0, category: 'Šventė', inDays: 5, time: 11, place: 'Rotušės aikštė', photo: 'muge.jpg',
    description: 'Karštas vynas, meduoliai ir vietinių meistrų dovanos po didžiąja miesto egle.\n\nVaikams veiks karuselė, o vakare eglės papėdėje skambės kalėdinės giesmės. Mugė dirba iki 21 valandos.' },
  { title: 'Žiemos vakaro simfonija', price: 25, priceFrom: true, category: 'Koncertas', inDays: 6, time: 19, place: 'Miesto filharmonija', photo: 'smuikai.jpg',
    description: 'Styginių orkestras groja žiemos klasiką. Vakaras visai šeimai.\n\nKoncertas trunka apie dvi valandas su viena pertrauka. Salės durys atidaromos likus pusvalandžiui iki pradžios.' },
  { title: 'Šešėlių spektaklis', price: 18, priceFrom: true, category: 'Teatras', inDays: 9, time: 18, place: 'Dramos teatras', photo: 'teatras.jpg',
    description: 'Istorija be žodžių: tik šviesa, muzika ir šokėjų siluetai ant raudono ekrano.\n\nSpektaklis trunka 70 minučių, be pertraukos. Rekomenduojama nuo 7 metų.' },
  { title: 'Miesto menininkų paroda', price: 5, category: 'Paroda', inDays: 11, time: 12, place: 'Meno galerija', photo: 'paroda.jpg',
    description: 'Tapyba ir grafika, sukurta mūsų mieste. Autoriai darbus pristatys patys.\n\nAtidarymo dieną vyks nemokama ekskursija po parodą, o po jos bus galima pasikalbėti su menininkais.' },
  { title: 'Džiazo vakaras', price: 15, category: 'Koncertas', inDays: 13, time: 20, place: 'Senamiesčio klubas', photo: 'dziazas.jpg',
    description: 'Gyvas saksofonas, jaukios šviesos ir improvizacijos iki vidurnakčio.\n\nVietų skaičius ribotas. Veikia baras, renginys skirtas lankytojams nuo 18 metų.' },
  { title: 'Bėgimas per miestą', price: 12.5, category: 'Sportas', inDays: 18, time: 10, place: 'Centrinis prospektas', photo: 'begimas.jpg',
    description: 'Dešimt kilometrų pagrindinėmis gatvėmis. Bėgti gali ir pradedantieji.\n\nNumeriai atsiimami nuo 8 valandos prie starto. Finiše visų laukia medalis ir karšta arbata.' },
];
const author = await User.findOne({ email: USER_EMAIL });
for (const { title, description, price, priceFrom, category, inDays, time, place, photo } of events) {
  if (await Event.exists({ title })) continue;
  const date = new Date();
  date.setDate(date.getDate() + inDays);
  date.setHours(time, 0, 0, 0);
  await Event.create({
    title,
    description,
    price,
    priceFrom,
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
