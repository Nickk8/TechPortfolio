// Marca TechPortfolio: três formas geométricas (círculo, quarto de círculo e gota) em cores de acento.
export function LogoMark({ size = 36, bg = true }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      {bg && <rect width="64" height="64" rx="18" fill="#12141D" stroke="rgba(255,255,255,0.12)" />}
      <circle cx="23" cy="25" r="11" fill="#FF572D" />
      <path d="M32 50a18 18 0 0 1 18-18v18z" fill="#FFC928" />
      <path d="M16 50v-3a15 15 0 0 1 15-15h0z" fill="#2455FF" />
      <circle cx="46" cy="18" r="4" fill="none" stroke="#EC4BBE" strokeWidth="2.5" />
    </svg>
  );
}

export default function Logo({ size = 36, showText = true, className = '' }) {
  return (
    <span className={`logo ${className}`}>
      <LogoMark size={size} />
      {showText && (
        <span className="logo-word">
          Tech<span>Portfolio</span>
        </span>
      )}
    </span>
  );
}
