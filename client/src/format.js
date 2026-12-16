// Data lietuviškai, pvz. "2026-12-20 18:00"
export const formatDate = (date) =>
  new Date(date).toLocaleString('lt-LT', { dateStyle: 'short', timeStyle: 'short' });

// Renginio būsenos: [tekstas, Bootstrap spalva]
export const STATUS = {
  pending: ['Laukia patvirtinimo', 'warning'],
  approved: ['Patvirtintas', 'success'],
  blocked: ['Užblokuotas', 'danger'],
};
