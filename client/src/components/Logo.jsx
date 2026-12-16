const GOLD = 'var(--bs-primary)'; // auksinė iš theme.css, skiriasi dieną ir naktį

// Logotipas: raidė O yra laikrodis, rodantis 19:00 - "vakarop" reiškia "artėjant vakarui"
export default function Logo() {
  return (
    <span className="d-inline-flex align-items-baseline fw-semibold fs-4" role="img" aria-label="VakarOP.lt">
      <span>Vakar</span>
      <svg width="22" height="18" viewBox="0 0 25 21" aria-hidden="true">
        <circle cx="12.5" cy="10.5" r="8.8" fill="none" stroke={GOLD} strokeWidth="3.2" />
        <path d="M12.5 5.8v4.7l-2.3 3.7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span style={{ color: GOLD }}>P</span>
      <small className="fs-6 fw-normal opacity-75">.lt</small>
    </span>
  );
}
