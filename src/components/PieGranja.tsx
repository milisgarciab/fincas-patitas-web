import { PawPrint } from 'lucide-react'
import Colinas from './Colinas'
import Letrero from './Letrero'
import Valla from './Valla'

export default function PieGranja({
  mensaje = 'Cuidamos con amor a nuestros animales',
}: {
  mensaje?: string
}) {
  return (
    <div className="relative mt-8 h-56 overflow-hidden rounded-3xl bg-gradient-to-b from-crema to-menta">
      <div className="absolute inset-x-0 bottom-0 h-32 pointer-events-none opacity-90 dark:opacity-40">
        <Colinas />
      </div>

      <Valla piquetes={5} className="absolute left-4 bottom-6 hidden sm:flex" />
      <span
        className="absolute left-16 sm:left-24 bottom-5 text-[96px] leading-none"
        aria-hidden
      >
        🐔
      </span>

      <Letrero className="absolute left-1/2 bottom-10 -translate-x-[40%] sm:-translate-x-1/3">
        <p className="font-display font-bold text-lg sm:text-2xl text-[#6B3A1E] whitespace-nowrap flex items-center gap-2">
          <PawPrint className="w-5 h-5 sm:w-6 sm:h-6" />
          {mensaje} ♥
        </p>
      </Letrero>

      <span className="absolute bottom-3 right-6 text-3xl" aria-hidden>
        🌸
      </span>
      <span className="absolute bottom-4 right-20 text-2xl" aria-hidden>
        🌼
      </span>
    </div>
  )
}