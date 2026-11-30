import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { api } from '../api'
import { hoyLocal } from '../fechas'
import { aLista } from '../animalesLista'
import BannerGranja from '../components/BannerGranja'
import { PieGranja } from '../components/BannerAlimentacion'

// Día local YYYY-MM-DD de un registro
const dia = (iso: string | null | undefined) => {
  if (!iso) return ''
  const d = new Date(iso)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

const num = (v: unknown) => Number(v) || 0
const fmt = (n: number, dec = 0) => n.toLocaleString('es-CO', { maximumFractionDigits: dec })

function Dato({ titulo, valor }: { titulo: string; valor: string }) {
  return (
    <div className="rounded-2xl bg-menta px-4 py-3">
      <p className="text-sm font-bold text-bosque">{titulo}</p>
      <p className="font-display font-extrabold text-3xl text-marron">{valor}</p>
    </div>
  )
}

function Tarjeta({
  ruta,
  emoji,
  titulo,
  texto,
  datos,
}: {
  ruta: string
  emoji: string
  titulo: string
  texto: string
  datos: { titulo: string; valor: string }[]
}) {
  return (
    <div className="relative rounded-3xl bg-white shadow-sm hover:shadow-md transition p-6 space-y-5">
      {/* Destellos */}
      <span className="pointer-events-none absolute top-5 left-24 w-4 h-1 rounded bg-amber-400 rotate-[-50deg]" />
      <span className="pointer-events-none absolute top-8 left-28 w-4 h-1 rounded bg-amber-400 rotate-[-15deg]" />
      <span className="pointer-events-none absolute top-6 right-6 w-4 h-1 rounded bg-bosque/60 rotate-[-55deg]" />
      <span className="pointer-events-none absolute top-10 right-4 w-4 h-1 rounded bg-bosque/60 rotate-[20deg]" />

      <div className="flex items-center gap-4">
        <span className="w-20 h-20 rounded-full bg-menta flex items-center justify-center text-5xl shrink-0">
          {emoji}
        </span>
        <div>
          <h2 className="font-display font-extrabold text-3xl text-marron">{titulo}</h2>
          <p className="text-gray-500">{texto}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {datos.map((d) => (
          <Dato key={d.titulo} titulo={d.titulo} valor={d.valor} />
        ))}
      </div>

      <Link
        to={ruta}
        className="inline-flex items-center gap-2 font-bold text-bosque hover:underline"
      >
        Entrar <ArrowRight className="w-5 h-5" />
      </Link>
    </div>
  )
}

export default function Produccion() {
  const [leche, setLeche] = useState<any[] | null>(null)
  const [huevos, setHuevos] = useState<any[] | null>(null)

  useEffect(() => {
    api
      .get('/produccion-leche')
      .then((r) => setLeche(aLista(r.data).filter((x: any) => !x.eliminado_en)))
      .catch(() => setLeche(null))
    api
      .get('/produccion-huevos')
      .then((r) => setHuevos(aLista(r.data).filter((x: any) => !x.eliminado_en)))
      .catch(() => setHuevos(null))
  }, [])

  const hoy = hoyLocal()

  const datosLeche = leche
    ? [
        { titulo: 'Total', valor: `${fmt(leche.reduce((s, r) => s + num(r.litros), 0), 1)} L` },
        {
          titulo: 'Hoy',
          valor: `${fmt(
            leche.filter((r) => dia(r.registrado_en) === hoy).reduce((s, r) => s + num(r.litros), 0),
            1,
          )} L`,
        },
        { titulo: 'Registros', valor: fmt(leche.length) },
      ]
    : [
        { titulo: 'Total', valor: '—' },
        { titulo: 'Hoy', valor: '—' },
        { titulo: 'Registros', valor: '—' },
      ]

  const datosHuevos = huevos
    ? [
        { titulo: 'Total', valor: fmt(huevos.reduce((s, r) => s + num(r.cantidad), 0)) },
        {
          titulo: 'Hoy',
          valor: fmt(
            huevos.filter((r) => dia(r.registrado_en) === hoy).reduce((s, r) => s + num(r.cantidad), 0),
          ),
        },
        { titulo: 'Rotos', valor: fmt(huevos.reduce((s, r) => s + num(r.cantidad_rotos), 0)) },
      ]
    : [
        { titulo: 'Total', valor: '—' },
        { titulo: 'Hoy', valor: '—' },
        { titulo: 'Rotos', valor: '—' },
      ]

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-5">
      <BannerGranja
        titulo="Producción"
        subtitulo="Elige qué producción quieres revisar o registrar."
      />

      <section className="grid gap-5 md:grid-cols-2">
        <Tarjeta
          ruta="/produccion/leche"
          emoji="🥛"
          titulo="Leche"
          texto="Ordeños por animal o por lote"
          datos={datosLeche}
        />
        <Tarjeta
          ruta="/produccion/huevos"
          emoji="🥚"
          titulo="Huevos"
          texto="Recolección y huevos rotos"
          datos={datosHuevos}
        />
      </section>

      <PieGranja texto="Producimos con cariño, día a día" />
    </div>
  )
}