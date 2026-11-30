import { useEffect, useState } from 'react'
import { PawPrint } from 'lucide-react'

const CSS = `
@keyframes nb-bob { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-7px) } }
@keyframes nb-nube { from { transform: translateX(-200px) } to { transform: translateX(1300px) } }
@keyframes nb-rayos { to { transform: rotate(360deg) } }
@keyframes nb-corazon {
  0% { transform: translateY(8px) scale(.6); opacity: 0 }
  25% { opacity: 1 }
  100% { transform: translateY(-34px) scale(1); opacity: 0 }
}
@keyframes nb-brillo { 0%,100% { opacity: .15; transform: scale(.6) } 50% { opacity: 1; transform: scale(1.1) } }
@keyframes nb-columpio { 0%,100% { transform: rotate(-2.5deg) } 50% { transform: rotate(1deg) } }
@keyframes nb-salto { 0%,100% { transform: translateY(0) } 40% { transform: translateY(-14px) } 55% { transform: translateY(-14px) } 70% { transform: translateY(0) } }
.nb-anim { animation-iteration-count: infinite; animation-timing-function: ease-in-out; }
.nb-centro { transform-box: fill-box; transform-origin: center; }
.nb-bob { animation-name: nb-bob; animation-duration: 2.6s; }
.nb-corazon { animation-name: nb-corazon; }
.nb-brillo { animation-name: nb-brillo; animation-duration: 2.4s; }
.nb-columpio { animation-name: nb-columpio; }
.nb-salto { animation-name: nb-salto; animation-duration: 2.2s; }
@media (prefers-reduced-motion: reduce) { .nb-anim { animation: none !important } }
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
        className="nb-anim"
        style={{
          animationName: 'nb-nube',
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
        className="nb-anim nb-centro nb-corazon"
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
      <g className="nb-anim nb-centro nb-brillo" style={{ animationDelay: delay }}>
        <path d="M0 -7 L2 -2 L7 0 L2 2 L0 7 L-2 2 L-7 0 L-2 -2Z" fill="#fff8c4" />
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

export default function BannerNacimientos({
  total,
  cargando,
}: {
  total: number
  cargando: boolean
}) {
  const mostrado = useContador(total)

  return (
    <section className="relative rounded-3xl overflow-hidden shadow-sm min-h-[260px] flex flex-wrap items-center gap-6 p-6 sm:p-8">
      <style>{CSS}</style>

      {/* Escena */}
      <svg
        className="absolute inset-0 w-full h-full"
        viewBox="0 0 1000 260"
        preserveAspectRatio="xMaxYMax slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="nb-cielo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7ccbf0" />
            <stop offset="0.6" stopColor="#d4f0fb" />
            <stop offset="1" stopColor="#eaf6d3" />
          </linearGradient>
        </defs>

        <rect width="1000" height="260" fill="url(#nb-cielo)" />

        {/* Sol */}
        <g transform="translate(640 62)">
          <g
            className="nb-anim nb-centro"
            style={{ animationName: 'nb-rayos', animationDuration: '40s', animationTimingFunction: 'linear' }}
          >
            {Array.from({ length: 12 }).map((_, i) => (
              <rect
                key={i}
                x="-2.5"
                y="-44"
                width="5"
                height="12"
                rx="2.5"
                fill="#ffd54f"
                transform={`rotate(${i * 30})`}
              />
            ))}
          </g>
          <circle r="26" fill="#ffe082" />
          <circle r="20" fill="#ffd54f" />
        </g>

        {/* Destellos */}
        <Brillo x={520} y={40} delay="0s" />
        <Brillo x={770} y={30} delay="0.8s" />
        <Brillo x={940} y={62} delay="1.6s" />
        <Brillo x={560} y={112} delay="2.1s" />
        <Brillo x={985} y={110} delay="0.4s" />

        {/* Nubes */}
        <Nube y={44} dur="90s" delay="-25s" />
        <Nube y={92} dur="120s" delay="-70s" />
        <Nube y={22} dur="150s" delay="-110s" />

        {/* Lomas */}
        <path d="M0 190 Q140 140 300 186 T620 176 T1000 168 V260 H0Z" fill="#bfe08f" />
        <path d="M0 232 Q180 196 400 230 T800 222 T1000 212 V260 H0Z" fill="#9fd06a" />

        {/* Vaca */}
        <g transform="translate(680 160)">
          <g className="nb-anim nb-bob" style={{ animationDelay: '0s' }}>
            <ellipse cx="10" cy="48" rx="62" ry="38" fill="#fff" />
            <ellipse cx="30" cy="36" rx="16" ry="11" fill="#2b2b2b" />
            <ellipse cx="-44" cy="-6" rx="16" ry="9" fill="#2b2b2b" transform="rotate(-20 -44 -6)" />
            <ellipse cx="44" cy="-6" rx="16" ry="9" fill="#f6a5b8" transform="rotate(20 44 -6)" />
            <path d="M-22 -34 Q-30 -52 -14 -50 Q-16 -42 -14 -34Z" fill="#f4e2b8" />
            <path d="M22 -34 Q30 -52 14 -50 Q16 -42 14 -34Z" fill="#f4e2b8" />
            <ellipse cx="0" cy="0" rx="40" ry="36" fill="#fff" stroke="#e3e8ea" strokeWidth="1.5" />
            <ellipse cx="-24" cy="-14" rx="14" ry="12" fill="#2b2b2b" />
            <ellipse cx="0" cy="16" rx="24" ry="16" fill="#f6a5b8" />
            <ellipse cx="-8" cy="16" rx="3.5" ry="5" fill="#b8566f" />
            <ellipse cx="8" cy="16" rx="3.5" ry="5" fill="#b8566f" />
            <circle cx="-17" cy="-4" r="6" fill="#222" />
            <circle cx="-15" cy="-6" r="2" fill="#fff" />
            <circle cx="17" cy="-4" r="6" fill="#222" />
            <circle cx="19" cy="-6" r="2" fill="#fff" />
            <ellipse cx="-31" cy="6" rx="6" ry="4" fill="#f9b3c4" opacity=".8" />
            <ellipse cx="31" cy="6" rx="6" ry="4" fill="#f9b3c4" opacity=".8" />
          </g>
        </g>

        {/* Gallina */}
        <g transform="translate(800 178)">
          <g className="nb-anim nb-bob" style={{ animationDelay: '0.5s' }}>
            <ellipse cx="0" cy="38" rx="40" ry="34" fill="#fff" stroke="#e3e8ea" strokeWidth="1.5" />
            <ellipse cx="-36" cy="38" rx="9" ry="20" fill="#eceff1" transform="rotate(14 -36 38)" />
            <ellipse cx="36" cy="38" rx="9" ry="20" fill="#eceff1" transform="rotate(-14 36 38)" />
            <circle cx="-8" cy="-34" r="8" fill="#e53935" />
            <circle cx="4" cy="-38" r="9" fill="#e53935" />
            <circle cx="16" cy="-33" r="7" fill="#e53935" />
            <circle cx="0" cy="-8" r="30" fill="#fff" stroke="#e3e8ea" strokeWidth="1.5" />
            <ellipse cx="0" cy="14" rx="5" ry="7" fill="#e53935" />
            <path d="M-7 -3 L7 -3 L0 11Z" fill="#ffb300" />
            <circle cx="-13" cy="-12" r="4.5" fill="#222" />
            <circle cx="-12" cy="-13.5" r="1.5" fill="#fff" />
            <circle cx="13" cy="-12" r="4.5" fill="#222" />
            <circle cx="14" cy="-13.5" r="1.5" fill="#fff" />
            <ellipse cx="-22" cy="-2" rx="5" ry="3.5" fill="#ffb3b3" opacity=".85" />
            <ellipse cx="22" cy="-2" rx="5" ry="3.5" fill="#ffb3b3" opacity=".85" />
          </g>
        </g>

        {/* Cerdo */}
        <g transform="translate(920 170)">
          <g className="nb-anim nb-bob" style={{ animationDelay: '1s' }}>
            <ellipse cx="0" cy="44" rx="52" ry="34" fill="#f8a7b9" />
            <path d="M-40 -18 L-20 -36 L-12 -12Z" fill="#f48aa3" />
            <path d="M40 -18 L20 -36 L12 -12Z" fill="#f48aa3" />
            <ellipse cx="0" cy="0" rx="42" ry="36" fill="#fbb6c5" />
            <ellipse cx="0" cy="12" rx="19" ry="14" fill="#f48aa3" />
            <ellipse cx="-7" cy="12" rx="3.5" ry="5" fill="#b8566f" />
            <ellipse cx="7" cy="12" rx="3.5" ry="5" fill="#b8566f" />
            <circle cx="-20" cy="-6" r="5.5" fill="#222" />
            <circle cx="-18.5" cy="-7.5" r="1.8" fill="#fff" />
            <circle cx="20" cy="-6" r="5.5" fill="#222" />
            <circle cx="21.5" cy="-7.5" r="1.8" fill="#fff" />
            <ellipse cx="-31" cy="6" rx="6" ry="4" fill="#f4799a" opacity=".6" />
            <ellipse cx="31" cy="6" rx="6" ry="4" fill="#f4799a" opacity=".6" />
          </g>
        </g>

        {/* Corazones */}
        <Corazon x={718} y={98} delay="0s" />
        <Corazon x={832} y={116} delay="1.1s" />
        <Corazon x={952} y={124} delay="2.2s" />

        {/* Suelo y cerca */}
        <rect x="0" y="240" width="1000" height="20" fill="#7fb546" />
        <rect x="585" y="208" width="420" height="7" rx="3" fill="#c8782c" />
        <rect x="585" y="228" width="420" height="7" rx="3" fill="#c8782c" />
        {Array.from({ length: 11 }).map((_, i) => (
          <rect key={i} x={590 + i * 40} y="196" width="11" height="64" rx="3" fill="#a85a1a" />
        ))}

        {/* Flores */}
        <Flor x={30} y={240} color="#ff8fab" />
        <Flor x={95} y={243} color="#fff" />
        <Flor x={150} y={240} color="#ffb74d" />
        <Flor x={330} y={241} color="#ff8fab" />
        <Flor x={420} y={243} color="#fff" />
        <Flor x={500} y={240} color="#ffb74d" />
        <Flor x={565} y={243} color="#ff8fab" />

        {/* Pollito saliendo del cascarón */}
        <g transform="translate(250 224)">
          <g className="nb-anim nb-salto" style={{ animationTimingFunction: 'ease-in-out' }}>
            <circle r="13" fill="#ffe066" />
            <path d="M-13 -1 Q-20 4 -12 8Z" fill="#ffd23f" />
            <path d="M13 -1 Q20 4 12 8Z" fill="#ffd23f" />
            <path d="M-3 -1 L3 -1 L0 4Z" fill="#ff9800" />
            <circle cx="-5" cy="-5" r="2" fill="#222" />
            <circle cx="5" cy="-5" r="2" fill="#222" />
            <path d="M-2 -13 Q0 -20 2 -13Z" fill="#ffd23f" />
          </g>
        </g>
        <g transform="translate(250 236)">
          <path
            d="M-14 0 L-9 -5 L-5 0 L0 -6 L5 0 L9 -5 L14 0 Q14 13 0 13 Q-14 13 -14 0Z"
            fill="#fff"
            stroke="#e0e0e0"
            strokeWidth="1.2"
          />
        </g>
      </svg>

      {/* En modo oscuro se apaga la escena */}
      <div className="pointer-events-none absolute inset-0 hidden dark:block bg-black/40" />

      {/* Letrero de madera */}
      <div className="relative z-10">
        <div
          className="nb-anim nb-columpio relative rounded-2xl px-6 py-4 shadow-lg"
          style={{
            transformOrigin: 'top center',
            animationDuration: '5s',
            background:
              'repeating-linear-gradient(90deg, rgba(0,0,0,.06) 0 2px, transparent 2px 16px), linear-gradient(180deg, #dca861 0%, #b97a3a 100%)',
            border: '4px solid #8a5524',
          }}
        >
          <span className="absolute -top-7 left-8 w-[3px] h-7 rounded bg-[#6b4423]" />
          <span className="absolute -top-7 right-8 w-[3px] h-7 rounded bg-[#6b4423]" />
          <span className="absolute top-1.5 left-1.5 w-2 h-2 rounded-full bg-[#6b4423]/70" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#6b4423]/70" />

          <h1 className="font-display font-extrabold text-4xl sm:text-5xl text-[#4a2a0c] flex items-center gap-2 drop-shadow-[0_1px_0_rgba(255,255,255,.35)]">
            Nacimientos
            <PawPrint className="w-8 h-8" />
          </h1>
          <p
            className="mt-1 text-lg text-[#5b3410]"
            style={{ fontFamily: "'Caveat', 'Segoe Script', cursive" }}
          >
            Animales nacidos en la finca y sus progenitores ♥
          </p>
        </div>
      </div>

      {/* Contador */}
      <div className="relative z-10 rounded-3xl bg-white/95 dark:bg-white/10 px-5 py-3 shadow-lg flex items-center gap-3">
        <span className="nb-anim nb-bob text-4xl" style={{ display: 'inline-block' }}>
          🐣
        </span>
        <p className="text-sm font-semibold leading-4 text-marron">
          Nacimientos
          <br />
          registrados
        </p>
        <p className="font-display font-extrabold text-6xl leading-none text-marron">
          {cargando ? '…' : mostrado}
        </p>
        <span className="text-2xl -ml-1 self-start">✨</span>
      </div>
    </section>
  )
}