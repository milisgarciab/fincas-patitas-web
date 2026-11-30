import { GallinaCuerpo } from './AnimalesGranja'
import { Escena, VacaYCerdo, LetreroMadera } from './EscenaGranja'
import { useContador } from '../useContador'

function Pollito() {
  return (
    <>
      <g transform="translate(250 224)">
        <g className="eg-anim eg-salto" style={{ animationTimingFunction: 'ease-in-out' }}>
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
    </>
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
      <Escena
        id="na"
        alto={260}
        sol={[640, 62]}
        brillos={[
          [520, 40],
          [770, 30],
          [940, 62],
          [560, 112],
          [985, 110],
        ]}
        cerca={[585, 420]}
        flores={[
          [30, '#ff8fab'],
          [95, '#fff'],
          [150, '#ffb74d'],
          [330, '#ff8fab'],
          [420, '#fff'],
          [500, '#ffb74d'],
          [565, '#ff8fab'],
        ]}
        corazones={[
          [718, 98],
          [832, 116],
          [952, 124],
        ]}
      >
        <VacaYCerdo alto={260} vacaX={610} cerdoX={866} />
        <g className="eg-anim eg-bob" style={{ animationDelay: '0.4s' }}>
          <GallinaCuerpo x={758} y={108} width={84} height={101} />
        </g>
        <Pollito />
      </Escena>

      <LetreroMadera titulo="Nacimientos" subtitulo="Animales nacidos en la finca y sus progenitores" />

      {/* Contador */}
      <div className="relative z-10 rounded-3xl bg-white/95 dark:bg-white/10 px-5 py-3 shadow-lg flex items-center gap-3">
        <span className="eg-anim eg-bob text-4xl" style={{ display: 'inline-block' }}>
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