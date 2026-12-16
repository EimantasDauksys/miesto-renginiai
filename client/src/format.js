// Data lietuviškai, pvz. "2026-12-20 18:00"
export const formatDate = (date) =>
  new Date(date).toLocaleString('lt-LT', { dateStyle: 'short', timeStyle: 'short' });

// Pilna data, pvz. "2026 m. gruodžio 20 d., sekmadienis"
export const formatLongDate = (date) => new Date(date).toLocaleDateString('lt-LT', { dateStyle: 'full' });

// Kaina, pvz. "12,50 €", o kai bilietų variantų keli - "Nuo 12,50 €". Tuščia reikšmė - autorius kainos nenurodė.
export function formatPrice({ price, priceFrom }) {
  if (price == null || price === '') return 'Nenurodyta';
  if (Number(price) === 0 && !priceFrom) return 'Nemokamai';
  const euros = Number(price).toLocaleString('lt-LT', { style: 'currency', currency: 'EUR' });
  return priceFrom ? `Nuo ${euros}` : euros;
}

// Renginio būsenos: [tekstas, Bootstrap spalva]
export const STATUS = {
  pending: ['Laukia patvirtinimo', 'warning'],
  approved: ['Patvirtintas', 'success'],
  blocked: ['Užblokuotas', 'danger'],
};

// Atskiros datos dalys kortelėms: { day: "20", month: "gruodis", weekday: "sekmadienis", time: "20:00" }
export function dateParts(date) {
  const d = new Date(date);
  const part = (options) => d.toLocaleString('lt-LT', options);
  return {
    day: d.getDate(),
    month: part({ month: 'long' }),
    weekday: part({ weekday: 'long' }),
    time: part({ hour: '2-digit', minute: '2-digit' }),
  };
}
