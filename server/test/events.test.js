// Renginių testai
import assert from 'node:assert/strict';
import { readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { after, before, test } from 'node:test';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import app from '../src/app.js';
import { UPLOAD_DIR } from '../src/middleware/upload.js';
import Category from '../src/models/Category.js';
import Event from '../src/models/Event.js';
import User from '../src/models/User.js';

let server, base, url, admin, user, category;

before(async () => {
  process.env.JWT_SECRET = 'testas';
  await mongoose.connect('mongodb://127.0.0.1:27017/miesto_renginiai_test_renginiai');
  await mongoose.connection.dropDatabase();
  admin = await User.create({ name: 'Admin', email: 'a@test.lt', passwordHash: 'x', role: 'admin' });
  user = await User.create({ name: 'Jonas', email: 'j@test.lt', passwordHash: 'x' });
  category = await Category.create({ name: 'Koncertas' });
  server = app.listen(0);
  base = `http://localhost:${server.address().port}`;
  url = `${base}/api/events`;
});

// Ištrina visus testinius renginius kartu su jų nuotraukomis
async function clearEvents() {
  for (const { photo } of await Event.find()) await rm(path.join(UPLOAD_DIR, photo), { force: true });
  await Event.deleteMany();
}

after(async () => {
  await clearEvents();
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  server.close();
});

// Užpildyta renginio forma. "changes" pakeičia pasirinktus laukus.
const form = (changes = {}, photo = new Blob(['nuotrauka'], { type: 'image/png' })) => {
  const data = new FormData();
  const fields = { title: 'Žiemos koncertas', category: category.id, date: '2099-01-01T18:00:00Z', place: 'Rotušė', ...changes };
  for (const [key, value] of Object.entries(fields)) data.append(key, value);
  if (photo) data.append('photo', photo, 'foto.png');
  return data;
};
const send = (method, who, path = '', body) => fetch(url + path, {
  method,
  headers: who ? { Authorization: `Bearer ${jwt.sign({ id: who._id }, 'testas')}` } : {},
  body,
});

test('blogai užpildytas renginys neįrašomas', async () => {
  assert.equal((await send('POST', null, '', form())).status, 401);

  const blank = await send('POST', user, '', form({ title: '', category: 'x', date: 'x', place: '' }, null));
  assert.equal(blank.status, 400);
  assert.deepEqual(Object.keys((await blank.json()).errors).sort(), ['category', 'date', 'photo', 'place', 'title']);

  assert.equal((await send('POST', user, '', form({ description: 'a'.repeat(2001) }))).status, 400); // per ilgas aprašymas
  for (const price of ['-5', 'abc', '1.234', '1e3']) {
    assert.equal((await send('POST', user, '', form({ price }))).status, 400);
  }
  assert.equal((await send('POST', user, '', form({ priceFrom: 'true' }))).status, 400); // keli variantai, bet nėra pigiausio kainos
  assert.equal((await send('POST', user, '', form({ date: '2020-01-01' }))).status, 400); // praėjęs laikas
  assert.equal((await send('POST', user, '', form({ category: user.id }))).status, 400); // nėra kategorijos
  assert.equal((await send('POST', user, '', form({}, new Blob(['<script>'], { type: 'text/html' })))).status, 400); // ne nuotrauka
  assert.equal((await send('POST', user, '', form({}, new Blob([Buffer.alloc(6 * 1024 * 1024)], { type: 'image/png' })))).status, 400); // per didelė
  assert.equal(await Event.countDocuments(), 0);
});

test('vartotojo renginys laukia patvirtinimo, administratoriaus - rodomas iš karto', async () => {
  const res = await send('POST', user, '', form({ status: 'approved', author: admin.id }));
  assert.equal(res.status, 201);
  const event = await res.json();
  assert.equal(event.status, 'pending'); // pats sau patvirtinti negali
  assert.equal(event.author, user.id); // svetimu vardu paskelbti negali

  const photo = await fetch(`${base}/uploads/${event.photo}`);
  assert.equal(await photo.text(), 'nuotrauka');
  assert.equal(await readFile(path.join(UPLOAD_DIR, event.photo), 'utf8'), 'nuotrauka');

  assert.equal((await (await send('POST', admin, '', form())).json()).status, 'approved');
});

test('renginį keičia tik autorius arba administratorius', async () => {
  const kitas = await User.create({ name: 'Petras', email: 'p@test.lt', passwordHash: 'x' });
  const event = await (await send('POST', user, '', form())).json();
  const eventPath = `/${event._id}`;
  const status = async () => (await Event.findById(event._id)).status;

  assert.equal((await send('PUT', null, eventPath, form())).status, 401);
  assert.equal((await send('PUT', kitas, eventPath, form())).status, 403);
  assert.equal((await send('PUT', user, '/blogas-id', form())).status, 404);
  assert.equal((await send('PUT', user, eventPath, form({ title: '' }))).status, 400);
  assert.equal((await send('PUT', user, eventPath, form({}, new Blob(['x'], { type: 'text/html' })))).status, 400);

  // Administratoriaus pakeitimas būsenos nekeičia, vartotojo - grąžina tvirtinimui
  await Event.updateOne({ _id: event._id }, { status: 'approved' });
  assert.equal((await send('PUT', admin, eventPath, form({ title: 'Admino tekstas' }, null))).status, 200);
  assert.equal(await status(), 'approved');
  const changed = await (await send('PUT', user, eventPath, form({ title: 'Naujas tekstas', description: 'Apie renginį', price: '12.50', priceFrom: 'true' }))).json();
  assert.equal(changed.title, 'Naujas tekstas');
  assert.equal(changed.description, 'Apie renginį');
  assert.equal(changed.price, 12.5);
  assert.equal(changed.priceFrom, true);
  assert.equal((await (await send('PUT', user, eventPath, form({ title: 'Naujas tekstas', price: '' }, null))).json()).price, null); // kaina neprivaloma
  assert.equal(await status(), 'pending');

  // Sena nuotrauka ištrinta, nauja yra
  assert.notEqual(changed.photo, event.photo);
  assert.equal((await fetch(`${base}/uploads/${event.photo}`)).status, 404);
  assert.equal((await fetch(`${base}/uploads/${changed.photo}`)).status, 200);

  // Jau praėjusio renginio pavadinimą pataisyti galima, o perkelti į kitą praėjusį laiką - ne
  await Event.updateOne({ _id: event._id }, { date: '2020-01-01T10:00:00Z' });
  assert.equal((await send('PUT', user, eventPath, form({ date: '2020-01-01T10:00:00Z' }, null))).status, 200);
  assert.equal((await send('PUT', user, eventPath, form({ date: '2021-01-01T10:00:00Z' }, null))).status, 400);
});

test('renginį trina tik autorius arba administratorius', async () => {
  const kitas = await User.findOne({ email: 'p@test.lt' });
  const create = async () => (await send('POST', user, '', form())).json();
  const first = await create();
  const second = await create();

  assert.equal((await send('DELETE', null, `/${first._id}`)).status, 401);
  assert.equal((await send('DELETE', kitas, `/${first._id}`)).status, 403);
  assert.equal((await send('DELETE', user, `/${first._id}`)).status, 204);
  assert.equal((await send('DELETE', user, `/${first._id}`)).status, 404); // jau ištrintas
  assert.equal((await fetch(`${base}/uploads/${first.photo}`)).status, 404); // nuotrauka irgi ištrinta
  assert.equal((await send('DELETE', admin, `/${second._id}`)).status, 204);
});

test('viešoje paieškoje rodomi tik patvirtinti būsimi renginiai', async () => {
  await clearEvents();
  const sportas = await Category.create({ name: 'Sportas' });
  const common = { place: 'Kaunas', photo: 'x.jpg', author: user._id, status: 'approved' };
  await Event.create([
    { ...common, title: 'Vėlesnis', category: category._id, date: '2099-03-01' },
    { ...common, title: 'Ankstesnis', category: sportas._id, date: '2099-01-01' },
    { ...common, title: 'Praėjęs', category: category._id, date: '2020-01-01' },
    { ...common, title: 'Laukia', category: category._id, date: '2099-01-01', status: 'pending' },
    { ...common, title: 'Blokuotas', category: category._id, date: '2099-01-01', status: 'blocked' },
  ]);
  const search = async (query) => (await (await send('GET', null, query)).json()).map((event) => event.title);

  assert.deepEqual(await search(''), ['Ankstesnis', 'Vėlesnis']);
  assert.deepEqual(await search(`?category=${sportas.id}`), ['Ankstesnis']);
  assert.deepEqual(await search('?from=2099-02-01'), ['Vėlesnis']);
  assert.deepEqual(await search('?to=2099-02-01'), ['Ankstesnis']);
  assert.deepEqual(await search(`?category=${sportas.id}&from=2099-02-01`), []);

  const [event] = await (await send('GET', null)).json();
  assert.equal(event.category.name, 'Sportas');
  assert.equal(event.author, undefined);

  assert.equal((await send('GET', null, '?category=x')).status, 400);
  assert.equal((await send('GET', null, `?category=${sportas.id}&category=${category.id}`)).status, 400);
  assert.equal((await send('GET', null, '?from=rytoj')).status, 400);
});

test('vieno renginio puslapis rodo tik patvirtintą renginį', async () => {
  const approved = await Event.findOne({ title: 'Vėlesnis' });
  const event = await (await send('GET', null, `/${approved.id}`)).json();
  assert.equal(event.title, 'Vėlesnis');
  assert.equal(event.rated, false);
  assert.ok(event.category.name);
  assert.equal('author' in event || 'voters' in event, false);

  for (const title of ['Laukia', 'Blokuotas']) {
    const hidden = await Event.findOne({ title });
    assert.equal((await send('GET', null, `/${hidden.id}`)).status, 404);
  }
  assert.equal((await send('GET', null, '/blogas-id')).status, 404);
});

test('žvaigždutė prideda po vieną prie reitingo', async () => {
  const approved = await Event.findOne({ title: 'Vėlesnis' });
  const pending = await Event.findOne({ title: 'Laukia' });

  // 10 žmonių paspaudžia vienu metu
  await Promise.all(Array.from({ length: 10 }, () => send('POST', null, `/${approved.id}/rate`)));
  assert.equal((await Event.findById(approved.id)).rating, 10);
  assert.deepEqual(await (await send('POST', null, `/${approved.id}/rate`)).json(), { rating: 11, rated: true });

  // Ta pati naršyklė (tas pats slapukas) antrą kartą įvertinti negali
  const page = await fetch(url); // slapuką gauna atidarius puslapį
  const headers = { Cookie: page.headers.get('set-cookie').split(';')[0] };
  const press = (method) => Promise.all([1, 2, 3].map(() => fetch(`${url}/${approved.id}/rate`, { method, headers })));
  await press('POST');
  assert.equal((await Event.findById(approved.id)).rating, 12);

  // Sąraše pažymima, kas jau įvertinta, o pats balsavusiųjų sąrašas nerodomas
  const find = async (options) => (await (await fetch(url, options)).json()).find(({ _id }) => _id === approved.id);
  assert.equal((await find({ headers })).rated, true);
  assert.equal((await find()).rated, false);
  assert.equal('voters' in (await find()), false);

  // Savo įvertinimą galima atšaukti, bet tik vieną kartą, svetimi balsai lieka
  await press('DELETE');
  assert.equal((await Event.findById(approved.id)).rating, 11);
  assert.equal((await find({ headers })).rated, false);
  await fetch(`${url}/${approved.id}/rate`, { method: 'DELETE' });
  assert.equal((await Event.findById(approved.id)).rating, 11);

  assert.equal((await send('POST', null, `/${pending.id}/rate`)).status, 404);
  assert.equal((await send('POST', null, '/blogas-id/rate')).status, 404);
});

test('valdymo sąraše vartotojas mato tik savo renginius', async () => {
  const kitas = await User.findOne({ email: 'p@test.lt' });
  const count = async (who) => (await (await send('GET', who, '/manage')).json()).length;
  assert.equal((await send('GET', null, '/manage')).status, 401);
  assert.equal(await count(user), 5); // ir laukiantys, ir blokuoti
  assert.equal(await count(kitas), 0);
  assert.equal(await count(admin), 5);
});

test('renginį tvirtina ir blokuoja tik administratorius', async () => {
  const event = await Event.findOne({ title: 'Laukia' });
  const setStatus = (who, status) => fetch(`${url}/${event.id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${jwt.sign({ id: who._id }, 'testas')}` },
    body: JSON.stringify({ status }),
  });
  const isPublic = async () => (await (await send('GET', null)).json()).some(({ _id }) => _id === event.id);

  assert.equal((await setStatus(user, 'approved')).status, 403); // net autorius pats sau netvirtina
  assert.equal((await setStatus(admin, 'bet kas')).status, 400);
  assert.equal(await isPublic(), false);
  assert.equal((await setStatus(admin, 'approved')).status, 200);
  assert.equal(await isPublic(), true);
  assert.equal((await setStatus(admin, 'blocked')).status, 200);
  assert.equal(await isPublic(), false);
});
