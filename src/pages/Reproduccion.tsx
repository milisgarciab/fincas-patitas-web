import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CalendarClock, Heart, Hourglass, Mars, Pencil, Search, Trash2, Venus } from 'lucide-react'
import { api } from '../api'
import { hoyLocal } from '../fechas'
import { aLista } from '../animalesLista'
import { puede } from '../permisos'
import Modal from '../components/Modal'
import SelectorAnimal from '../components/SelectorAnimal'
import BannerGranja from '../components/BannerGranja'
import { PieGranja } from '../components/BannerAlimentacion'

const ESTADOS = ['Pendiente', 'Gestante', 'Parida', 'Abortada', 'Fallida']
const TIPOS = ['Monta natural', 'IA']

const campo =
  'w-full border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-bosque/40'

const selector =
  'rounded-full border border-black/5 bg-white shadow-sm px-4 py-3 font-semibold text-marron focus:outline-none focus:ring-2 focus:ring-bosque/40'

const fechaDia = (f: string | null | undefined) =>
  f ? new Date(f).toLocaleDateString('es-CO', { timeZone: 'UTC' }) : '—'

const mensajeDe = (err: any, porDefecto: string) =>
  err.response?.data?.error?.message ?? porDefecto

// Días que faltan para una fecha (negativo = ya pasó)
const diasPara = (iso: string) => {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number)
  const [hy, hm, hd] = hoyLocal().split('-').map(Number)
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(hy, hm - 1, hd)) / 86400000)
}

function claseEstado(estado?: string | null) {
  switch (estado) {
    case 'Pendiente':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-200'
    case 'Gestante':
      return 'bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-200'
    case 'Parida':
      return 'bg-menta text-bosque-oscuro'
    case 'Abortada':
      return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-200'
    default:
      return 'bg-gray-200 text-gray-700 dark:bg-white/10 dark:text-gray-200'
  }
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

export default function Reproduccion() {
  const navigate = useNavigate()
  const puedeEditar = puede('registros.editar')
  const puedeEliminar = puede('registros.eliminar')

  const [registros, setRegistros] = useState<any[]>([])
  const [texto, setTexto] = useState('')
  const [estadoFiltro, setEstadoFiltro] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const [trabajando, setTrabajando] = useState<number | null>(null)

  // Editar
  const [editando, setEditando] = useState<any | null>(null)
  const [machoId, setMachoId] = useState('')
  const [tipo, setTipo] = useState('IA')
  const [fechaInsem, setFechaInsem] = useState('')
  const [fechaParto, setFechaParto] = useState('')
  const [notas, setNotas] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [errorForm, setErrorForm] = useState('')

  // Cerrar
  const [cerrando, setCerrando] = useState<any | null>(null)
  const [resultado, setResultado] = useState('Parida')
  const [fechaReal, setFechaReal] = useState(hoyLocal())
  const [notasCierre, setNotasCierre] = useState('')
  const [errorCierre, setErrorCierre] = useState('')

  const cargar = useCallback(
    () =>
      api
        .get('/reproduccion')
        .then((r) => {
          setRegistros(aLista(r.data).filter((g: any) => !g.eliminado_en))
          setError('')
        })
        .catch(() => setError('No se pudo cargar la reproducción')),
    [],
  )

  useEffect(() => {
    cargar().finally(() => setCargando(false))
  }, [cargar])

  const nombreAnimal = (a: any, id: number | null) =>
    a ? `${a.nombre ?? 'Sin nombre'} (${a.codigo})` : id ? `Animal #${id}` : '—'

  const pendientes = registros.filter((g) => g.estado === 'Pendiente').length
  const gestantes = registros.filter((g) => g.estado === 'Gestante').length
  const proximos = registros.filter((g) => {
    if (g.estado !== 'Gestante' || !g.fecha_estimada_parto) return false
    const d = diasPara(g.fecha_estimada_parto)
    return d <= 30
  }).length

  const visibles = registros
    .filter((g) => !estadoFiltro || g.estado === estadoFiltro)
    .filter((g) => {
      const q = texto.trim().toLowerCase()
      if (!q) return true
      return (
        nombreAnimal(g.animales, g.animal_id).toLowerCase().includes(q) ||
        nombreAnimal(g.macho, g.macho_id).toLowerCase().includes(q)
      )
    })
    .sort((a, b) => b.id - a.id)

  // ---------- Confirmar ----------
  const confirmar = async (g: any) => {
    setError('')
    setAviso('')
    setTrabajando(g.id)
    try {
      await api.patch(`/reproduccion/${g.id}/confirmar`)
      await cargar()
      setAviso('Gestación confirmada.')
    } catch (err: any) {
      setError(mensajeDe(err, 'No se pudo confirmar la gestación'))
    } finally {
      setTrabajando(null)
    }
  }

  // ---------- Cerrar ----------
  const abrirCierre = (g: any) => {
    setErrorCierre('')
    // Desde Pendiente solo se puede marcar como Fallida
    setResultado(g.estado === 'Pendiente' ? 'Fallida' : 'Parida')
    setFechaReal(hoyLocal())
    setNotasCierre('')
    setCerrando(g)
  }

  const guardarCierre = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!cerrando) return
    setErrorCierre('')
    setGuardando(true)
    try {
      await api.patch(`/reproduccion/${cerrando.id}/cerrar`, {
        resultado,
        fecha_real_parto: resultado === 'Parida' ? fechaReal : undefined,
        notas: notasCierre.trim() || undefined,
      })
      setCerrando(null)
      await cargar()
      setAviso(`Seguimiento cerrado como ${resultado}.`)
    } catch (err: any) {
      setErrorCierre(mensajeDe(err, 'No se pudo cerrar el seguimiento'))
    } finally {
      setGuardando(false)
    }
  }

  // ---------- Editar ----------
  const abrirEdicion = (g: any) => {
    setErrorForm('')
    setMachoId(g.macho_id ? String(g.macho_id) : '')
    setTipo(g.tipo ?? 'IA')
    setFechaInsem(g.fecha_inseminacion ? String(g.fecha_inseminacion).slice(0, 10) : '')
    setFechaParto(g.fecha_estimada_parto ? String(g.fecha_estimada_parto).slice(0, 10) : '')
    setNotas(g.notas ?? '')
    setEditando(g)
  }

  const guardarEdicion = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editando) return
    setErrorForm('')
    setGuardando(true)
    try {
      await api.put(`/reproduccion/${editando.id}`, {
        macho_id: machoId ? Number(machoId) : undefined,
        tipo,
        fecha_inseminacion: fechaInsem || undefined,
        fecha_estimada_parto: fechaParto || undefined,
        notas: notas.trim() || undefined,
      })
      setEditando(null)
      await cargar()
      setAviso('Registro actualizado.')
    } catch (err: any) {
      setErrorForm(mensajeDe(err, 'No se pudo guardar el cambio'))
    } finally {
      setGuardando(false)
    }
  }

  // ---------- Eliminar (borrado lógico) ----------
  const eliminar = async (g: any) => {
    if (
      !window.confirm(
        `¿Eliminar el seguimiento de ${g.animales?.nombre ?? 'la hembra'}? Queda marcado como eliminado en el historial.`,
      )
    )
      return
    setError('')
    setAviso('')
    try {
      await api.delete(`/reproduccion/${g.id}`)
      await cargar()
      setAviso('Registro eliminado.')
    } catch (err: any) {
      setError(mensajeDe(err, 'No se pudo eliminar el registro'))
    }
  }

  const botonRedondo = 'w-10 h-10 rounded-full flex items-center justify-center transition'
  const botonTexto = 'rounded-full px-4 py-2 text-sm font-bold text-white disabled:opacity-50'

  const celdaAnimal = (a: any, id: number | null, hembra: boolean) =>
    id ? (
      <div className="flex items-center gap-3">
        <span
          className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
            hembra
              ? 'bg-pink-100 text-pink-600 dark:bg-pink-900/30'
              : 'bg-sky-100 text-sky-600 dark:bg-sky-900/30'
          }`}
        >
          {hembra ? <Venus className="w-5 h-5" /> : <Mars className="w-5 h-5" />}
        </span>
        <Link to={`/animales/${id}`} className="text-bosque font-bold hover:underline">
          {nombreAnimal(a, id)}
        </Link>
      </div>
    ) : (
      <span className="text-gray-400">—</span>
    )

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-5">
      <BannerGranja
        titulo="Reproducción"
        subtitulo="Seguimiento de gestaciones y partos"
        accionTexto="Nueva gestación"
        onAccion={() => navigate('/reproduccion/nuevo')}
      />

      {error && <p className="text-red-600">{error}</p>}
      {aviso && <p className="text-bosque text-sm">{aviso}</p>}

      {/* Fichas */}
      <section className="grid gap-4 sm:grid-cols-3">
        <Ficha
          icono={Hourglass}
          fondo="bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30"
          titulo="Pendientes"
          valor={cargando ? '…' : String(pendientes)}
          colorValor="text-yellow-700"
        />
        <Ficha
          icono={Heart}
          fondo="bg-sky-100 text-sky-600 dark:bg-sky-900/30"
          titulo="Gestantes"
          valor={cargando ? '…' : String(gestantes)}
          colorValor="text-sky-700"
        />
        <Ficha
          icono={CalendarClock}
          fondo="bg-menta text-bosque"
          titulo="Partos en 30 días"
          valor={cargando ? '…' : String(proximos)}
        />
      </section>

      {/* Filtros */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-56">
          <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Buscar por hembra o macho..."
            className="w-full rounded-full bg-white shadow-sm border border-black/5 pl-12 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-bosque/40"
          />
        </div>
        <select
          value={estadoFiltro}
          onChange={(e) => setEstadoFiltro(e.target.value)}
          className={selector}
        >
          <option value="">Todos los estados</option>
          {ESTADOS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {/* Tabla */}
      <div className="rounded-3xl overflow-hidden shadow bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-bosque text-white">
              <tr>
                <th className="px-5 py-4 font-semibold">Hembra</th>
                <th className="px-5 py-4 font-semibold">Macho</th>
                <th className="px-5 py-4 font-semibold">Tipo</th>
                <th className="px-5 py-4 font-semibold">Inseminación</th>
                <th className="px-5 py-4 font-semibold">Parto estimado</th>
                <th className="px-5 py-4 font-semibold">Parto real</th>
                <th className="px-5 py-4 font-semibold">Estado</th>
                <th className="px-5 py-4 font-semibold text-right">Acciones</th>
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
                    No hay registros de reproducción
                  </td>
                </tr>
              ) : (
                visibles.map((g, i) => {
                  const abierto = g.estado === 'Pendiente' || g.estado === 'Gestante'
                  const d = g.fecha_estimada_parto ? diasPara(g.fecha_estimada_parto) : null
                  return (
                    <tr
                      key={g.id}
                      className={`border-t border-black/5 hover:bg-menta/40 ${
                        i % 2 === 1 ? 'bg-crema/60' : ''
                      }`}
                    >
                      <td className="px-5 py-3 text-sm">
                        {celdaAnimal(g.animales, g.animal_id, true)}
                      </td>
                      <td className="px-5 py-3 text-sm">
                        {celdaAnimal(g.macho, g.macho_id, false)}
                      </td>
                      <td className="px-5 py-3 text-sm">{g.tipo ?? '—'}</td>
                      <td className="px-5 py-3 text-sm whitespace-nowrap">
                        {fechaDia(g.fecha_inseminacion)}
                      </td>
                      <td className="px-5 py-3 text-sm whitespace-nowrap">
                        {fechaDia(g.fecha_estimada_parto)}
                        {abierto && d !== null && (
                          <span
                            className={`block text-xs ${d < 0 ? 'text-red-600' : 'text-gray-500'}`}
                          >
                            {d < 0
                              ? `Pasó hace ${-d} ${-d === 1 ? 'día' : 'días'}`
                              : d === 0
                                ? 'Es hoy'
                                : `En ${d} ${d === 1 ? 'día' : 'días'}`}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3 text-sm whitespace-nowrap">
                        {fechaDia(g.fecha_real_parto)}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          translate="no"
                          className={`inline-flex rounded-full px-3 py-1 text-sm font-bold ${claseEstado(g.estado)}`}
                        >
                          {g.estado}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-2 flex-wrap">
                          {g.estado === 'Pendiente' && (
                            <button
                              onClick={() => confirmar(g)}
                              disabled={trabajando === g.id}
                              className={`${botonTexto} bg-blue-600 hover:bg-blue-700`}
                            >
                              Confirmar
                            </button>
                          )}
                          {abierto && (
                            <button
                              onClick={() => abrirCierre(g)}
                              className={`${botonTexto} bg-slate-700 hover:bg-slate-800`}
                            >
                              Cerrar
                            </button>
                          )}
                          {puedeEditar && abierto && (
                            <button
                              onClick={() => abrirEdicion(g)}
                              title="Editar"
                              className={`${botonRedondo} bg-menta text-bosque hover:brightness-95`}
                            >
                              <Pencil className="w-5 h-5" />
                            </button>
                          )}
                          {puedeEliminar && (
                            <button
                              onClick={() => eliminar(g)}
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

      {cerrando && (
        <Modal titulo="Cerrar seguimiento" onCerrar={() => setCerrando(null)}>
          <form onSubmit={guardarCierre} className="space-y-4">
            <p className="text-sm text-gray-500">
              {nombreAnimal(cerrando.animales, cerrando.animal_id)}
              {cerrando.estado === 'Pendiente' &&
                ' · Desde Pendiente solo se puede marcar como Fallida.'}
            </p>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Resultado</label>
              <select
                value={resultado}
                onChange={(e) => setResultado(e.target.value)}
                className={campo}
              >
                {(cerrando.estado === 'Pendiente'
                  ? ['Fallida']
                  : ['Parida', 'Abortada', 'Fallida']
                ).map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            {resultado === 'Parida' && (
              <div>
                <label className="block text-sm text-gray-600 mb-1">Fecha real del parto</label>
                <input
                  type="date"
                  value={fechaReal}
                  onChange={(e) => setFechaReal(e.target.value)}
                  required
                  className={campo}
                />
              </div>
            )}

            <div>
              <label className="block text-sm text-gray-600 mb-1">Notas (opcional)</label>
              <textarea
                value={notasCierre}
                onChange={(e) => setNotasCierre(e.target.value)}
                rows={2}
                className={campo}
              />
            </div>

            {errorCierre && <p className="text-red-600 text-sm">{errorCierre}</p>}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setCerrando(null)}
                className="flex-1 border border-gray-300 rounded-lg py-2"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardando}
                className="flex-1 bg-bosque hover:bg-bosque-oscuro text-white font-semibold rounded-lg py-2 disabled:opacity-50"
              >
                {guardando ? 'Guardando...' : 'Cerrar seguimiento'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {editando && (
        <Modal
          titulo={`Editar: ${editando.animales?.nombre ?? `Animal #${editando.animal_id}`}`}
          onCerrar={() => setEditando(null)}
        >
          <form onSubmit={guardarEdicion} className="space-y-4">
            <SelectorAnimal
              etiqueta="Macho"
              valor={machoId}
              onCambio={setMachoId}
              genero="Macho"
              textoVacio="Sin macho registrado"
            />

            <div>
              <label className="block text-sm text-gray-600 mb-1">Tipo</label>
              <select value={tipo} onChange={(e) => setTipo(e.target.value)} className={campo}>
                {TIPOS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Inseminación</label>
                <input
                  type="date"
                  value={fechaInsem}
                  onChange={(e) => setFechaInsem(e.target.value)}
                  required
                  className={campo}
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Parto estimado</label>
                <input
                  type="date"
                  value={fechaParto}
                  onChange={(e) => setFechaParto(e.target.value)}
                  className={campo}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Notas</label>
              <textarea
                value={notas}
                onChange={(e) => setNotas(e.target.value)}
                rows={2}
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