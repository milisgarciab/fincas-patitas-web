import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Droplet,
  Egg,
  FileText,
  Layers,
  Pencil,
  Search,
  Settings,
  Trash2,
  User,
} from 'lucide-react'
import { api } from '../api'
import { hoyLocal } from '../fechas'
import { aLista } from '../animalesLista'
import { puede } from '../permisos'
import Modal from '../components/Modal'
import BannerGranja from '../components/BannerGranja'
import { PieGranja } from '../components/BannerAlimentacion'

const campo =
  'w-full border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-bosque/40'

const num = (v: unknown) => Number(v) || 0
const fmt = (n: number) => n.toLocaleString('es-CO')

// Día local YYYY-MM-DD de un registro
const dia = (iso: string | null | undefined) => {
  if (!iso) return ''
  const d = new Date(iso)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

const fechaHora = (f: string | null | undefined) =>
  f ? new Date(f).toLocaleString('es-CO', { dateStyle: 'short', timeStyle: 'short' }) : '—'

// Para el input datetime-local (hora local, sin zona)
const aLocal = (d: Date) => {
  const c = new Date(d)
  c.setMinutes(c.getMinutes() - c.getTimezoneOffset())
  return c.toISOString().slice(0, 16)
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

export default function ProduccionHuevos() {
  const navigate = useNavigate()
  const puedeEditar = puede('registros.editar')
  const puedeEliminar = puede('registros.eliminar')

  const [registros, setRegistros] = useState<any[]>([])
  const [texto, setTexto] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')

  // Edición
  const [editando, setEditando] = useState<any | null>(null)
  const [cantidad, setCantidad] = useState('')
  const [rotos, setRotos] = useState('0')
  const [observaciones, setObservaciones] = useState('')
  const [fechaHoraEdit, setFechaHoraEdit] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [errorForm, setErrorForm] = useState('')

  const cargar = useCallback(
    () =>
      api
        .get('/produccion-huevos')
        .then((r) => {
          setRegistros(aLista(r.data).filter((x: any) => !x.eliminado_en))
          setError('')
        })
        .catch(() => setError('No se pudo cargar la producción de huevos')),
    [],
  )

  useEffect(() => {
    cargar().finally(() => setCargando(false))
  }, [cargar])

  const hoy = hoyLocal()
  const total = registros.reduce((s, r) => s + num(r.cantidad), 0)
  const deHoy = registros
    .filter((r) => dia(r.registrado_en) === hoy)
    .reduce((s, r) => s + num(r.cantidad), 0)
  const totalRotos = registros.reduce((s, r) => s + num(r.cantidad_rotos), 0)

  const nombreOrigen = (r: any) =>
    r.animales
      ? `${r.animales.nombre ?? 'Sin nombre'} (${r.animales.codigo})`
      : r.lotes_animales
        ? r.lotes_animales.nombre
        : r.animal_id
          ? `Animal #${r.animal_id}`
          : r.lote_id
            ? `Lote #${r.lote_id}`
            : '—'

  const visibles = registros
    .filter((r) => {
      const q = texto.trim().toLowerCase()
      if (!q) return true
      return (
        nombreOrigen(r).toLowerCase().includes(q) ||
        (r.observaciones ?? '').toLowerCase().includes(q) ||
        (r.jornada ?? '').toLowerCase().includes(q)
      )
    })
    .sort((a, b) => String(b.registrado_en).localeCompare(String(a.registrado_en)))

  const abrirEdicion = (r: any) => {
    setErrorForm('')
    setCantidad(String(num(r.cantidad)))
    setRotos(String(num(r.cantidad_rotos)))
    setObservaciones(r.observaciones ?? '')
    setFechaHoraEdit(r.registrado_en ? aLocal(new Date(r.registrado_en)) : aLocal(new Date()))
    setEditando(r)
  }

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editando) return
    setErrorForm('')
    if (Number(rotos) > Number(cantidad)) {
      setErrorForm('Los huevos rotos no pueden superar la cantidad recolectada.')
      return
    }
    setGuardando(true)
    try {
      await api.put(`/produccion-huevos/${editando.id}`, {
        cantidad: Number(cantidad),
        cantidad_rotos: Number(rotos),
        observaciones: observaciones.trim(),
        registrado_en: fechaHoraEdit ? new Date(fechaHoraEdit).toISOString() : undefined,
      })
      setEditando(null)
      await cargar()
      setAviso('Registro actualizado.')
    } catch (err: any) {
      setErrorForm(err.response?.data?.error?.message ?? 'No se pudo guardar el cambio')
    } finally {
      setGuardando(false)
    }
  }

  const eliminar = async (r: any) => {
    if (!window.confirm('¿Eliminar este registro de huevos?')) return
    setError('')
    setAviso('')
    try {
      await api.delete(`/produccion-huevos/${r.id}`)
      await cargar()
      setAviso('Registro eliminado.')
    } catch (err: any) {
      setError(err.response?.data?.error?.message ?? 'No se pudo eliminar el registro')
    }
  }

  const conAcciones = puedeEditar || puedeEliminar

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-5">
      <Link
        to="/produccion"
        className="inline-flex items-center gap-1 text-sm font-semibold text-bosque hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        Producción
      </Link>

      <BannerGranja
        titulo="Huevos"
        subtitulo="Recolecta y registra la producción de huevos"
        accionTexto="Registrar huevos"
        onAccion={() => navigate('/produccion/huevos/nuevo')}
      />

      {error && <p className="text-red-600">{error}</p>}
      {aviso && <p className="text-bosque text-sm">{aviso}</p>}

      {/* Fichas */}
      <section className="grid gap-4 sm:grid-cols-3">
        <Ficha
          icono={Egg}
          fondo="bg-amber-100 text-amber-600 dark:bg-amber-900/30"
          titulo="Total recopilado"
          valor={cargando ? '…' : fmt(total)}
        />
        <Ficha
          icono={CalendarDays}
          fondo="bg-sky-100 text-sky-600 dark:bg-sky-900/30"
          titulo="Hoy"
          valor={cargando ? '…' : fmt(deHoy)}
        />
        <Ficha
          icono={Egg}
          fondo="bg-orange-100 text-orange-600 dark:bg-orange-900/30"
          titulo="Rotos"
          valor={cargando ? '…' : fmt(totalRotos)}
          colorValor="text-red-600"
        />
      </section>

      {/* Buscador */}
      <div className="relative">
        <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Buscar por animal, lote u observación..."
          className="w-full rounded-full bg-white shadow-sm border border-black/5 pl-12 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-bosque/40"
        />
      </div>

      {/* Tabla */}
      <div className="rounded-3xl overflow-hidden shadow bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-bosque text-white">
              <tr>
                <th className="px-5 py-4 font-semibold">
                  <span className="inline-flex items-center gap-2">
                    <CalendarDays className="w-5 h-5" /> Fecha
                  </span>
                </th>
                <th className="px-5 py-4 font-semibold">
                  <span className="inline-flex items-center gap-2">
                    <span className="text-lg">🐔</span> Animal / Lote
                  </span>
                </th>
                <th className="px-5 py-4 font-semibold">
                  <span className="inline-flex items-center gap-2">
                    <Layers className="w-5 h-5" /> Cantidad
                  </span>
                </th>
                <th className="px-5 py-4 font-semibold">
                  <span className="inline-flex items-center gap-2">
                    <Droplet className="w-5 h-5" /> Rotos
                  </span>
                </th>
                <th className="px-5 py-4 font-semibold">
                  <span className="inline-flex items-center gap-2">
                    <Clock className="w-5 h-5" /> Jornada
                  </span>
                </th>
                <th className="px-5 py-4 font-semibold">
                  <span className="inline-flex items-center gap-2">
                    <FileText className="w-5 h-5" /> Observaciones
                  </span>
                </th>
                <th className="px-5 py-4 font-semibold">
                  <span className="inline-flex items-center gap-2">
                    <User className="w-5 h-5" /> Registro
                  </span>
                </th>
                {conAcciones && (
                  <th className="px-5 py-4 font-semibold">
                    <span className="inline-flex items-center gap-2">
                      <Settings className="w-5 h-5" /> Acciones
                    </span>
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {cargando ? (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-gray-500">
                    Cargando...
                  </td>
                </tr>
              ) : visibles.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-gray-500">
                    No hay registros de huevos
                  </td>
                </tr>
              ) : (
                visibles.map((r, i) => (
                  <tr
                    key={r.id}
                    className={`border-t border-black/5 hover:bg-menta/40 ${
                      i % 2 === 1 ? 'bg-crema/60' : ''
                    }`}
                  >
                    <td className="px-5 py-3 text-sm whitespace-nowrap">
                      {fechaHora(r.registrado_en)}
                    </td>
                    <td className="px-5 py-3 text-sm">
                      {r.animales ? (
                        <Link
                          to={`/animales/${r.animales.id ?? r.animal_id}`}
                          className="text-bosque font-semibold hover:underline"
                        >
                          {nombreOrigen(r)}
                        </Link>
                      ) : (
                        <span className="font-semibold text-marron">{nombreOrigen(r)}</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-sm font-bold text-marron">
                      {fmt(num(r.cantidad))}
                    </td>
                    <td
                      className={`px-5 py-3 text-sm font-bold ${
                        num(r.cantidad_rotos) > 0 ? 'text-red-600' : 'text-gray-500'
                      }`}
                    >
                      {fmt(num(r.cantidad_rotos))}
                    </td>
                    <td className="px-5 py-3 text-sm">{r.jornada ?? '—'}</td>
                    <td className="px-5 py-3 text-sm text-gray-600">{r.observaciones || '—'}</td>
                    <td className="px-5 py-3 text-sm">
                      {r.creado_por?.nombre_usuario ?? '—'}
                    </td>
                    {conAcciones && (
                      <td className="px-5 py-3">
                        <div className="flex gap-2">
                          {puedeEditar && (
                            <button
                              onClick={() => abrirEdicion(r)}
                              title="Editar"
                              className="w-10 h-10 rounded-xl bg-menta hover:brightness-95 flex items-center justify-center text-bosque"
                            >
                              <Pencil className="w-5 h-5" />
                            </button>
                          )}
                          {puedeEliminar && (
                            <button
                              onClick={() => eliminar(r)}
                              title="Eliminar"
                              className="w-10 h-10 rounded-xl bg-pink-100 hover:bg-pink-200 dark:bg-pink-900/30 flex items-center justify-center text-red-600"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <PieGranja texto="¡Cuida el bienestar de tus animales!" />

      {editando && (
        <Modal titulo="Editar registro de huevos" onCerrar={() => setEditando(null)}>
          <form onSubmit={guardar} className="space-y-4">
            <p className="text-sm text-gray-500">{nombreOrigen(editando)}</p>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Cantidad</label>
                <input
                  type="number"
                  min="0"
                  value={cantidad}
                  onChange={(e) => setCantidad(e.target.value)}
                  required
                  className={campo}
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Rotos</label>
                <input
                  type="number"
                  min="0"
                  value={rotos}
                  onChange={(e) => setRotos(e.target.value)}
                  className={campo}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Fecha y hora</label>
              <input
                type="datetime-local"
                value={fechaHoraEdit}
                onChange={(e) => setFechaHoraEdit(e.target.value)}
                required
                className={campo}
              />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Observaciones</label>
              <textarea
                value={observaciones}
                onChange={(e) => setObservaciones(e.target.value)}
                rows={2}
                maxLength={255}
                className={campo}
              />
            </div>

            {errorForm && <p className="text-red-600 text-sm">{errorForm}</p>}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setEditando(null)}
                className="flex-1 border border-gray-300 rounded-lg py-2"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardando}
                className="flex-1 bg-bosque hover:bg-bosque-oscuro text-white font-semibold rounded-lg py-2 disabled:opacity-50"
              >
                {guardando ? 'Guardando...' : 'Guardar cambios'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}