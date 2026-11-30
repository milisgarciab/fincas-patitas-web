import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Activity, BellRing, History, HeartPulse, Pencil, Search, Trash2 } from 'lucide-react'
import { api } from '../api'
import { hoyLocal } from '../fechas'
import { aLista } from '../animalesLista'
import { puede } from '../permisos'
import Modal from '../components/Modal'
import BannerGranja from '../components/BannerGranja'
import { PieGranja } from '../components/BannerAlimentacion'

const TIPOS = ['Vacunación', 'Desparasitación', 'Tratamiento Médico', 'Cirugía', 'Chequeo General']
const ESTADOS = ['Abierto', 'En tratamiento', 'Resuelto']

const campo =
  'w-full border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-bosque/40'

const selector =
  'rounded-full border border-black/5 bg-white shadow-sm px-4 py-3 font-semibold text-marron focus:outline-none focus:ring-2 focus:ring-bosque/40'

const fechaDia = (f: string | null | undefined) =>
  f ? new Date(f).toLocaleDateString('es-CO', { timeZone: 'UTC' }) : '—'
const fechaHora = (f: string | null | undefined) =>
  f ? new Date(f).toLocaleString('es-CO', { dateStyle: 'short', timeStyle: 'short' }) : '—'

const CODIGOS: Record<string, string> = {
  EVENTO_RESUELTO: 'Este evento ya está resuelto y no se puede cambiar.',
  EVENTO_ELIMINADO: 'Este evento ya fue eliminado.',
  REFUERZO_PENDIENTE: 'No se puede resolver: tiene un refuerzo pendiente.',
  ALREADY_DELETED: 'Este evento ya estaba eliminado.',
}

const mensajeDe = (err: any, porDefecto: string) =>
  CODIGOS[err.response?.data?.error?.code] ?? err.response?.data?.error?.message ?? porDefecto

const CAMPOS_TEXTO = [
  'unidad_dosis',
  'via_administracion',
  'medicamento',
  'profesional_responsable',
  'descripcion_tratamiento',
  'fecha_evento',
  'fecha_proximo_refuerzo',
]

function emojiTipo(tipo?: string | null) {
  const t = (tipo ?? '').toLowerCase()
  if (/vacun/.test(t)) return '💉'
  if (/desparas/.test(t)) return '🐛'
  if (/trat/.test(t)) return '💊'
  if (/ciru/.test(t)) return '✂️'
  if (/chequeo/.test(t)) return '🩺'
  return '❤️‍🩹'
}

function claseEstado(estado?: string | null) {
  if (estado === 'Abierto')
    return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-200'
  if (estado === 'En tratamiento')
    return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200'
  return 'bg-menta text-bosque-oscuro'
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

export default function EventosSanitarios() {
  const navigate = useNavigate()
  const puedeEditar = puede('registros.editar')
  const puedeEliminar = puede('registros.eliminar')

  const [eventos, setEventos] = useState<any[]>([])
  const [texto, setTexto] = useState('')
  const [tipo, setTipo] = useState('')
  const [estado, setEstado] = useState('')
  const [verEliminados, setVerEliminados] = useState(false)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const [trabajando, setTrabajando] = useState<number | null>(null)

  // Edición
  const [editando, setEditando] = useState<any | null>(null)
  const [f, setF] = useState<Record<string, string>>({})
  const [guardando, setGuardando] = useState(false)
  const [errorForm, setErrorForm] = useState('')

  // Historial
  const [historial, setHistorial] = useState<any | null>(null)

  const cargar = useCallback(
    () =>
      api
        .get('/eventos-sanitarios', {
          params: { incluir_eliminados: verEliminados ? 'true' : undefined },
        })
        .then((r) => {
          setEventos(aLista(r.data))
          setError('')
        })
        .catch(() => setError('No se pudieron cargar los eventos de salud')),
    [verEliminados],
  )

  useEffect(() => {
    setCargando(true)
    cargar().finally(() => setCargando(false))
  }, [cargar])

  const visibles = eventos
    .filter((e) => !tipo || e.tipo_evento === tipo)
    .filter((e) => !estado || e.estado === estado)
    .filter((e) => {
      const q = texto.trim().toLowerCase()
      if (!q) return true
      return (
        (e.animales?.nombre ?? '').toLowerCase().includes(q) ||
        (e.animales?.codigo ?? '').toLowerCase().includes(q) ||
        (e.medicamento ?? '').toLowerCase().includes(q)
      )
    })
    .sort((a, b) => String(b.fecha_evento).localeCompare(String(a.fecha_evento)) || b.id - a.id)

  const vivos = eventos.filter((e) => !e.eliminado_en)
  const abiertos = vivos.filter((e) => e.estado === 'Abierto').length
  const enTratamiento = vivos.filter((e) => e.estado === 'En tratamiento').length
  const refuerzos = vivos.filter((e) => e.estado !== 'Resuelto' && e.fecha_proximo_refuerzo).length

  const hoy = hoyLocal()
  const refuerzoVencido = (e: any) =>
    !!e.fecha_proximo_refuerzo &&
    e.estado !== 'Resuelto' &&
    String(e.fecha_proximo_refuerzo).slice(0, 10) < hoy

  // ---------- Cambiar estado ----------
  const cambiarEstado = async (e: any, nuevo: string) => {
    if (nuevo === e.estado) return
    setError('')
    setAviso('')
    setTrabajando(e.id)
    try {
      await api.patch(`/eventos-sanitarios/${e.id}/estado`, { estado: nuevo })
      await cargar()
      setAviso(`Estado actualizado a "${nuevo}".`)
    } catch (err: any) {
      setError(mensajeDe(err, 'No se pudo cambiar el estado'))
    } finally {
      setTrabajando(null)
    }
  }

  // ---------- Editar ----------
  const abrirEdicion = (e: any) => {
    setErrorForm('')
    setF({
      tipo_evento: e.tipo_evento ?? 'Vacunación',
      dosis_aplicada: e.dosis_aplicada != null ? String(Number(e.dosis_aplicada)) : '',
      unidad_dosis: e.unidad_dosis ?? '',
      via_administracion: e.via_administracion ?? '',
      medicamento: e.medicamento ?? '',
      profesional_responsable: e.profesional_responsable ?? '',
      fecha_evento: e.fecha_evento ? String(e.fecha_evento).slice(0, 10) : '',
      fecha_proximo_refuerzo: e.fecha_proximo_refuerzo
        ? String(e.fecha_proximo_refuerzo).slice(0, 10)
        : '',
      descripcion_tratamiento: e.descripcion_tratamiento ?? '',
    })
    setEditando(e)
  }

  const guardarEdicion = async (ev: React.FormEvent) => {
    ev.preventDefault()
    if (!editando) return
    setErrorForm('')
    setGuardando(true)
    const body: Record<string, unknown> = { tipo_evento: f.tipo_evento }
    if (f.dosis_aplicada) body.dosis_aplicada = Number(f.dosis_aplicada)
    CAMPOS_TEXTO.forEach((k) => {
      if (f[k]) body[k] = f[k]
    })
    try {
      await api.put(`/eventos-sanitarios/${editando.id}`, body)
      setEditando(null)
      await cargar()
      setAviso('Evento actualizado.')
    } catch (err: any) {
      setErrorForm(mensajeDe(err, 'No se pudo guardar el evento'))
    } finally {
      setGuardando(false)
    }
  }

  // ---------- Eliminar (borrado lógico) ----------
  const eliminar = async (e: any) => {
    if (
      !window.confirm(
        `¿Eliminar este evento de ${e.animales?.nombre ?? 'el animal'}? Queda marcado como eliminado en el historial.`,
      )
    )
      return
    setError('')
    setAviso('')
    try {
      await api.delete(`/eventos-sanitarios/${e.id}`)
      await cargar()
      setAviso('Evento eliminado.')
    } catch (err: any) {
      setError(mensajeDe(err, 'No se pudo eliminar el evento'))
    }
  }

  const set = (k: string) => (ev: React.ChangeEvent<any>) => setF({ ...f, [k]: ev.target.value })
  const botonRedondo = 'w-10 h-10 rounded-full flex items-center justify-center transition'

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-5">
      <BannerGranja
        titulo="Salud animal"
        subtitulo="Vacunas, tratamientos y seguimiento de casos"
        accionTexto="Nuevo evento"
        onAccion={() => navigate('/salud/nuevo')}
      />

      {error && <p className="text-red-600">{error}</p>}
      {aviso && <p className="text-bosque text-sm">{aviso}</p>}

      {/* Fichas */}
      <section className="grid gap-4 sm:grid-cols-3">
        <Ficha
          icono={HeartPulse}
          fondo="bg-red-100 text-red-600 dark:bg-red-900/30"
          titulo="Casos abiertos"
          valor={cargando ? '…' : String(abiertos)}
          colorValor="text-red-600"
        />
        <Ficha
          icono={Activity}
          fondo="bg-amber-100 text-amber-600 dark:bg-amber-900/30"
          titulo="En tratamiento"
          valor={cargando ? '…' : String(enTratamiento)}
          colorValor="text-amber-600"
        />
        <Ficha
          icono={BellRing}
          fondo="bg-menta text-bosque"
          titulo="Refuerzos pendientes"
          valor={cargando ? '…' : String(refuerzos)}
        />
      </section>

      {/* Filtros */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-56">
          <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Buscar por animal o medicamento..."
            className="w-full rounded-full bg-white shadow-sm border border-black/5 pl-12 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-bosque/40"
          />
        </div>
        <select value={tipo} onChange={(e) => setTipo(e.target.value)} className={selector}>
          <option value="">Todos los tipos</option>
          {TIPOS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <select value={estado} onChange={(e) => setEstado(e.target.value)} className={selector}>
          <option value="">Todos los estados</option>
          {ESTADOS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <button
          onClick={() => setVerEliminados((v) => !v)}
          className={`rounded-full px-5 py-3 font-semibold shadow-sm transition ${
            verEliminados ? 'bg-gray-600 text-white' : 'bg-white text-marron hover:bg-menta'
          }`}
        >
          Mostrar eliminados
        </button>
      </div>

      {/* Tabla */}
      <div className="rounded-3xl overflow-hidden shadow bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-bosque text-white">
              <tr>
                <th className="px-5 py-4 font-semibold">Fecha</th>
                <th className="px-5 py-4 font-semibold">Animal</th>
                <th className="px-5 py-4 font-semibold">Tipo</th>
                <th className="px-5 py-4 font-semibold">Estado</th>
                <th className="px-5 py-4 font-semibold">Próx. refuerzo</th>
                <th className="px-5 py-4 font-semibold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {cargando ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-gray-500">
                    Cargando...
                  </td>
                </tr>
              ) : visibles.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-gray-500">
                    No hay eventos de salud para mostrar
                  </td>
                </tr>
              ) : (
                visibles.map((e, i) => {
                  const eliminado = !!e.eliminado_en
                  const resuelto = e.estado === 'Resuelto'
                  return (
                    <tr
                      key={e.id}
                      className={`border-t border-black/5 hover:bg-menta/40 ${
                        i % 2 === 1 ? 'bg-crema/60' : ''
                      } ${eliminado ? 'opacity-60' : ''}`}
                    >
                      <td className="px-5 py-3 text-sm whitespace-nowrap">
                        {fechaDia(e.fecha_evento)}
                      </td>
                      <td className="px-5 py-3 text-sm">
                        <Link
                          to={`/animales/${e.animal_id}`}
                          className="text-bosque font-bold hover:underline"
                        >
                          {e.animales?.nombre ?? `Animal #${e.animal_id}`}
                        </Link>
                        {e.animales?.codigo && (
                          <span className="block font-mono text-xs text-gray-500">
                            {e.animales.codigo}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3 text-sm">
                        <div className="flex items-center gap-3">
                          <span className="w-10 h-10 rounded-full bg-menta flex items-center justify-center text-xl shrink-0">
                            {emojiTipo(e.tipo_evento)}
                          </span>
                          <div>
                            <p className="font-semibold text-marron">{e.tipo_evento}</p>
                            {e.medicamento && (
                              <p className="text-xs text-gray-500">{e.medicamento}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-sm">
                        {eliminado ? (
                          <span className="inline-flex rounded-full bg-gray-200 text-gray-700 px-3 py-1 text-sm font-bold">
                            Eliminado
                          </span>
                        ) : (
                          <select
                            translate="no"
                            value={e.estado ?? 'Abierto'}
                            disabled={resuelto || !puedeEditar || trabajando === e.id}
                            onChange={(ev) => cambiarEstado(e, ev.target.value)}
                            className={`rounded-full px-3 py-1.5 text-sm font-bold border-0 disabled:opacity-90 ${claseEstado(e.estado)}`}
                          >
                            {ESTADOS.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        )}
                      </td>
                      <td
                        className={`px-5 py-3 text-sm ${
                          refuerzoVencido(e) ? 'text-red-600 font-semibold' : 'text-marron'
                        }`}
                      >
                        {fechaDia(e.fecha_proximo_refuerzo)}
                        {refuerzoVencido(e) && (
                          <span className="block text-xs font-normal">Vencido</span>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => setHistorial(e)}
                            title="Historial del registro"
                            className={`${botonRedondo} bg-sky-100 dark:bg-sky-900/30 text-sky-600 hover:brightness-95`}
                          >
                            <History className="w-5 h-5" />
                          </button>
                          {puedeEditar && !eliminado && !resuelto && (
                            <button
                              onClick={() => abrirEdicion(e)}
                              title="Editar"
                              className={`${botonRedondo} bg-menta text-bosque hover:brightness-95`}
                            >
                              <Pencil className="w-5 h-5" />
                            </button>
                          )}
                          {puedeEliminar && !eliminado && (
                            <button
                              onClick={() => eliminar(e)}
                              title="Eliminar"
                              className={`${botonRedondo} bg-pink-100 dark:bg-pink-900/30 text-red-600 hover:bg-pink-200`}
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          )}
                        </div>
                      </td>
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

      {editando && (
        <Modal
          titulo={`Editar evento: ${editando.animales?.nombre ?? `Animal #${editando.animal_id}`}`}
          onCerrar={() => setEditando(null)}
        >
          <form onSubmit={guardarEdicion} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Tipo de evento</label>
              <select value={f.tipo_evento} onChange={set('tipo_evento')} className={campo}>
                {TIPOS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Dosis</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={f.dosis_aplicada}
                  onChange={set('dosis_aplicada')}
                  className={campo}
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Unidad (ml, mg...)</label>
                <input
                  value={f.unidad_dosis}
                  onChange={set('unidad_dosis')}
                  maxLength={20}
                  className={campo}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Vía de administración</label>
                <input
                  value={f.via_administracion}
                  onChange={set('via_administracion')}
                  placeholder="Subcutánea, Oral..."
                  maxLength={30}
                  className={campo}
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Medicamento</label>
                <input
                  value={f.medicamento}
                  onChange={set('medicamento')}
                  maxLength={100}
                  className={campo}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Profesional responsable</label>
              <input
                value={f.profesional_responsable}
                onChange={set('profesional_responsable')}
                maxLength={100}
                className={campo}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Fecha del evento</label>
                <input
                  type="date"
                  value={f.fecha_evento}
                  onChange={set('fecha_evento')}
                  className={campo}
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Próximo refuerzo</label>
                <input
                  type="date"
                  value={f.fecha_proximo_refuerzo}
                  onChange={set('fecha_proximo_refuerzo')}
                  className={campo}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Descripción del tratamiento</label>
              <textarea
                value={f.descripcion_tratamiento}
                onChange={set('descripcion_tratamiento')}
                rows={3}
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

      {historial && (
        <Modal titulo="Historial del registro" onCerrar={() => setHistorial(null)}>
          <div className="space-y-3 text-sm">
            <p className="text-gray-600">
              {historial.tipo_evento} ·{' '}
              {historial.animales?.nombre ?? `Animal #${historial.animal_id}`}
            </p>
            {(historial.eventos_sanitarios_historial ?? []).length === 0 ? (
              <p className="text-gray-500">Este evento no tiene acciones registradas.</p>
            ) : (
              <ul className="space-y-2">
                {(historial.eventos_sanitarios_historial as any[]).map((h) => (
                  <li key={h.id} className="border-b border-gray-100 pb-2">
                    <span className="font-semibold">{h.accion}</span>
                    <span className="text-gray-500">
                      {' '}
                      ·{' '}
                      {h.usuarios?.nombre_usuario ??
                        (h.usuario_id ? `Usuario #${h.usuario_id}` : 'Sin usuario')}
                    </span>
                    <span className="block text-xs text-gray-500">{fechaHora(h.fecha)}</span>
                  </li>
                ))}
              </ul>
            )}
            {historial.eliminado_en && (
              <p className="text-red-600">
                Eliminado el {fechaHora(historial.eliminado_en)}
                {historial.eliminado_por?.nombre_usuario
                  ? ` por ${historial.eliminado_por.nombre_usuario}`
                  : ''}
                .
              </p>
            )}
          </div>
        </Modal>
      )}
    </div>
  )
}