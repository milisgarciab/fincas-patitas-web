const CLASE = 'w-[4.5rem] h-[4.5rem]'

export function IconoMapa() {
  return (
    <svg viewBox="0 0 96 96" className={CLASE} aria-hidden="true">
      {/* Mapa doblado */}
      <path
        d="M8 36 L32 28 L62 36 L88 28 V72 L62 80 L32 72 L8 80Z"
        fill="#a9e0ee"
        stroke="#4aa3b8"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M32 28 V72 M62 36 V80" stroke="#4aa3b8" strokeWidth="3" />
      <path d="M8 66 Q20 58 32 64 V72 L8 80Z" fill="#8fd18a" />
      <path d="M62 60 Q74 52 88 58 V72 L62 80Z" fill="#8fd18a" />
      {/* Pin */}
      <ellipse cx="48" cy="58" rx="12" ry="4" fill="#000" opacity=".12" />
      <path
        d="M48 6 C38 6 31 13 31 23 C31 36 48 56 48 56 C48 56 65 36 65 23 C65 13 58 6 48 6Z"
        fill="#e53935"
      />
      <circle cx="48" cy="23" r="7" fill="#fff" />
    </svg>
  )
}

export function IconoPotreros() {
  return (
    <svg viewBox="0 0 96 96" className={CLASE} aria-hidden="true">
      <ellipse cx="48" cy="76" rx="42" ry="13" fill="#6fbf4a" />
      <ellipse cx="48" cy="72" rx="34" ry="9" fill="#86d15f" />
      {/* Travesaños */}
      <rect x="10" y="38" width="76" height="8" rx="4" fill="#c8782c" />
      <rect x="10" y="54" width="76" height="8" rx="4" fill="#c8782c" />
      {/* Postes */}
      <rect x="16" y="26" width="13" height="46" rx="5" fill="#a85a1a" />
      <rect x="41.5" y="22" width="13" height="50" rx="5" fill="#a85a1a" />
      <rect x="67" y="26" width="13" height="46" rx="5" fill="#a85a1a" />
      {/* Pasto */}
      <path
        d="M12 74 L16 62 L20 74 M30 76 L34 66 L38 76 M58 76 L62 66 L66 76 M76 74 L80 62 L84 74"
        stroke="#4e9f3d"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Capa({ y, tapa, lado }: { y: number; tapa: string; lado: string }) {
  return (
    <g>
      <path
        d={`M12 ${y + 18} L48 ${y + 36} L84 ${y + 18} V${y + 25} L48 ${y + 43} L12 ${y + 25}Z`}
        fill={lado}
      />
      <path d={`M48 ${y} L84 ${y + 18} L48 ${y + 36} L12 ${y + 18}Z`} fill={tapa} />
    </g>
  )
}

export function IconoLotes() {
  return (
    <svg viewBox="0 0 96 96" className={CLASE} aria-hidden="true">
      <Capa y={42} tapa="#3f9a45" lado="#2a7a33" />
      <Capa y={26} tapa="#5cb85c" lado="#3f9a45" />
      <Capa y={10} tapa="#86d17a" lado="#4fae55" />
    </svg>
  )
}

export function IconoInsumos() {
  return (
    <svg viewBox="0 0 96 96" className={CLASE} aria-hidden="true">
      <path d="M12 32 L48 14 L84 32 L48 50Z" fill="#edc68a" />
      <path d="M12 32 L48 50 V86 L12 68Z" fill="#cf9650" />
      <path d="M84 32 L48 50 V86 L84 68Z" fill="#b87f3c" />
      <path d="M30 23 L66 41 V50 L30 32Z" fill="#fff" opacity=".35" />
      <rect x="22" y="58" width="14" height="10" rx="2" fill="#fff" opacity=".6" transform="skewY(24)" />
    </svg>
  )
}

export function IconoVencimientos() {
  const colores = ['#8fd18a', '#a9e0ee', '#ffd54f']
  return (
    <svg viewBox="0 0 96 96" className={CLASE} aria-hidden="true">
      <rect x="12" y="18" width="72" height="66" rx="12" fill="#fff" stroke="#4aa3b8" strokeWidth="3" />
      <path d="M12 40 V30 a12 12 0 0 1 12 -12 H72 a12 12 0 0 1 12 12 V40Z" fill="#ef6c6c" />
      <rect x="27" y="9" width="8" height="17" rx="4" fill="#8a5524" />
      <rect x="61" y="9" width="8" height="17" rx="4" fill="#8a5524" />
      {[48, 60, 72].map((y, f) =>
        [22, 38, 54, 70].map((x, c) => (
          <rect
            key={`${f}-${c}`}
            x={x}
            y={y}
            width="9"
            height="8"
            rx="2"
            fill={colores[(f + c) % 3]}
          />
        )),
      )}
    </svg>
  )
}

export function IconoUsuarios() {
  return (
    <svg viewBox="0 0 96 96" className={CLASE} aria-hidden="true">
      {/* Persona de atrás */}
      <circle cx="64" cy="34" r="12" fill="#f9d6a8" />
      <path d="M42 84 C42 66 52 58 64 58 C76 58 88 66 88 84Z" fill="#f2a23a" />
      {/* Persona de adelante */}
      <circle cx="35" cy="38" r="14" fill="#f4c28b" />
      <path d="M8 86 C8 66 20 56 35 56 C50 56 62 66 62 86Z" fill="#4e9f3d" />
      <path d="M26 36 Q35 26 44 36" stroke="#6b4423" strokeWidth="5" fill="none" strokeLinecap="round" />
    </svg>
  )
}

export function IconoCatalogos() {
  const etiqueta = 'M14 50 L50 14 H82 V46 L46 82Z'
  return (
    <svg viewBox="0 0 96 96" className={CLASE} aria-hidden="true">
      <g transform="translate(8 10)">
        <path d={etiqueta} fill="#6fbf4a" stroke="#3f9a45" strokeWidth="3" strokeLinejoin="round" />
      </g>
      <path d={etiqueta} fill="#f2a23a" stroke="#c47a10" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="68" cy="28" r="6.5" fill="#fff" stroke="#c47a10" strokeWidth="2" />
      <path d="M68 28 Q80 8 88 16" stroke="#8a5524" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  )
}

export function IconoAuditoria() {
  return (
    <svg viewBox="0 0 96 96" className={CLASE} aria-hidden="true">
      <rect x="16" y="14" width="64" height="72" rx="10" fill="#c8782c" />
      <rect x="24" y="24" width="48" height="54" rx="5" fill="#fff" />
      <rect x="34" y="7" width="28" height="15" rx="6" fill="#9aa7ad" />
      <rect x="31" y="34" width="34" height="4" rx="2" fill="#d6dde0" />
      <path
        d="M32 56 L43 67 L64 44"
        stroke="#4e9f3d"
        strokeWidth="7"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}