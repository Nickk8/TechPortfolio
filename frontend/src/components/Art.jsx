// Elementos gráficos autorais (formas geométricas + orgânicas) usados em toda a plataforma.

/** Composição principal: "retrato" abstrato feito de formas básicas nas cores da marca. */
export function Mosaic({ className = '', animate = true }) {
  return (
    <svg className={`art-mosaic ${className}`} viewBox="0 0 600 640" fill="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="mo-aur" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2455FF" /><stop offset="1" stopColor="#873CFF" />
        </linearGradient>
        <radialGradient id="mo-glow" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#873CFF" stopOpacity=".55" /><stop offset="1" stopColor="#873CFF" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="320" cy="300" r="290" fill="url(#mo-glow)" />
      {/* contornos orgânicos */}
      <g stroke="rgba(255,255,255,.22)" strokeWidth="1.4" fill="none">
        <path d="M120 600C60 470 70 330 140 230S300 80 420 130" />
        <path d="M150 600C100 480 110 350 170 270S300 130 400 170" />
        <path d="M180 610C140 500 150 380 200 310" />
      </g>
      {/* formas principais */}
      <path d="M170 150 C170 80 330 60 360 130 C380 180 330 230 250 230 C200 230 170 200 170 150Z" fill="#FF572D" className={animate ? 'mo-float mo-f1' : ''} />
      <circle cx="270" cy="150" r="30" fill="#fff" className={animate ? 'mo-float mo-f1' : ''} />
      <circle cx="270" cy="150" r="13" fill="#2455FF" className={animate ? 'mo-float mo-f1' : ''} />
      <path d="M330 250 C330 215 400 205 430 230 C455 252 440 300 395 315 C370 322 330 300 330 250Z" fill="url(#mo-aur)" className={animate ? 'mo-float mo-f2' : ''} />
      <path d="M372 252 C390 245 410 252 412 268 C400 276 378 276 372 252Z" fill="#fff" className={animate ? 'mo-float mo-f2' : ''} />
      <circle cx="392" cy="262" r="8" fill="#08090D" className={animate ? 'mo-float mo-f2' : ''} />
      <path d="M210 330 C260 305 330 340 390 360 C350 410 280 420 230 395 C205 380 195 350 210 330Z" fill="#2455FF" className={animate ? 'mo-float mo-f3' : ''} />
      <path d="M260 430 C300 395 380 395 420 430 C390 470 300 480 260 430Z" fill="#FFC928" className={animate ? 'mo-float mo-f4' : ''} />
      <path d="M284 438 C310 424 360 424 392 438" stroke="#08090D" strokeWidth="5" strokeLinecap="round" />
      {/* detalhes */}
      <circle cx="498" cy="104" r="22" stroke="rgba(255,255,255,.7)" strokeWidth="2" />
      <path d="M470 520 q22 -26 44 0 t44 0" stroke="#EC4BBE" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M62 80h34M79 63v34" stroke="#FFC928" strokeWidth="3" strokeLinecap="round" />
      <path d="M520 360 A70 70 0 0 1 590 430 L520 430Z" fill="#EC4BBE" opacity=".95" />
      <circle cx="120" cy="470" r="9" fill="#27D3F5" />
    </svg>
  );
}

/** Orbes de gradiente desfocado (profundidade/atmosfera). Posicionados pelo pai. */
export function Orbs({ variant = 'aurora', className = '' }) {
  const sets = {
    aurora: ['#2455FF', '#873CFF', '#EC4BBE'],
    sunset: ['#EC4BBE', '#FF572D', '#FFC928'],
    cool: ['#27D3F5', '#2455FF', '#873CFF'],
  };
  const [a, b, c] = sets[variant] || sets.aurora;
  return (
    <div className={`orbs ${className}`} aria-hidden="true">
      <i style={{ '--c': a }} />
      <i style={{ '--c': b }} />
      <i style={{ '--c': c }} />
    </div>
  );
}

/** Ilustração para estados vazios. */
export function EmptyArt({ size = 140 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" fill="none" aria-hidden="true" focusable="false">
      <circle cx="80" cy="80" r="62" stroke="rgba(255,255,255,.14)" strokeDasharray="3 7" strokeWidth="1.5" />
      <rect x="38" y="52" width="68" height="52" rx="10" fill="#171A25" stroke="rgba(255,255,255,.18)" />
      <rect x="48" y="62" width="30" height="5" rx="2.5" fill="#FFC928" />
      <rect x="48" y="73" width="46" height="4" rx="2" fill="rgba(255,255,255,.25)" />
      <rect x="48" y="82" width="36" height="4" rx="2" fill="rgba(255,255,255,.18)" />
      <circle cx="112" cy="50" r="16" fill="#FF572D" />
      <path d="M96 118a22 22 0 0 1 22-22v22z" fill="#2455FF" />
      <circle cx="40" cy="116" r="7" fill="#EC4BBE" />
      <path d="M118 78l4 8 8 1-6 6 2 8-8-4-7 4 1-8-6-6 8-1z" fill="#27D3F5" opacity=".9" />
    </svg>
  );
}

/** Cartão de estado vazio padronizado. */
export function EmptyState({ title, text, action, className = '' }) {
  return (
    <div className={`empty-state ${className}`}>
      <EmptyArt />
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {action}
    </div>
  );
}
