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
