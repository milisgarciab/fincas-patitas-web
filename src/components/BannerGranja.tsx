import { PawPrint, Plus } from 'lucide-react'
import Colinas from './Colinas'
import Letrero from './Letrero'
import { CerdoAsomado, VacaAsomada } from './AnimalesGranja'

interface Props {
  titulo: string
  subtitulo: string
  accionTexto?: string
  onAccion?: () => void
}

function Sol() {
  return (
    <svg viewBox="0 0 120 120" className="w-24 h-24 sm:w-28 sm:h-28" aria-hidden>
      <g stroke="#FFC93C" strokeWidth="6" strokeLinecap="round">
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * 30 * Math.PI) / 180
          return (
            <line
              key={i}
              x1={60 + Math.cos(a) * 44}
              y1={60 + Math.sin(a) * 44}
              x2={60 + Math.cos(a) * 56}
              y2={60 + Math.sin(a) * 56}
            />
          )
        })}
      </g>
      <circle cx="60" cy="60" r="34" fill="#FFD04D" />
      <circle cx="49" cy="56" r="3.4" fill="#8a5524" />
      <circle cx="71" cy="56" r="3.4" fill="#8a5524" />
      <path
        d="M48 68 Q60 80 72 68"
        stroke="#8a5524"
        strokeWidth="3.4"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  )
}

function Nube({ className = '' }: { className?: string }) {
  return (
    <div className={`absolute ${className}`} aria-hidden>
      <div className="relative w-24 h-10">
        <span className="absolute bottom-0 left-0 w-24 h-7 rounded-full bg-white/90" />
        <span className="absolute bottom-3 left-4 w-10 h-10 rounded-full bg-white/90" />
        <span className="absolute bottom-3 left-10 w-12 h-12 rounded-full bg-white/90" />
      </div>
    </div>
  )
}

function Cerca() {
  return (
    <svg
      className="absolute right-0 bottom-3 hidden md:block w-[520px] h-14 z-[2]"
      viewBox="0 0 520 56"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <rect x="0" y="12" width="520" height="8" rx="4" fill="#c8782c" />
      <rect x="0" y="34" width="520" height="8" rx="4" fill="#c8782c" />
      {Array.from({ length: 13 }, (_, i) => (
        <g key={i}>
          <rect x={8 + i * 40} y="2" width="14" height="54" rx="5" fill="#a85a1a" />
          <rect x={11 + i * 40} y="5" width="4" height="48" rx="2" fill="#d98a45" opacity=".7" />
        </g>
      ))}
    </svg>
  )
}

export default function BannerGranja({ titulo, subtitulo, accionTexto, onAccion }: Props) {
  return (
    <section
      className="relative overflow-hidden rounded-3xl shadow-sm min-h-[270px] sm:min-h-[310px]"
      style={{ background: 'linear-gradient(180deg,#8FD0F2 0%,#C9ECFB 62%,#E6F6D2 100%)' }}
    >
      <Nube className="top-6 left-[6%]" />
      <Nube className="top-12 left-[58%] scale-75" />

      {/* El sol va a la derecha del letrero y solo en pantallas anchas */}
      <div className="absolute top-4 right-[38%] hidden lg:block">
        <Sol />
      </div>

      <div className="absolute inset-x-0 bottom-0 h-28 pointer-events-none">
        <Colinas />
      </div>

      <span className="absolute bottom-4 left-[46%] text-3xl hidden md:block" aria-hidden>
        🌼
      </span>
      <span className="absolute bottom-5 left-4 text-2xl" aria-hidden>
        🌼
      </span>
      <span className="absolute bottom-3 right-3 text-2xl z-[3]" aria-hidden>
        🌸
      </span>

      {/* Animales asomados por la cerca */}
      <div
        className="absolute right-6 bottom-[34px] hidden md:flex items-end z-[1] pointer-events-none"
        aria-hidden
      >
        <VacaAsomada className="ag-bob w-44 h-44" />
        <CerdoAsomado className="ag-bob w-40 h-40 -ml-3" style={{ animationDelay: '0.7s' }} />
      </div>
      <span className="absolute right-[26%] bottom-[190px] text-xl hidden md:block" aria-hidden>
        💗
      </span>
      <span className="absolute right-[7%] bottom-[170px] text-lg hidden md:block" aria-hidden>
        💗
      </span>
      <Cerca />

      {/* El letrero cuelga desde arriba con un margen fijo: no se recorta */}
      <Letrero className="absolute left-5 sm:left-8 top-8 max-w-[78%] sm:max-w-[52%]">
        <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-[#6B3A1E] leading-none flex items-center gap-2">
          {titulo}
          <PawPrint className="w-7 h-7 sm:w-9 sm:h-9 shrink-0" />
        </h1>
        <p
          className="mt-1 text-xl sm:text-2xl text-[#6B3A1E]/80 -rotate-2 origin-left"
          style={{ fontFamily: "'Caveat', 'Segoe Script', cursive" }}
        >
          {subtitulo} ♥
        </p>
      </Letrero>

      {accionTexto && onAccion && (
        <button
          onClick={onAccion}
          className="absolute top-4 right-4 z-10 inline-flex items-center gap-2 rounded-full bg-bosque hover:bg-bosque-oscuro text-white font-display font-bold text-lg sm:text-xl px-5 py-2.5 border-2 border-white shadow-lg"
        >
          <Plus className="w-5 h-5" />
          {accionTexto}
        </button>
      )}
    </section>
  )
}