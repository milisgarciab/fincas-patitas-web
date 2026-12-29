import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarClock, HeartPulse, Package } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { api } from '../api'
import { hoyLocal } from '../fechas'

interface Aviso {
  id: string
  titulo: string
  detalle: string
  ruta: string
  icono: LucideIcon
}

const DIAS_AVISO = 30
const MAX_POR_TIPO = 5
const CADA_MS = 5 * 60 * 1000

const lista = (r: PromiseSettledResult<{ data: any }>): any[] =>
  r.status === 'fulfilled'
    ? Array.isArray(r.value.data)
      ? r.value.data
      : (r.value.data?.data ?? [])
    : []

// Milisegundos de un día YYYY-MM-DD, para comparar días sin lío de horas
const aMs = (iso: string) => {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}

const plural = (n: number, palabra: string) => `${n} ${palabra}${n === 1 ? '' : 's'}`

function Campana3D() {
  return (
    <svg
      className="w-7 h-7"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="campana-frente" x1="7" y1="5" x2="25" y2="27" gradientUnits="userSpaceOnUse">
          <stop stopColor="#B7D68A" />
          <stop offset="0.48" stopColor="#76A94F" />
          <stop offset="1" stopColor="#3D5F22" />
        </linearGradient>
        <linearGradient id="campana-borde" x1="5" y1="8" x2="27" y2="28" gradientUnits="userSpaceOnUse">
          <stop stopColor="#8DB660" />
          <stop offset="1" stopColor="#2F4A1A" />
        </linearGradient>
        <radialGradient id="campana-brillo" cx="0" cy="0" r="1" gradientTransform="translate(11 9) rotate(55) scale(13 10)" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FBF6EA" stopOpacity="0.95" />
          <stop offset="0.55" stopColor="#E8F0D8" stopOpacity="0.35" />
          <stop offset="1" stopColor="#E8F0D8" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="16" cy="28.2" rx="10" ry="2" fill="#3D5F22" fillOpacity="0.22" />
      <path
        d="M13.2 7.2c0-1.55 1.25-2.8 2.8-2.8s2.8 1.25 2.8 2.8"
        stroke="url(#campana-borde)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M16 7.5c-5.2 0-8.7 4.1-8.9 10.2-.1 3.2-1.25 5.15-3.15 6.35-.75.48-.43 1.65.48 1.65h23.14c.91 0 1.23-1.17.48-1.65-1.9-1.2-3.05-3.15-3.15-6.35C24.7 11.6 21.2 7.5 16 7.5Z"
        fill="url(#campana-frente)"
        stroke="url(#campana-borde)"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      <ellipse cx="16" cy="25.7" rx="11.7" ry="1.6" fill="#4F7A2B" />
      <ellipse cx="16" cy="25.15" rx="9.7" ry="1.15" fill="#8DB660" />
      <path
        d="M13.1 9.2c-2.9 1.55-4.35 4.45-4.55 8.05-.12 2.25-.7 4.55-1.9 6.15 2.55-1.05 3.55-3.45 3.65-6.55.12-3.5 1.05-6.05 2.8-7.65Z"
        fill="url(#campana-brillo)"
      />
      <circle cx="16" cy="27.1" r="2.25" fill="#3D5F22" />
      <circle cx="15.25" cy="26.35" r="0.75" fill="#B7D68A" />
    </svg>
  )
}

function calcular(insumos: any[], gestaciones: any[], eventos: any[]): Aviso[] {
  const avisos: Aviso[] = []
  const hoy = aMs(hoyLocal())

  // Stock bajo
  const bajos = insumos.filter((i) => i.stock_bajo)
  bajos.slice(0, MAX_POR_TIPO).forEach((i) =>
    avisos.push({
      id: `stock-${i.id}`,
      titulo: `Stock bajo: ${i.nombre}`,
      detalle: `Quedan ${Number(i.stock_actual)} ${i.unidad_medida} (mínimo ${Number(i.stock_minimo)})`,
      ruta: '/bodega',
      icono: Package,
    }),
  )
  if (bajos.length > MAX_POR_TIPO) {
    avisos.push({
      id: 'stock-mas',
      titulo: `y ${bajos.length - MAX_POR_TIPO} insumos más con stock bajo`,
      detalle: 'Revisa el inventario',
      ruta: '/bodega',
      icono: Package,
    })
  }

  // Partos próximos o vencidos
  const partos = gestaciones
    .filter((g) => !g.eliminado_en && g.estado === 'Gestante' && g.fecha_estimada_parto)
    .map((g) => ({ g, dias: Math.round((aMs(g.fecha_estimada_parto) - hoy) / 86400000) }))
    .filter((x) => x.dias <= DIAS_AVISO)
    .sort((a, b) => a.dias - b.dias)
  partos.slice(0, MAX_POR_TIPO).forEach(({ g, dias }) =>
    avisos.push({
      id: `parto-${g.id}`,
      titulo: `Parto próximo: ${g.animales?.nombre ?? `animal #${g.animal_id}`}`,
      detalle:
        dias < 0
          ? `Pasó la fecha estimada hace ${plural(-dias, 'día')}`
          : dias === 0
            ? 'Se espera para hoy'
            : `Se espera en ${plural(dias, 'día')}`,
      ruta: '/reproduccion',
      icono: CalendarClock,
    }),
  )

  // Gestaciones por confirmar
  gestaciones
    .filter((g) => !g.eliminado_en && g.estado === 'Pendiente')
    .slice(0, MAX_POR_TIPO)
    .forEach((g) =>
      avisos.push({
        id: `pendiente-${g.id}`,
        titulo: `Gestación por confirmar: ${g.animales?.nombre ?? `animal #${g.animal_id}`}`,
        detalle: 'Pendiente de confirmación',
        ruta: '/reproduccion',
        icono: CalendarClock,
      }),
    )

  // Casos de salud abiertos
  eventos
    .filter((e) => e.estado === 'Abierto')
    .slice(0, MAX_POR_TIPO)
    .forEach((e) =>
      avisos.push({
        id: `salud-${e.id}`,
        titulo: `Caso abierto: ${e.tipo_evento}`,
        detalle: e.animales?.nombre ?? `Animal #${e.animal_id}`,
        ruta: '/salud',
        icono: HeartPulse,
      }),
    )

  return avisos
}

export default function Notificaciones() {
  const [avisos, setAvisos] = useState<Aviso[]>([])
  const [abierto, setAbierto] = useState(false)

  const cargar = useCallback(async () => {
    const [b, r, s] = await Promise.allSettled([
      api.get('/bodega'),
      api.get('/reproduccion'),
      api.get('/eventos-sanitarios'),
    ])
    setAvisos(calcular(lista(b), lista(r), lista(s)))
  }, [])

  useEffect(() => {
    void cargar()
    const t = setInterval(() => void cargar(), CADA_MS)
    return () => clearInterval(t)
  }, [cargar])

  const alternar = () => {
    if (!abierto) void cargar()
    setAbierto((a) => !a)
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={alternar}
        className="relative p-2 rounded-lg text-marron hover:bg-black/5"
        title="Notificaciones"
        aria-label="Notificaciones"
      >
        <Campana3D />
        {avisos.length > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[11px] font-bold flex items-center justify-center">
            {avisos.length > 9 ? '9+' : avisos.length}
          </span>
        )}
      </button>

      {abierto && (
        <>
          <button
            type="button"
            aria-label="Cerrar notificaciones"
            tabIndex={-1}
            className="fixed inset-0 z-30 cursor-default"
            onClick={() => setAbierto(false)}
          />
          <div className="absolute right-0 top-full mt-2 w-80 max-w-[90vw] bg-white rounded-xl shadow-lg z-40 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100">
              <p className="font-display font-bold text-marron">Notificaciones</p>
            </div>

            <div className="max-h-96 overflow-y-auto">
              {avisos.length === 0 ? (
                <p className="px-4 py-6 text-sm text-center text-gray-500">
                  Todo en orden, no hay avisos.
                </p>
              ) : (
                avisos.map((a) => {
                  const Icono = a.icono
                  return (
                    <Link
                      key={a.id}
                      to={a.ruta}
                      onClick={() => setAbierto(false)}
                      className="flex items-start gap-3 px-4 py-3 hover:bg-crema border-b border-gray-100 last:border-0"
                    >
                      <span className="mt-0.5 w-8 h-8 rounded-full bg-menta flex items-center justify-center shrink-0">
                        <Icono className="w-4 h-4 text-bosque" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-marron">{a.titulo}</span>
                        <span className="block text-xs text-gray-500">{a.detalle}</span>
                      </span>
                    </Link>
                  )
                })
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}