import { useState } from 'react';

const root = document.documentElement;

// Dienos / nakties mygtukas. Pasirinkimas įsimenamas naršyklėje (nuskaitomas index.html faile).
export default function ThemeToggle() {
  const [theme, setTheme] = useState(root.dataset.bsTheme);

  function toggle() {
    const next = theme === 'dark' ? 'light' : 'dark';
    root.dataset.bsTheme = next;
    localStorage.setItem('theme', next);
    setTheme(next);
  }

  return (
    <button type="button" className="btn btn-outline-secondary btn-sm" onClick={toggle}>
      {theme === 'dark' ? '☀︎ Diena' : '☾ Naktis'}
    </button>
  );
}
