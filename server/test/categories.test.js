// Kategorijų testai. Kiekvienas testų failas turi savo testinę duomenų bazę, kad netrukdytų kitiems.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import app from '../src/app.js';
import Category from '../src/models/Category.js';
import Event from '../src/models/Event.js';
import User from '../src/models/User.js';

let server, url, admin, user;

before(async () => {
  process.env.JWT_SECRET = 'testas';
  await mongoose.connect('mongodb://127.0.0.1:27017/miesto_renginiai_test_kategorijos');
  await mongoose.connection.dropDatabase();
  await Category.init();
  admin = await User.create({ name: 'Admin', email: 'a@test.lt', passwordHash: 'x', role: 'admin' });
  user = await User.create({ name: 'Jonas', email: 'j@test.lt', passwordHash: 'x' });
  server = app.listen(0);
  url = `http://localhost:${server.address().port}/api/categories`;
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  server.close();
});

// Siunčia užklausą nurodyto vartotojo vardu (who = null - neprisijungęs)
const send = (method, who, path = '', body) => fetch(url + path, {
  method,
  headers: {
    'Content-Type': 'application/json',
    ...(who && { Authorization: `Bearer ${jwt.sign({ id: who._id }, 'testas')}` }),
  },
  body: body && JSON.stringify(body),
});

test('kategoriją prideda tik administratorius', async () => {
  const kinas = { name: 'Kinas' };
  assert.equal((await send('POST', null, '', kinas)).status, 401);
  assert.equal((await send('POST', user, '', kinas)).status, 403);
  assert.equal((await send('POST', admin, '', { name: '' })).status, 400);
  assert.equal((await send('POST', admin, '', kinas)).status, 201);
  assert.equal((await send('POST', admin, '', kinas)).status, 409); // tokia jau yra
  assert.equal((await send('POST', admin, '', { name: ' kinas ' })).status, 409); // ta pati, tik mažosiomis raidėmis
  assert.equal((await (await send('GET', null)).json()).length, 1); // sąrašą mato visi
});

test('naudojamos kategorijos ištrinti negalima', async () => {
  const { _id } = await Category.findOne({ name: 'Kinas' });
  await Event.create({ title: 'Filmas', category: _id, date: new Date(), place: 'Kaunas', photo: 'x.jpg', author: user._id });
  assert.equal((await send('DELETE', user, `/${_id}`)).status, 403);
  assert.equal((await send('DELETE', admin, `/${_id}`)).status, 409);

  await Event.deleteMany();
  assert.equal((await send('DELETE', admin, `/${_id}`)).status, 204);
  assert.equal((await send('DELETE', admin, `/${_id}`)).status, 404);
  assert.equal((await send('DELETE', admin, '/blogas-id')).status, 404);
});
