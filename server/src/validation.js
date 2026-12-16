import mongoose from 'mongoose';

// Duomenų tikrinimas prieš įrašant į duomenų bazę.
// Funkcijos grąžina klaidų objektą { laukas: 'klaidos tekstas' }. Tuščias objektas - klaidų nėra.

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Tikrina ir tipą: jei vietoj teksto atsiųstas objektas (pvz. {"$ne": null}), jis nepraeis
export const isText = (value, min, max) =>
  typeof value === 'string' && value.trim().length >= min && value.trim().length <= max;

export function validateRegister({ name, email, password }) {
  const errors = {};
  if (!isText(name, 2, 100)) errors.name = 'Vardas turi būti nuo 2 iki 100 simbolių';
  if (!isText(email, 5, 255) || !EMAIL_REGEX.test(email.trim())) errors.email = 'Neteisingas el. pašto adresas';
  // bcrypt naudoja tik pirmus 72 baitus, todėl ilgesnio slaptažodžio nepriimam
  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72) {
    errors.password = 'Slaptažodis turi būti nuo 8 iki 72 simbolių';
  }
  return errors;
}

export function validateEvent({ title, description, price, priceFrom, category, date, place }) {
  const errors = {};
  if (!isText(title, 3, 150)) errors.title = 'Pavadinimas turi būti nuo 3 iki 150 simbolių';
  if (description !== undefined && !isText(description, 0, 2000)) errors.description = 'Aprašymas gali būti iki 2000 simbolių';
  // Kaina neprivaloma. Daugiausia du skaičiai po kablelio, pvz. 12.50
  if (price && !(isText(price, 1, 8) && /^\d{1,5}(\.\d{1,2})?$/.test(price.trim()))) errors.price = 'Kaina turi būti nuo 0 iki 99999,99 €';
  if (![undefined, 'true', 'false'].includes(priceFrom)) errors.priceFrom = 'Pasirinkite bilietų tipą';
  if (priceFrom === 'true' && !price) errors.price = 'Įrašykite pigiausio bilieto kainą';
  if (!mongoose.isValidObjectId(category)) errors.category = 'Pasirinkite kategoriją';
  if (!isText(date, 1, 50) || Number.isNaN(Date.parse(date))) errors.date = 'Nurodykite datą ir laiką';
  if (!isText(place, 2, 150)) errors.place = 'Vieta turi būti nuo 2 iki 150 simbolių';
  return errors;
}
