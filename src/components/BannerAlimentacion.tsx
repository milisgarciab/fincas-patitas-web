import { useEffect, useState } from 'react'
import { PawPrint, Plus } from 'lucide-react'
import { CerdoAsomado, CerdoSentado, GallinaCuerpo, VacaAsomada } from './AnimalesGranja'

const CSS = `
@keyframes ga-bob { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-7px) } }
@keyframes ga-nube { from { transform: translateX(-200px) } to { transform: translateX(1300px) } }
@keyframes ga-rayos { to { transform: rotate(360deg) } }
@keyframes ga-corazon {
  0% { transform: translateY(8px) scale(.6); opacity: 0 }
  25% { opacity: 1 }
  100% { transform: translateY(-34px) scale(1); opacity: 0 }
}
@keyframes ga-brillo { 0%,100% { opacity: .15; transform: scale(.6) } 50% { opacity: 1; transform: scale(1.1) } }
@keyframes ga-columpio { 0%,100% { transform: rotate(-2.5deg) } 50% { transform: rotate(1deg) } }
@keyframes ga-grano {
  0% { transform: translateY(-26px); opacity: 0 }
  20% { opacity: 1 }
  85% { opacity: 1 }
  100% { transform: translateY(62px); opacity: 0 }
}
.ga-anim { animation-iteration-count: infinite; animation-timing-function: ease-in-out; }
.ga-centro { transform-box: fill-box; transform-origin: center; }
.ga-bob { animation-name: ga-bob; animation-duration: 2.6s; }
.ga-corazon { animation-name: ga-corazon; }
.ga-brillo { animation-name: ga-brillo; animation-duration: 2.4s; }
.ga-columpio { animation-name: ga-columpio; }
.ga-grano { animation-name: ga-grano; animation-timing-function: ease-in; }
@media (prefers-reduced-motion: reduce) { .ga-anim { animation: none !important } }
`

function useContador(meta: number) {
  const [valor, setValor] = useState(0)
  useEffect(() => {
    if (meta <= 0) {
      setValor(0)
      return
    }
    let cuadro = 0
    const inicio = performance.now()
    const duracion = 900
    const paso = (ahora: number) => {
      const t = Math.min((ahora - inicio) / duracion, 1)
      setValor(Math.round(meta * (1 - Math.pow(1 - t, 3))))
      if (t < 1) cuadro = requestAnimationFrame(paso)
    }
    cuadro = requestAnimationFrame(paso)
    return () => cancelAnimationFrame(cuadro)
  }, [meta])
  return valor
}

function Nube({ y, dur, delay }: { y: number; dur: string; delay: string }) {
  return (
    <g transform={`translate(0 ${y})`}>
      <g
        className="ga-anim"
        style={{
          animationName: 'ga-nube',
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

function Corazon({ x, y, delay }: { x: number; y: number; delay: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g
        className="ga-anim ga-centro ga-corazon"
        style={{ animationDuration: '3.2s', animationDelay: delay, animationTimingFunction: 'ease-out' }}
      >
        <path d="M0 0 C-5 -7 -16 -2 0 12 C16 -2 5 -7 0 0Z" fill="#ff6b81" />
      </g>
    </g>
  )
}

function Brillo({ x, y, delay }: { x: number; y: number; delay: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="ga-anim ga-centro ga-brillo" style={{ animationDelay: delay }}>
        <path d="M0 -7 L2 -2 L7 0 L2 2 L0 7 L-2 2 L-7 0 L-2 -2Z" fill="#fff8c4" />
      </g>
    </g>
  )
}

function Grano({ x, y, delay }: { x: number; y: number; delay: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="ga-anim ga-grano" style={{ animationDuration: '2.8s', animationDelay: delay }}>
        <ellipse rx="4.5" ry="3" fill="#f2b632" transform="rotate(25)" />
      </g>
    </g>
  )
}

function Flor({ x, y, color }: { x: number; y: number; color: string }) {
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

function Ficha({ icono, titulo, valor }: { icono: string; titulo: string; valor: React.ReactNode }) {
  return (
    <div className="relative z-10 rounded-3xl bg-white/95 dark:bg-white/10 px-5 py-3 shadow-lg text-center min-w-28">
      <span className="ga-anim ga-bob text-4xl inline-block">{icono}</span>
      <p className="text-sm font-bold text-marron">{titulo}</p>
      <p className="font-display font-extrabold text-5xl leading-none text-marron">{valor}</p>
    </div>
  )
}

const MADERA =
  'repeating-linear-gradient(90deg, rgba(0,0,0,.06) 0 2px, transparent 2px 16px), linear-gradient(180deg, #dca861 0%, #b97a3a 100%)'

export default function BannerAlimentacion({
  total,
  delMes,
  cargando,
  onRegistrar,
}: {
  total: number
  delMes: number
  cargando: boolean
  onRegistrar: () => void
}) {
  const t = useContador(total)
  const m = useContador(delMes)

  return (
    <section className="relative rounded-3xl overflow-hidden shadow-sm min-h-[270px] flex flex-wrap items-center gap-5 p-6 sm:p-8">
      <style>{CSS}</style>

      <svg
        className="absolute inset-0 w-full h-full"
        viewBox="0 0 1000 270"
        preserveAspectRatio="xMaxYMax slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="ga-cielo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7ccbf0" />
            <stop offset="0.6" stopColor="#d4f0fb" />
            <stop offset="1" stopColor="#eaf6d3" />
          </linearGradient>
        </defs>
        <rect width="1000" height="270" fill="url(#ga-cielo)" />

        {/* Sol */}
        <g transform="translate(560 60)">
          <g
            className="ga-anim ga-centro"
            style={{ animationName: 'ga-rayos', animationDuration: '40s', animationTimingFunction: 'linear' }}
          >
            {Array.from({ length: 12 }).map((_, i) => (
              <rect
                key={i}
                x="-2.5"
                y="-42"
                width="5"
                height="11"
                rx="2.5"
                fill="#ffd54f"
                transform={`rotate(${i * 30})`}
              />
            ))}
          </g>
          <circle r="25" fill="#ffe082" />
          <circle r="19" fill="#ffd54f" />
        </g>

        <Brillo x={470} y={40} delay="0s" />
        <Brillo x={700} y={28} delay="0.8s" />
        <Brillo x={900} y={90} delay="1.6s" />
        <Brillo x={620} y={120} delay="2.1s" />

        <Nube y={44} dur="90s" delay="-25s" />
        <Nube y={92} dur="120s" delay="-70s" />
        <Nube y={22} dur="150s" delay="-110s" />

        {/* Lomas */}
        <path d="M0 196 Q150 146 320 192 T640 182 T1000 172 V270 H0Z" fill="#bfe08f" />
        <path d="M0 238 Q180 204 400 236 T800 228 T1000 218 V270 H0Z" fill="#9fd06a" />
        <rect x="0" y="248" width="1000" height="22" fill="#7fb546" />

        {/* Vaca y cerdo asomados por la cerca */}
        <g className="ga-anim ga-bob">
          <VacaAsomada x={715} y={78} width={150} height={142} />
        </g>
        <g className="ga-anim ga-bob" style={{ animationDelay: '0.7s' }}>
          <CerdoAsomado x={862} y={92} width={130} height={123} />
        </g>
        <rect x="690" y="216" width="320" height="7" rx="3" fill="#c8782c" />
        <rect x="690" y="236" width="320" height="7" rx="3" fill="#c8782c" />
        {Array.from({ length: 9 }).map((_, i) => (
          <rect key={i} x={696 + i * 38} y="206" width="11" height="64" rx="3" fill="#a85a1a" />
        ))}

        {/* Granos cayendo hacia la vaca */}
        <Grano x={770} y={92} delay="0s" />
        <Grano x={792} y={86} delay="0.6s" />
        <Grano x={812} y={94} delay="1.2s" />
        <Grano x={832} y={88} delay="1.8s" />
        <Grano x={782} y={90} delay="2.2s" />

        <Corazon x={880} y={110} delay="0.4s" />
        <Corazon x={965} y={118} delay="1.8s" />

        <Flor x={30} y={246} color="#ff8fab" />
        <Flor x={100} y={250} color="#fff" />
        <Flor x={330} y={247} color="#ffb74d" />
        <Flor x={430} y={250} color="#ff8fab" />
        <Flor x={560} y={247} color="#fff" />
      </svg>

      <div className="pointer-events-none absolute inset-0 hidden dark:block bg-black/40" />

      {/* Letrero */}
      <div className="relative z-10">
        <div
          className="ga-anim ga-columpio relative rounded-2xl px-6 py-4 shadow-lg"
          style={{
            transformOrigin: 'top center',
            animationDuration: '5s',
            background: MADERA,
            border: '4px solid #8a5524',
          }}
        >
          <span className="absolute -top-7 left-8 w-[3px] h-7 rounded bg-[#6b4423]" />
          <span className="absolute -top-7 right-8 w-[3px] h-7 rounded bg-[#6b4423]" />
          <span className="absolute top-1.5 left-1.5 w-2 h-2 rounded-full bg-[#6b4423]/70" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#6b4423]/70" />
          <h1 className="font-display font-extrabold text-4xl sm:text-5xl text-[#4a2a0c] flex items-center gap-2 drop-shadow-[0_1px_0_rgba(255,255,255,.35)]">
            Alimentación
            <PawPrint className="w-8 h-8" />
          </h1>
          <p
            className="mt-1 text-lg text-[#5b3410]"
            style={{ fontFamily: "'Caveat', 'Segoe Script', cursive" }}
          >
            ¿Qué y cuánto viene cada animal? ♥
          </p>
        </div>
      </div>

      <Ficha icono="🥣" titulo="Registros" valor={cargando ? '…' : t} />
      <Ficha icono="📅" titulo="Este mes" valor={cargando ? '…' : m} />

      <button
        onClick={onRegistrar}
        className="relative z-20 sm:absolute sm:top-5 sm:right-5 flex items-center gap-2 bg-bosque hover:bg-bosque-oscuro text-white font-semibold rounded-full px-5 py-3 shadow-lg"
      >
        <Plus className="w-5 h-5" />
        Registrar alimentación
      </button>
    </section>
  )
}

// Escena de cierre de las pantallas. El letrero lleva la clase z-10: las pantallas
// que lo quieren oculto lo esconden con [&_.z-10]:hidden, así que los animales no la usan.
export function PieGranja({ texto = 'Cuidamos con amor a nuestros animalitos' }: { texto?: string }) {
  return (
    <section className="relative rounded-3xl overflow-hidden min-h-[250px] flex items-end justify-center pb-8 px-4">
      <style>{CSS}</style>

      <svg
        className="absolute inset-0 w-full h-full dark:opacity-60"
        viewBox="0 0 1000 250"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden="true"
      >
        <path d="M0 130 Q160 90 340 128 T700 120 T1000 106 V250 H0Z" fill="#cfe8a2" />
        <path d="M0 186 Q200 150 440 184 T820 176 T1000 164 V250 H0Z" fill="#a9d673" />
        <rect x="0" y="226" width="1000" height="24" fill="#86bb4c" />

        {/* Cerca a la izquierda */}
        <rect x="0" y="170" width="270" height="7" rx="3" fill="#c8782c" />
        <rect x="0" y="196" width="270" height="7" rx="3" fill="#c8782c" />
        {Array.from({ length: 6 }).map((_, i) => (
          <rect key={i} x={10 + i * 48} y="158" width="12" height="70" rx="3" fill="#a85a1a" />
        ))}

        <Corazon x={230} y={60} delay="0s" />
        <Corazon x={920} y={50} delay="1.4s" />
        <Brillo x={60} y={60} delay="0.5s" />
        <Brillo x={780} y={54} delay="1.1s" />

        <Flor x={360} y={226} color="#fff" />
        <Flor x={440} y={230} color="#ffb74d" />
        <Flor x={600} y={226} color="#ff8fab" />
        <Flor x={700} y={230} color="#fff" />
      </svg>

      {/* Animales de cuerpo entero */}
      <GallinaCuerpo className="ag-bob absolute left-[4%] bottom-2 w-32 sm:w-40 h-auto z-[1]" />
      <CerdoSentado
        className="ag-bob absolute right-[3%] bottom-1 w-36 sm:w-44 h-auto z-[1]"
        style={{ animationDelay: '0.6s' }}
      />

      {/* Letrero con patas */}
      <div className="relative z-10">
        <div
          className="rounded-2xl px-8 py-4 shadow-lg flex items-center gap-3"
          style={{ background: MADERA, border: '4px solid #8a5524' }}
        >
          <PawPrint className="w-9 h-9 text-[#4a2a0c] shrink-0" />
          <p className="font-display font-bold text-xl sm:text-2xl text-[#4a2a0c] leading-6">
            {texto} <span className="text-red-500">♥</span>
          </p>
        </div>
        <span className="absolute -bottom-5 left-10 w-3 h-6 rounded-b bg-[#8a5524]" />
        <span className="absolute -bottom-5 right-10 w-3 h-6 rounded-b bg-[#8a5524]" />
      </div>
    </section>
  )
}