import { PawPrint } from 'lucide-react'

const CSS = `
@keyframes ca-bob { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-6px) } }
@keyframes ca-nube { from { transform: translateX(-200px) } to { transform: translateX(1300px) } }
@keyframes ca-rayos { to { transform: rotate(360deg) } }
@keyframes ca-corazon {
  0% { transform: translateY(8px) scale(.6); opacity: 0 }
  25% { opacity: 1 }
  100% { transform: translateY(-34px) scale(1); opacity: 0 }
}
@keyframes ca-brillo { 0%,100% { opacity: .15; transform: scale(.6) } 50% { opacity: 1; transform: scale(1.1) } }
.ca-anim { animation-iteration-count: infinite; animation-timing-function: ease-in-out; }
.ca-centro { transform-box: fill-box; transform-origin: center; }
.ca-bob { animation-name: ca-bob; animation-duration: 2.6s; }
.ca-corazon { animation-name: ca-corazon; }
.ca-brillo { animation-name: ca-brillo; animation-duration: 2.4s; }
@media (prefers-reduced-motion: reduce) { .ca-anim { animation: none !important } }
`

const MADERA =
  'repeating-linear-gradient(90deg, rgba(0,0,0,.06) 0 2px, transparent 2px 16px), linear-gradient(180deg, #dca861 0%, #b97a3a 100%)'

function Nube({ y, dur, delay }: { y: number; dur: string; delay: string }) {
  return (
    <g transform={`translate(0 ${y})`}>
      <g
        className="ca-anim"
        style={{
          animationName: 'ca-nube',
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
        className="ca-anim ca-centro ca-corazon"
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
      <g className="ca-anim ca-centro ca-brillo" style={{ animationDelay: delay }}>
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
          cx={Math.cos((a * Math.PI) / 180) * 5}
          cy={Math.sin((a * Math.PI) / 180) * 5}
          r="3.6"
          fill={color}
        />
      ))}
      <circle r="3" fill="#ffd54f" />
    </g>
  )
}

export default function BannerCatalogos() {
  return (
    <section className="relative rounded-3xl overflow-hidden shadow-sm min-h-[250px] flex items-start p-6 sm:p-8">
      <style>{CSS}</style>

      <svg
        className="absolute inset-0 w-full h-full"
        viewBox="0 0 1000 250"
        preserveAspectRatio="xMaxYMax slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="ca-cielo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8fd3f4" />
            <stop offset="0.6" stopColor="#d9f1fb" />
            <stop offset="1" stopColor="#eaf6d3" />
          </linearGradient>
        </defs>
        <rect width="1000" height="250" fill="url(#ca-cielo)" />

        {/* Sol sonriente */}
        <g transform="translate(540 66)">
          <g
            className="ca-anim ca-centro"
            style={{ animationName: 'ca-rayos', animationDuration: '40s', animationTimingFunction: 'linear' }}
          >
            {Array.from({ length: 12 }).map((_, i) => (
              <rect
                key={i}
                x="-3"
                y="-50"
                width="6"
                height="14"
                rx="3"
                fill="#ffd54f"
                transform={`rotate(${i * 30})`}
              />
            ))}
          </g>
          <circle r="30" fill="#ffe082" />
          <circle r="24" fill="#ffd54f" />
          <circle cx="-9" cy="-4" r="2.6" fill="#8a5524" />
          <circle cx="9" cy="-4" r="2.6" fill="#8a5524" />
          <path d="M-10 6 Q0 16 10 6" stroke="#8a5524" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <ellipse cx="-15" cy="5" rx="4" ry="2.6" fill="#ffab91" opacity=".7" />
          <ellipse cx="15" cy="5" rx="4" ry="2.6" fill="#ffab91" opacity=".7" />
        </g>

        <Nube y={40} dur="95s" delay="-30s" />
        <Nube y={96} dur="125s" delay="-75s" />
        <Nube y={20} dur="150s" delay="-110s" />

        <Brillo x={440} y={36} delay="0s" />
        <Brillo x={690} y={30} delay="0.9s" />
        <Brillo x={850} y={84} delay="1.7s" />

        {/* Lomas */}
        <path d="M0 176 Q160 124 340 172 T660 162 T1000 150 V250 H0Z" fill="#bfe08f" />
        <path d="M0 220 Q190 184 420 218 T820 208 T1000 198 V250 H0Z" fill="#9fd06a" />
        <rect x="0" y="232" width="1000" height="18" fill="#7fb546" />

        {/* Vaca detrás de la cerca */}
        <g transform="translate(780 150) scale(.95)">
          <g className="ca-anim ca-bob">
            <ellipse cx="10" cy="48" rx="62" ry="38" fill="#fff" />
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

        {/* Cerdo detrás de la cerca */}
        <g transform="translate(925 160) scale(.85)">
          <g className="ca-anim ca-bob" style={{ animationDelay: '0.8s' }}>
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

        <Corazon x={848} y={96} delay="0s" />
        <Corazon x={960} y={104} delay="1.5s" />

        {/* Cerca */}
        <rect x="640" y="200" width="370" height="7" rx="3" fill="#c8782c" />
        <rect x="640" y="220" width="370" height="7" rx="3" fill="#c8782c" />
        {Array.from({ length: 10 }).map((_, i) => (
          <rect key={i} x={646 + i * 38} y="190" width="11" height="60" rx="3" fill="#a85a1a" />
        ))}

        <Flor x={70} y={234} color="#fff" />
        <Flor x={300} y={236} color="#fff" />
        <Flor x={470} y={234} color="#ffb74d" />
        <Flor x={600} y={236} color="#fff" />
        <Flor x={985} y={232} color="#fff" />
      </svg>

      <div className="pointer-events-none absolute inset-0 hidden dark:block bg-black/40" />

      {/* Letrero sobre dos postes */}
      <div className="relative z-10 mb-16">
        <div
          className="relative rounded-2xl px-6 py-4 shadow-lg -rotate-2"
          style={{ background: MADERA, border: '4px solid #8a5524' }}
        >
          <span className="absolute top-2 left-2 w-2.5 h-2.5 rounded-full bg-[#6b4423]" />
          <h1 className="font-display font-extrabold text-4xl sm:text-5xl text-[#4a2a0c] flex items-center gap-3 drop-shadow-[0_1px_0_rgba(255,255,255,.35)]">
            Catálogos
            <PawPrint className="w-9 h-9" />
          </h1>
          <p
            className="mt-1 text-lg text-[#5b3410]"
            style={{ fontFamily: "'Caveat', 'Segoe Script', cursive" }}
          >
            Listas que usan los animales y el inventario ♥
          </p>
        </div>
        <span className="absolute top-full -mt-1 left-10 w-3 h-24 rounded-b bg-[#8a5524]" />
        <span className="absolute top-full -mt-1 right-10 w-3 h-24 rounded-b bg-[#8a5524]" />
      </div>
    </section>
  )
}