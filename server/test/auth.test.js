// Registracijos ir prisijungimo testai. Paleidimas: npm test (naudoja atskirą testinę duomenų bazę).
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import mongoose from 'mongoose';
import app from '../src/app.js';
import User from '../src/models/User.js';

let server, url;

before(async () => {
  process.env.JWT_SECRET = 'testas';
  await mongoose.connect('mongodb://127.0.0.1:27017/miesto_renginiai_test');
  await mongoose.connection.dropDatabase();
  await User.init(); // palaukiam, kol susikurs el. pašto unikalumo indeksas
  server = app.listen(0);
  url = `http://localhost:${server.address().port}/api/auth`;
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  server.close();
});

const post = (path, body) => fetch(url + path, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});
const ona = { name: 'Ona', email: 'ona@test.lt', password: 'slaptas123' };

test('blogi duomenys neįrašomi', async () => {
  const res = await post('/register', { name: '', email: 'blogas', password: '123' });
  assert.equal(res.status, 400);
  assert.deepEqual(Object.keys((await res.json()).errors), ['name', 'email', 'password']);
});

test('registracija užšifruoja slaptažodį ir neleidžia tapti administratoriumi', async () => {
  assert.equal((await post('/register', { ...ona, role: 'admin' })).status, 201);
  const user = await User.findOne({ email: ona.email });
  assert.notEqual(user.passwordHash, ona.password);
  assert.equal(user.role, 'user');
  assert.equal((await post('/register', ona)).status, 409); // tas pats paštas antrą kartą
});

test('prisijungimas', async () => {
  assert.equal((await post('/login', { ...ona, password: 'neteisingas' })).status, 401);
  assert.equal((await post('/login', { email: { $ne: null }, password: 'x' })).status, 400); // NoSQL injection
  const { token } = await (await post('/login', ona)).json();
  const me = () => fetch(`${url}/me`, { headers: { Authorization: `Bearer ${token}` } });

  assert.equal((await fetch(`${url}/me`)).status, 401); // be žetono neįleidžia
  assert.equal((await (await me()).json()).name, 'Ona');

  await User.updateOne({ email: ona.email }, { blocked: true });
  assert.equal((await me()).status, 401); // užblokuotas iškart nebeįeina
  assert.equal((await post('/login', ona)).status, 403);
});
