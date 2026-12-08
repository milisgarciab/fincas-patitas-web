import type { ComponentType } from 'react'

interface Props {
  icono: ComponentType<{ className?: string }>
  fondo: string
  titulo: string
  valor: string
  colorValor?: string
  /** Clases del título (por defecto, el tamaño pequeño de Usuarios y Bodega) */
  tituloClase?: string
  /** Icono en círculo (Usuarios) en vez de cuadrado redondeado (Bodega) */
  redonda?: boolean
  /** Hojitas decorativas en la esquina */
  adorno?: boolean
}

export default function FichaResumen({
  icono: Icono,
  fondo,
  titulo,
  valor,
  colorValor = 'text-marron',
  tituloClase = 'text-sm font-semibold text-marron/80',
  redonda = false,
  adorno = false,
}: Props) {
  return (
    <div
      className={`relative rounded-2xl bg-white shadow-sm p-4 flex items-center ${
        redonda ? 'gap-3' : 'gap-4'
      }`}
    >
      <span
        className={`flex items-center justify-center shrink-0 ${
          redonda ? 'w-14 h-14 rounded-full' : 'w-16 h-16 rounded-2xl'
        } ${fondo}`}
      >
        <Icono className={redonda ? 'w-7 h-7' : 'w-8 h-8'} />
      </span>
      <div>
        {/* translate="no" evita que el traductor cambie las palabras */}
        <p translate="no" className={tituloClase}>
          {titulo}
        </p>
        <p className={`font-display font-extrabold text-4xl leading-9 ${colorValor}`}>{valor}</p>
      </div>
      {adorno && (
        <>
          <span className="pointer-events-none absolute top-4 right-5 w-4 h-1 rounded bg-bosque/60 rotate-[-55deg]" />
          <span className="pointer-events-none absolute top-7 right-4 w-4 h-1 rounded bg-bosque/60 rotate-[20deg]" />
        </>
      )}
    </div>
  )
}