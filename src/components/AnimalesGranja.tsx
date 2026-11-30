import type { SVGProps } from 'react'

type Props = SVGProps<SVGSVGElement>

const CSS = `
@keyframes ag-bob { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-5px) } }
@keyframes ag-ojo { 0%,92%,100% { transform: scaleY(1) } 96% { transform: scaleY(.1) } }
.ag-bob { animation: ag-bob 2.8s ease-in-out infinite; }
.ag-ojo { transform-box: fill-box; transform-origin: center; animation: ag-ojo 5s infinite; }
@media (prefers-reduced-motion: reduce) { .ag-bob, .ag-ojo { animation: none } }
`

const TRAZO = '#e3e8ea'

function Ojo({ x, y, r = 9.5 }: { x: number; y: number; r?: number }) {
  return (
    <g className="ag-ojo">
      <circle cx={x} cy={y} r={r} fill="#231815" />
      <circle cx={x + r * 0.3} cy={y - r * 0.35} r={r * 0.36} fill="#fff" />
      <circle cx={x - r * 0.35} cy={y + r * 0.4} r={r * 0.18} fill="#fff" />
    </g>
  )
}

function Rubor({ x, y, color = '#ff9bb0' }: { x: number; y: number; color?: string }) {
  return <ellipse cx={x} cy={y} rx="11" ry="7" fill={color} opacity=".55" />
}

function Pezuna({
  x,
  y,
  color,
  punta,
  borde,
}: {
  x: number
  y: number
  color: string
  punta: string
  borde?: string
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width="34"
        height="34"
        rx="15"
        fill={color}
        stroke={borde}
        strokeWidth={borde ? 2 : 0}
      />
      <rect x={x + 4} y={y + 22} width="26" height="12" rx="6" fill={punta} />
    </g>
  )
}

function CabezaVaca() {
  return (
    <g>
      {/* Orejas */}
      <ellipse cx="34" cy="64" rx="28" ry="15" fill="#34343a" transform="rotate(-22 34 64)" />
      <ellipse cx="38" cy="65" rx="17" ry="8" fill="#f7a9bd" transform="rotate(-22 38 65)" />
      <ellipse
        cx="166"
        cy="64"
        rx="28"
        ry="15"
        fill="#fff"
        stroke={TRAZO}
        strokeWidth="2"
        transform="rotate(22 166 64)"
      />
      <ellipse cx="162" cy="65" rx="17" ry="8" fill="#f7a9bd" transform="rotate(22 162 65)" />
      {/* Cuernos */}
      <path d="M62 34 Q50 8 74 6 Q68 20 78 34Z" fill="#f6e3b4" stroke="#e2c98a" strokeWidth="2" />
      <path d="M138 34 Q150 8 126 6 Q132 20 122 34Z" fill="#f6e3b4" stroke="#e2c98a" strokeWidth="2" />
      {/* Cabeza */}
      <ellipse cx="100" cy="82" rx="64" ry="56" fill="#fff" stroke={TRAZO} strokeWidth="2" />
      {/* Mancha y mechón */}
      <path d="M44 62 Q40 30 76 34 Q86 50 70 68 Q54 76 44 62Z" fill="#34343a" />
      <path d="M90 30 Q100 12 110 30 Q100 24 90 30Z" fill="#34343a" />
      {/* Hocico */}
      <ellipse cx="100" cy="116" rx="40" ry="27" fill="#f9b4c6" />
      <ellipse cx="86" cy="114" rx="5" ry="8" fill="#c4607f" />
      <ellipse cx="114" cy="114" rx="5" ry="8" fill="#c4607f" />
      <path
        d="M88 132 Q100 142 112 132"
        stroke="#c4607f"
        strokeWidth="3.5"
        fill="none"
        strokeLinecap="round"
      />
      <Ojo x={74} y={84} />
      <Ojo x={126} y={84} />
      <Rubor x={54} y={102} />
      <Rubor x={146} y={102} />
    </g>
  )
}

function CabezaCerdo() {
  return (
    <g>
      {/* Orejas */}
      <path d="M40 58 Q24 18 72 24 Q62 40 66 58Z" fill="#f48aa3" />
      <path d="M46 52 Q38 30 64 32 Q58 42 60 52Z" fill="#fbb6c5" />
      <path d="M160 58 Q176 18 128 24 Q138 40 134 58Z" fill="#f48aa3" />
      <path d="M154 52 Q162 30 136 32 Q142 42 140 52Z" fill="#fbb6c5" />
      {/* Cabeza */}
      <ellipse cx="100" cy="88" rx="64" ry="56" fill="#fbb6c5" />
      <ellipse cx="82" cy="52" rx="26" ry="12" fill="#fff" opacity=".35" />
      {/* Hocico */}
      <ellipse cx="100" cy="112" rx="31" ry="23" fill="#f48aa3" />
      <ellipse cx="90" cy="112" rx="4.5" ry="7.5" fill="#b8566f" />
      <ellipse cx="110" cy="112" rx="4.5" ry="7.5" fill="#b8566f" />
      {/* Ojos felices */}
      <path
        d="M60 86 Q71 74 82 86"
        stroke="#3a2020"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M118 86 Q129 74 140 86"
        stroke="#3a2020"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M90 132 Q100 142 110 132"
        stroke="#b8566f"
        strokeWidth="3.5"
        fill="none"
        strokeLinecap="round"
      />
      <Rubor x={52} y={104} color="#f06292" />
      <Rubor x={148} y={104} color="#f06292" />
    </g>
  )
}

/** Vaca asomada: cabeza y pezuñas, para apoyar en una cerca */
export function VacaAsomada(props: Props) {
  return (
    <svg viewBox="0 0 200 190" aria-hidden="true" {...props}>
      <style>{CSS}</style>
      <ellipse cx="100" cy="162" rx="74" ry="26" fill="#fff" stroke={TRAZO} strokeWidth="2" />
      <CabezaVaca />
      <Pezuna x={50} y={150} color="#fff" punta="#f1d9a8" borde={TRAZO} />
      <Pezuna x={116} y={150} color="#fff" punta="#f1d9a8" borde={TRAZO} />
    </svg>
  )
}

/** Cerdo asomado: cabeza y pezuñas, para apoyar en una cerca */
export function CerdoAsomado(props: Props) {
  return (
    <svg viewBox="0 0 200 190" aria-hidden="true" {...props}>
      <style>{CSS}</style>
      <ellipse cx="100" cy="162" rx="72" ry="26" fill="#f8a7b9" />
      <CabezaCerdo />
      <Pezuna x={50} y={150} color="#fbb6c5" punta="#f48aa3" />
      <Pezuna x={116} y={150} color="#fbb6c5" punta="#f48aa3" />
    </svg>
  )
}

/** Gallina de cuerpo entero, con un ala saludando */
export function GallinaCuerpo(props: Props) {
  return (
    <svg viewBox="0 0 200 240" aria-hidden="true" {...props}>
      <style>{CSS}</style>
      {/* Patas */}
      <g stroke="#ffb300" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M82 196 V226 M70 232 L82 226 L94 232" />
        <path d="M118 196 V226 M106 232 L118 226 L130 232" />
      </g>
      {/* Cola */}
      <ellipse cx="162" cy="142" rx="14" ry="32" fill="#eceff1" transform="rotate(28 162 142)" />
      {/* Cuerpo y alas */}
      <ellipse cx="100" cy="150" rx="64" ry="58" fill="#fff" stroke={TRAZO} strokeWidth="2" />
      <ellipse
        cx="44"
        cy="150"
        rx="16"
        ry="36"
        fill="#f1f4f6"
        stroke={TRAZO}
        strokeWidth="2"
        transform="rotate(14 44 150)"
      />
      <ellipse
        cx="158"
        cy="128"
        rx="16"
        ry="36"
        fill="#f1f4f6"
        stroke={TRAZO}
        strokeWidth="2"
        transform="rotate(-38 158 128)"
      />
      {/* Cresta */}
      <circle cx="78" cy="36" r="13" fill="#ea3b3b" />
      <circle cx="100" cy="27" r="15" fill="#ea3b3b" />
      <circle cx="122" cy="36" r="13" fill="#ea3b3b" />
      {/* Cabeza */}
      <circle cx="100" cy="78" r="46" fill="#fff" stroke={TRAZO} strokeWidth="2" />
      <path d="M89 84 L111 84 L100 101Z" fill="#ffb300" />
      <ellipse cx="100" cy="109" rx="8" ry="11" fill="#ea3b3b" />
      <Ojo x={80} y={72} r={7.5} />
      <Ojo x={120} y={72} r={7.5} />
      <Rubor x={64} y={90} />
      <Rubor x={136} y={90} />
    </svg>
  )
}

/** Cerdo sentado de cuerpo entero */
export function CerdoSentado(props: Props) {
  return (
    <svg viewBox="0 0 230 240" aria-hidden="true" {...props}>
      <style>{CSS}</style>
      {/* Cola */}
      <path
        d="M186 176 Q214 170 208 150 Q202 138 190 148"
        stroke="#f48aa3"
        strokeWidth="7"
        fill="none"
        strokeLinecap="round"
      />
      {/* Cuerpo */}
      <ellipse cx="115" cy="172" rx="82" ry="64" fill="#f8a7b9" />
      <ellipse cx="115" cy="190" rx="46" ry="38" fill="#fbc3d0" />
      {/* Patas */}
      <ellipse cx="64" cy="224" rx="24" ry="13" fill="#f48aa3" />
      <ellipse cx="166" cy="224" rx="24" ry="13" fill="#f48aa3" />
      <path d="M56 218 V226 M66 217 V227 M76 218 V226" stroke="#e0728f" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M158 218 V226 M168 217 V227 M178 218 V226" stroke="#e0728f" strokeWidth="2.5" strokeLinecap="round" />
      {/* Cabeza */}
      <g transform="translate(15 -6)">
        <CabezaCerdo />
      </g>
    </svg>
  )
}