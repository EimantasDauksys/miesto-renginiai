// Vartotojų valdymo testai
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import app from '../src/app.js';
import User from '../src/models/User.js';

let server, url, admin, user;

before(async () => {
  process.env.JWT_SECRET = 'testas';
  await mongoose.connect('mongodb://127.0.0.1:27017/miesto_renginiai_test_vartotojai');
  await mongoose.connection.dropDatabase();
  admin = await User.create({ name: 'Admin', email: 'a@test.lt', passwordHash: 'x', role: 'admin' });
  user = await User.create({ name: 'Jonas', email: 'j@test.lt', passwordHash: 'x' });
  server = app.listen(0);
  url = `http://localhost:${server.address().port}/api/users`;
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  server.close();
});

const send = (method, who, path = '', body) => fetch(url + path, {
  method,
  headers: {
    'Content-Type': 'application/json',
    ...(who && { Authorization: `Bearer ${jwt.sign({ id: who._id }, 'testas')}` }),
  },
  body: body && JSON.stringify(body),
});

test('vartotojų sąrašą mato tik administratorius, slaptažodžių jame nėra', async () => {
  assert.equal((await send('GET', null)).status, 401);
  assert.equal((await send('GET', user)).status, 403);
  const users = await (await send('GET', admin)).json();
  assert.equal(users.length, 2);
  assert.ok(users.every((u) => !('passwordHash' in u)));
});

test('vartotojų blokavimas', async () => {
  const block = (who, target, blocked) => send('PATCH', who, `/${target}/blocked`, { blocked });
  assert.equal((await block(user, user.id, true)).status, 403);
  assert.equal((await block(admin, admin.id, true)).status, 403); // administratorius neblokuojamas
  assert.equal((await block(admin, user.id, 'taip')).status, 400);
  assert.equal((await block(admin, 'blogas-id', true)).status, 404);

  assert.equal((await block(admin, user.id, true)).status, 200);
  assert.equal((await send('GET', user)).status, 401); // žetonas iškart nebegalioja
  assert.equal((await block(admin, user.id, false)).status, 200);
  assert.equal((await send('GET', user)).status, 403); // vėl prisijungęs, bet ne administratorius
});
