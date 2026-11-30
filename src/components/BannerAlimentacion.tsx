import { PawPrint, Plus } from 'lucide-react'
import { CerdoSentado, GallinaCuerpo } from './AnimalesGranja'
import {
  Brillo,
  CSS_ESCENA,
  Corazon,
  Escena,
  Flor,
  Grano,
  LetreroMadera,
  MADERA,
  VacaYCerdo,
} from './EscenaGranja'
import { useContador } from '../useContador'

function Ficha({ icono, titulo, valor }: { icono: string; titulo: string; valor: React.ReactNode }) {
  return (
    <div className="relative z-10 rounded-3xl bg-white/95 dark:bg-white/10 px-5 py-3 shadow-lg text-center min-w-28">
      <span className="eg-anim eg-bob text-4xl inline-block">{icono}</span>
      <p className="text-sm font-bold text-marron">{titulo}</p>
      <p className="font-display font-extrabold text-5xl leading-none text-marron">{valor}</p>
    </div>
  )
}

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
      <Escena
        id="al"
        alto={270}
        sol={[560, 60]}
        brillos={[
          [470, 40],
          [700, 28],
          [900, 90],
          [620, 120],
        ]}
        cerca={[690, 320]}
        flores={[
          [30, '#ff8fab'],
          [100, '#fff'],
          [330, '#ffb74d'],
          [430, '#ff8fab'],
          [560, '#fff'],
        ]}
        corazones={[
          [880, 110],
          [965, 118],
        ]}
      >
        <VacaYCerdo alto={270} vacaX={715} cerdoX={862} />
        {/* Granos cayendo hacia la vaca */}
        {[
          [770, 92],
          [792, 86],
          [812, 94],
          [832, 88],
          [782, 90],
        ].map(([x, y], i) => (
          <Grano key={x} x={x} y={y} delay={`${i * 0.6}s`} />
        ))}
      </Escena>

      <LetreroMadera titulo="Alimentación" subtitulo="¿Qué y cuánto viene cada animal?" />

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
      <style>{CSS_ESCENA}</style>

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