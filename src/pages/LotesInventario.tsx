import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, CalendarCheck, CalendarClock, CalendarX, Pencil, Trash2 } from 'lucide-react'
import { api } from '../api'
import { hoyLocal } from '../fechas'
import { aLista } from '../animalesLista'
import { puede } from '../permisos'
import Modal from '../components/Modal'
import BannerGranja from '../components/BannerGranja'
import { PieGranja } from '../components/BannerAlimentacion'

const campo =
  'w-full border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-bosque/40'

const selector =
  'rounded-full border border-black/5 bg-white shadow-sm px-4 py-3 font-semibold text-marron focus:outline-none focus:ring-2 focus:ring-bosque/40'

const fechaDia = (f: string | null | undefined) =>
  f ? new Date(f).toLocaleDateString('es-CO', { timeZone: 'UTC' }) : '—'

const pesos = (n: number) =>
  n.toLocaleString('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })

// Días que faltan para vencer (negativo = ya venció)
const diasPara = (iso: string) => {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number)
  const [hy, hm, hd] = hoyLocal().split('-').map(Number)
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(hy, hm - 1, hd)) / 86400000)
}

function Ficha({
  icono: Icono,
  fondo,
  titulo,
  valor,
  colorValor = 'text-marron',
}: {
  icono: React.ComponentType<{ className?: string }>
  fondo: string
  titulo: string
  valor: string
  colorValor?: string
}) {
  return (
    <div className="relative rounded-2xl bg-white shadow-sm p-4 flex items-center gap-4">
      <span className={`w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 ${fondo}`}>
        <Icono className="w-8 h-8" />
      </span>
      <div>
        <p className="font-semibold text-marron">{titulo}</p>
        <p className={`font-display font-extrabold text-4xl leading-9 ${colorValor}`}>{valor}</p>
      </div>
      <span className="pointer-events-none absolute top-4 right-5 w-4 h-1 rounded bg-bosque/60 rotate-[-55deg]" />
      <span className="pointer-events-none absolute top-7 right-4 w-4 h-1 rounded bg-bosque/60 rotate-[20deg]" />
    </div>
  )
}

export default function LotesInventario() {
  const puedeEditar = puede('registros.editar')
  const puedeEliminar = puede('registros.eliminar')

  const [lotes, setLotes] = useState<any[]>([])
  const [insumos, setInsumos] = useState<any[]>([])
  const [insumoFiltro, setInsumoFiltro] = useState('')
  const [soloPorVencer, setSoloPorVencer] = useState(false)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')

  const [abierto, setAbierto] = useState(false)
  const [editandoId, setEditandoId] = useState<number | null>(null)
  const [insumoId, setInsumoId] = useState('')
  const [numero, setNumero] = useState('')
  const [vence, setVence] = useState('')
  const [cantidad, setCantidad] = useState('')
  const [costo, setCosto] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [errorForm, setErrorForm] = useState('')

  const cargar = useCallback(async () => {
    const [l, i] = await Promise.allSettled([
      api.get('/lotes-inventario', {
        params: {
          insumo_id: insumoFiltro || undefined,
          vence_en_dias: soloPorVencer ? 30 : undefined,
        },
      }),
      api.get('/bodega'),
    ])
    if (l.status === 'fulfilled') {
      setLotes(aLista(l.value.data))
      setError('')
    } else {
      setError('No se pudieron cargar los lotes de inventario')
    }
    setInsumos(i.status === 'fulfilled' ? aLista(i.value.data) : [])
  }, [insumoFiltro, soloPorVencer])

  useEffect(() => {
    setCargando(true)
    cargar().finally(() => setCargando(false))
  }, [cargar])

  const insumoDe = (l: any) => insumos.find((i) => i.id === l.insumo_id) ?? null

  const abrirForm = (l?: any) => {
    setErrorForm('')
    setEditandoId(l?.id ?? null)
    setInsumoId(l ? String(l.insumo_id) : insumoFiltro)
    setNumero(l?.numero_lote ?? '')
    setVence(l?.fecha_vencimiento ? String(l.fecha_vencimiento).slice(0, 10) : '')
    setCantidad(l ? String(Number(l.cantidad_disponible)) : '')
    setCosto(l ? String(Number(l.costo_unitario)) : '')
    setAbierto(true)
  }

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorForm('')
    setGuardando(true)
    try {
      if (editandoId) {
        await api.put(`/lotes-inventario/${editandoId}`, {
          numero_lote: numero.trim() || undefined,
          fecha_vencimiento: vence,
          cantidad_disponible: Number(cantidad),
          costo_unitario: Number(costo),
        })
      } else {
        await api.post('/lotes-inventario', {
          insumo_id: Number(insumoId),
          numero_lote: numero.trim() || undefined,
          fecha_vencimiento: vence,
          cantidad_disponible: Number(cantidad),
          costo_unitario: Number(costo),
        })
      }
      setAbierto(false)
      await cargar()
      setAviso(editandoId ? 'Lote actualizado.' : 'Lote creado.')
    } catch (err: any) {
      setErrorForm(err.response?.data?.error?.message ?? 'No se pudo guardar el lote')
    } finally {
      setGuardando(false)
    }
  }

  const eliminar = async (l: any) => {
    if (!window.confirm('¿Eliminar este lote de inventario? No se puede deshacer.')) return
    setError('')
    setAviso('')
    try {
      await api.delete(`/lotes-inventario/${l.id}`)
      await cargar()
      setAviso('Lote eliminado.')
    } catch (err: any) {
      setError(err.response?.data?.error?.message ?? 'No se pudo eliminar el lote')
    }
  }

  const vencidos = lotes.filter((l) => diasPara(l.fecha_vencimiento) < 0).length
  const porVencer = lotes.filter((l) => {
    const d = diasPara(l.fecha_vencimiento)
    return d >= 0 && d <= 30
  }).length
  const vigentes = lotes.length - vencidos - porVencer

  const estadoDe = (d: number) =>
    d < 0
      ? { texto: 'Vencido', clase: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-200' }
      : d <= 30
        ? {
            texto: 'Por vencer',
            clase: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200',
          }
        : { texto: 'Vigente', clase: 'bg-menta text-bosque-oscuro' }

  const botonRedondo = 'w-10 h-10 rounded-full flex items-center justify-center transition'
  const conAcciones = puedeEditar || puedeEliminar

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-5">
      <Link
        to="/inventario"
        className="inline-flex items-center gap-1 text-sm font-semibold text-bosque hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        Inventario
      </Link>

      <BannerGranja
        titulo="Vencimientos"
        subtitulo="Fechas de vencimiento y costo de cada compra"
        accionTexto={puedeEditar ? 'Nuevo lote' : undefined}
        onAccion={puedeEditar ? () => abrirForm() : undefined}
      />

      {error && <p className="text-red-600">{error}</p>}
      {aviso && <p className="text-bosque text-sm">{aviso}</p>}

      {/* Fichas */}
      <section className="grid gap-4 sm:grid-cols-3">
        <Ficha
          icono={CalendarX}
          fondo="bg-red-100 text-red-600 dark:bg-red-900/30"
          titulo="Vencidos"
          valor={cargando ? '…' : String(vencidos)}
          colorValor="text-red-600"
        />
        <Ficha
          icono={CalendarClock}
          fondo="bg-amber-100 text-amber-600 dark:bg-amber-900/30"
          titulo="Vencen en 30 días"
          valor={cargando ? '…' : String(porVencer)}
          colorValor="text-amber-600"
        />
        <Ficha
          icono={CalendarCheck}
          fondo="bg-menta text-bosque"
          titulo="Vigentes"
          valor={cargando ? '…' : String(vigentes)}
        />
      </section>

      {/* Filtros */}
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={insumoFiltro}
          onChange={(e) => setInsumoFiltro(e.target.value)}
          className={selector}
        >
          <option value="">Todos los insumos</option>
          {insumos.map((i) => (
            <option key={i.id} value={i.id}>
              {i.nombre}
            </option>
          ))}
        </select>

        <button
          onClick={() => setSoloPorVencer((v) => !v)}
          className={`rounded-full px-5 py-3 font-semibold shadow-sm transition ${
            soloPorVencer ? 'bg-amber-500 text-white' : 'bg-white text-marron hover:bg-menta'
          }`}
        >
          Solo los que vencen en 30 días o menos
        </button>
      </div>

      {/* Tabla */}
      <div className="rounded-3xl overflow-hidden shadow bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-bosque text-white">
              <tr>
                <th className="px-5 py-4 font-semibold">Insumo</th>
                <th className="px-5 py-4 font-semibold">N.º de lote</th>
                <th className="px-5 py-4 font-semibold">Vencimiento</th>
                <th className="px-5 py-4 font-semibold">Estado</th>
                <th className="px-5 py-4 font-semibold">Disponible</th>
                <th className="px-5 py-4 font-semibold">Costo unitario</th>
                {conAcciones && <th className="px-5 py-4 font-semibold text-right">Acciones</th>}
              </tr>
            </thead>
            <tbody>
              {cargando ? (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-gray-500">
                    Cargando...
                  </td>
                </tr>
              ) : lotes.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-gray-500">
                    No hay lotes de inventario
                  </td>
                </tr>
              ) : (
                lotes.map((l, i) => {
                  const d = diasPara(l.fecha_vencimiento)
                  const ins = insumoDe(l)
                  const est = estadoDe(d)
                  return (
                    <tr
                      key={l.id}
                      className={`border-t border-black/5 hover:bg-menta/40 ${
                        i % 2 === 1 ? 'bg-crema/60' : ''
                      }`}
                    >
                      <td className="px-5 py-3 font-bold text-marron">
                        {l.bodega?.nombre ?? ins?.nombre ?? `Insumo #${l.insumo_id}`}
                      </td>
                      <td className="px-5 py-3 text-sm">{l.numero_lote ?? '—'}</td>
                      <td className="px-5 py-3 text-sm">
                        <span
                          className={
                            d < 0
                              ? 'text-red-600 font-semibold'
                              : d <= 30
                                ? 'text-amber-600 font-semibold'
                                : 'text-marron'
                          }
                        >
                          {fechaDia(l.fecha_vencimiento)}
                        </span>
                        <span className="block text-xs text-gray-500">
                          {d < 0
                            ? `Venció hace ${-d} ${-d === 1 ? 'día' : 'días'}`
                            : d === 0
                              ? 'Vence hoy'
                              : `En ${d} ${d === 1 ? 'día' : 'días'}`}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <span
                          translate="no"
                          className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-bold ${est.clase}`}
                        >
                          {est.texto}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-sm font-semibold text-marron">
                        {Number(l.cantidad_disponible)} {ins?.unidad_medida ?? ''}
                      </td>
                      <td className="px-5 py-3 text-sm">{pesos(Number(l.costo_unitario))}</td>
                      {conAcciones && (
                        <td className="px-5 py-3">
                          <div className="flex justify-end gap-2">
                            {puedeEditar && (
                              <button
                                onClick={() => abrirForm(l)}
                                title="Editar"
                                className={`${botonRedondo} bg-menta text-bosque hover:brightness-95`}
                              >
                                <Pencil className="w-5 h-5" />
                              </button>
                            )}
                            {puedeEliminar && (
                              <button
                                onClick={() => eliminar(l)}
                                title="Eliminar"
                                className={`${botonRedondo} bg-pink-100 dark:bg-pink-900/30 text-red-600 hover:bg-pink-200`}
                              >
                                <Trash2 className="w-5 h-5" />
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pie sin letrero, como en el diseño */}
      <div className="[&_.z-10]:hidden">
        <PieGranja />
      </div>

      {abierto && (
        <Modal
          titulo={editandoId ? 'Editar lote' : 'Nuevo lote de inventario'}
          onCerrar={() => setAbierto(false)}
        >
          <form onSubmit={guardar} className="space-y-4">
            {!editandoId && (
              <div>
                <label className="block text-sm text-gray-600 mb-1">Insumo</label>
                <select
                  value={insumoId}
                  onChange={(e) => setInsumoId(e.target.value)}
                  required
                  className={campo}
                >
                  <option value="">Selecciona un insumo</option>
                  {insumos.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.nombre}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className="block text-sm text-gray-600 mb-1">Número de lote (opcional)</label>
              <input
                value={numero}
                onChange={(e) => setNumero(e.target.value)}
                maxLength={50}
                className={campo}
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Fecha de vencimiento</label>
              <input
                type="date"
                value={vence}
                onChange={(e) => setVence(e.target.value)}
                required
                className={campo}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Cantidad disponible</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={cantidad}
                  onChange={(e) => setCantidad(e.target.value)}
                  required
                  className={campo}
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Costo unitario</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={costo}
                  onChange={(e) => setCosto(e.target.value)}
                  required
                  className={campo}
                />
              </div>
            </div>
            <p className="text-xs text-gray-500">
              Este lote no mueve el stock del insumo: las entradas y salidas se registran en Inventario.
            </p>
            {errorForm && <p className="text-red-600 text-sm">{errorForm}</p>}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setAbierto(false)}
                className="flex-1 border border-gray-300 rounded-lg py-2"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardando}
                className="flex-1 bg-bosque hover:bg-bosque-oscuro text-white font-semibold rounded-lg py-2 disabled:opacity-50"
              >
                {guardando ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}