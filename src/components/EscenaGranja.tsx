import type { ReactNode } from 'react'
import { PawPrint } from 'lucide-react'
import { CerdoAsomado, VacaAsomada } from './AnimalesGranja'

export const CSS_ESCENA = `
@keyframes eg-bob { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-7px) } }
@keyframes eg-nube { from { transform: translateX(-200px) } to { transform: translateX(1300px) } }
@keyframes eg-rayos { to { transform: rotate(360deg) } }
@keyframes eg-corazon {
  0% { transform: translateY(8px) scale(.6); opacity: 0 }
  25% { opacity: 1 }
  100% { transform: translateY(-34px) scale(1); opacity: 0 }
}
@keyframes eg-brillo { 0%,100% { opacity: .15; transform: scale(.6) } 50% { opacity: 1; transform: scale(1.1) } }
@keyframes eg-columpio { 0%,100% { transform: rotate(-2.5deg) } 50% { transform: rotate(1deg) } }
@keyframes eg-salto { 0%,100% { transform: translateY(0) } 40% { transform: translateY(-14px) } 55% { transform: translateY(-14px) } 70% { transform: translateY(0) } }
@keyframes eg-grano {
  0% { transform: translateY(-26px); opacity: 0 }
  20% { opacity: 1 }
  85% { opacity: 1 }
  100% { transform: translateY(62px); opacity: 0 }
}
.eg-anim { animation-iteration-count: infinite; animation-timing-function: ease-in-out; }
.eg-centro { transform-box: fill-box; transform-origin: center; }
.eg-bob { animation-name: eg-bob; animation-duration: 2.6s; }
.eg-corazon { animation-name: eg-corazon; }
.eg-brillo { animation-name: eg-brillo; animation-duration: 2.4s; }
.eg-columpio { animation-name: eg-columpio; }
.eg-salto { animation-name: eg-salto; animation-duration: 2.2s; }
.eg-grano { animation-name: eg-grano; animation-timing-function: ease-in; }
@media (prefers-reduced-motion: reduce) { .eg-anim { animation: none !important } }
`

export const MADERA =
  'repeating-linear-gradient(90deg, rgba(0,0,0,.06) 0 2px, transparent 2px 16px), linear-gradient(180deg, #dca861 0%, #b97a3a 100%)'

const NUBES: [number, number, number][] = [
  [44, 90, -25],
  [92, 120, -70],
  [22, 150, -110],
]

function Nube({ y, dur, delay }: { y: number; dur: string; delay: string }) {
  return (
    <g transform={`translate(0 ${y})`}>
      <g
        className="eg-anim"
        style={{
          animationName: 'eg-nube',
          animationDuration: dur,
          animationDelay: delay,
          animationTimingFunction: 'linear',
        }}
      >
        <ellipse cx="0" cy="0" rx="38" ry="14" fill="#fff" opacity=".92" />
        <circle cx="-12" cy="-10" r="14" fill="#fff" opacity=".92" />
        <circle cx="10" cy="-14" r="18" fill="#fff" opacity=".92" />
        <circle cx="26" cy="-6" r="12" fill="#fff" opacity=".92" />
      </g>
    </g>
  )
}

export function Corazon({ x, y, delay }: { x: number; y: number; delay: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g
        className="eg-anim eg-centro eg-corazon"
        style={{ animationDuration: '3.2s', animationDelay: delay, animationTimingFunction: 'ease-out' }}
      >
        <path d="M0 0 C-5 -7 -16 -2 0 12 C16 -2 5 -7 0 0Z" fill="#ff6b81" />
      </g>
    </g>
  )
}

export function Brillo({ x, y, delay }: { x: number; y: number; delay: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="eg-anim eg-centro eg-brillo" style={{ animationDelay: delay }}>
        <path d="M0 -7 L2 -2 L7 0 L2 2 L0 7 L-2 2 L-7 0 L-2 -2Z" fill="#fff8c4" />
      </g>
    </g>
  )
}

export function Grano({ x, y, delay }: { x: number; y: number; delay: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="eg-anim eg-grano" style={{ animationDuration: '2.8s', animationDelay: delay }}>
        <ellipse rx="4.5" ry="3" fill="#f2b632" transform="rotate(25)" />
      </g>
    </g>
  )
}

export function Flor({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <line x1="0" y1="0" x2="0" y2="12" stroke="#5a9e32" strokeWidth="2" />
      {[0, 72, 144, 216, 288].map((a) => (
        <circle
          key={a}
          cx={Math.cos((a * Math.PI) / 180) * 4.5}
          cy={Math.sin((a * Math.PI) / 180) * 4.5}
          r="3.2"
          fill={color}
        />
      ))}
      <circle r="2.6" fill="#ffd54f" />
    </g>
  )
}

function Sol({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g
        className="eg-anim eg-centro"
        style={{ animationName: 'eg-rayos', animationDuration: '40s', animationTimingFunction: 'linear' }}
      >
        {Array.from({ length: 12 }).map((_, i) => (
          <rect
            key={i}
            x="-3"
            y="-48"
            width="6"
            height="13"
            rx="3"
            fill="#ffd54f"
            transform={`rotate(${i * 30})`}
          />
        ))}
      </g>
      <circle r="28" fill="#ffe082" />
      <circle r="22" fill="#ffd54f" />
      <circle cx="-8" cy="-3" r="2.5" fill="#8a5524" />
      <circle cx="8" cy="-3" r="2.5" fill="#8a5524" />
      <path d="M-9 6 Q0 15 9 6" stroke="#8a5524" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    </g>
  )
}

/** Vaca y cerdo asomados por la cerca; "alto" es el alto de la escena */
export function VacaYCerdo({
  alto,
  vacaX,
  cerdoX,
}: {
  alto: number
  vacaX: number
  cerdoX: number
}) {
  return (
    <>
      <g className="eg-anim eg-bob">
        <VacaAsomada x={vacaX} y={alto - 192} width={150} height={142} />
      </g>
      <g className="eg-anim eg-bob" style={{ animationDelay: '0.7s' }}>
        <CerdoAsomado x={cerdoX} y={alto - 178} width={130} height={123} />
      </g>
    </>
  )
}

interface EscenaProps {
  id: string
  alto: number
  sol: [number, number]
  brillos: [number, number][]
  /** [x donde empieza, ancho] */
  cerca: [number, number]
  /** [x, color] */
  flores: [number, string][]
  corazones: [number, number][]
  /** Lo que va detrás de la cerca (animales, pollito, granos) */
  children?: ReactNode
}

/** Cielo, sol, nubes, lomas, cerca y flores. Se dibuja detrás del contenido del banner. */
export function Escena({ id, alto, sol, brillos, cerca, flores, corazones, children }: EscenaProps) {
  const [cercaX, cercaAncho] = cerca
  return (
    <>
      <style>{CSS_ESCENA}</style>

      <svg
        className="absolute inset-0 w-full h-full"
        viewBox={`0 0 1000 ${alto}`}
        preserveAspectRatio="xMaxYMax slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${id}-cielo`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7ccbf0" />
            <stop offset="0.6" stopColor="#d4f0fb" />
            <stop offset="1" stopColor="#eaf6d3" />
          </linearGradient>
        </defs>
        <rect width="1000" height={alto} fill={`url(#${id}-cielo)`} />

        <Sol x={sol[0]} y={sol[1]} />
        {brillos.map(([x, y], i) => (
          <Brillo key={i} x={x} y={y} delay={`${i * 0.8}s`} />
        ))}
        {NUBES.map(([y, dur, delay]) => (
          <Nube key={y} y={y} dur={`${dur}s`} delay={`${delay}s`} />
        ))}

        {/* Lomas */}
        <path
          d={`M0 ${alto - 70} Q150 ${alto - 120} 320 ${alto - 74} T640 ${alto - 84} T1000 ${alto - 92} V${alto} H0Z`}
          fill="#bfe08f"
        />
        <path
          d={`M0 ${alto - 28} Q180 ${alto - 62} 400 ${alto - 30} T800 ${alto - 38} T1000 ${alto - 48} V${alto} H0Z`}
          fill="#9fd06a"
        />
        <rect x="0" y={alto - 20} width="1000" height="20" fill="#7fb546" />

        {children}

        {/* Cerca */}
        <rect x={cercaX} y={alto - 52} width={cercaAncho} height="7" rx="3" fill="#c8782c" />
        <rect x={cercaX} y={alto - 32} width={cercaAncho} height="7" rx="3" fill="#c8782c" />
        {Array.from({ length: Math.ceil(cercaAncho / 39) }).map((_, i) => (
          <rect
            key={i}
            x={cercaX + 6 + i * 39}
            y={alto - 64}
            width="11"
            height="64"
            rx="3"
            fill="#a85a1a"
          />
        ))}

        {corazones.map(([x, y], i) => (
          <Corazon key={i} x={x} y={y} delay={`${i * 1.1}s`} />
        ))}
        {flores.map(([x, color]) => (
          <Flor key={x} x={x} y={alto - 19} color={color} />
        ))}
      </svg>

      {/* En modo oscuro se apaga la escena */}
      <div className="pointer-events-none absolute inset-0 hidden dark:block bg-black/40" />
    </>
  )
}

/** Letrero de madera. Colgado de cuerdas, o sobre dos postes si postes es true */
export function LetreroMadera({
  titulo,
  subtitulo,
  postes = false,
}: {
  titulo: string
  subtitulo: string
  postes?: boolean
}) {
  return (
    <div className={`relative z-10 ${postes ? 'mb-16' : ''}`}>
      <div
        className={`relative rounded-2xl px-6 py-4 shadow-lg ${
          postes ? '-rotate-2' : 'eg-anim eg-columpio'
        }`}
        style={{
          background: MADERA,
          border: '4px solid #8a5524',
          transformOrigin: 'top center',
          animationDuration: '5s',
        }}
      >
        {postes ? (
          <span className="absolute top-2 left-2 w-2.5 h-2.5 rounded-full bg-[#6b4423]" />
        ) : (
          <>
            <span className="absolute -top-7 left-8 w-[3px] h-7 rounded bg-[#6b4423]" />
            <span className="absolute -top-7 right-8 w-[3px] h-7 rounded bg-[#6b4423]" />
            <span className="absolute top-1.5 left-1.5 w-2 h-2 rounded-full bg-[#6b4423]/70" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#6b4423]/70" />
          </>
        )}
        <h1 className="font-display font-extrabold text-4xl sm:text-5xl text-[#4a2a0c] flex items-center gap-2 drop-shadow-[0_1px_0_rgba(255,255,255,.35)]">
          {titulo}
          <PawPrint className="w-8 h-8" />
        </h1>
        <p
          className="mt-1 text-lg text-[#5b3410]"
          style={{ fontFamily: "'Caveat', 'Segoe Script', cursive" }}
        >
          {subtitulo} ♥
        </p>
      </div>
      {postes && (
        <>
          <span className="absolute top-full -mt-1 left-10 w-3 h-24 rounded-b bg-[#8a5524]" />
          <span className="absolute top-full -mt-1 right-10 w-3 h-24 rounded-b bg-[#8a5524]" />
        </>
      )}
    </div>
  )
}