// Data lietuviškai, pvz. "2026-12-20 18:00"
export const formatDate = (date) =>
  new Date(date).toLocaleString('lt-LT', { dateStyle: 'short', timeStyle: 'short' });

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
