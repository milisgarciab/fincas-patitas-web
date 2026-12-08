import { useCallback, useEffect, useState } from 'react'
import type { ComponentType, ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  FileText,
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
import { aLocal, fechaHora, nombreOrigen } from '../produccionComun'
import Modal from './Modal'
import BannerGranja from './BannerGranja'
import FichaResumen from './FichaResumen'
import { BotonesFormulario, Campo } from './Formulario'
import { PieGranja } from './BannerAlimentacion'

export const campo =
  'w-full border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-bosque/40'

type Valores = Record<string, string>

export interface FichaProduccion {
  icono: ComponentType<{ className?: string }>
  fondo: string
  titulo: string
  /** Texto de la ficha a partir de los registros y del día de hoy */
  valor: (registros: any[], hoy: string) => string
  colorValor?: string
}

export interface ColumnaProduccion {
  icono: ReactNode
  titulo: string
  celda: (r: any) => ReactNode
  /** Clases del texto de la celda */
  clase?: (r: any) => string
}

interface Props {
  /** Ruta de la API, por ejemplo /produccion-leche */
  ruta: string
  /** Rutas de la web */
  rutaNuevo: string
  /** Palabra para los mensajes: leche, huevos */
  nombre: string
  titulo: string
  subtitulo: string
  accionTexto: string
  emojiOrigen: string
  fichas: FichaProduccion[]
  /** Columnas propias de cada producto; van entre «Animal / Lote» y «Jornada» */
  columnas: ColumnaProduccion[]
  /** Formulario de edición */
  valoresIniciales: (r: any) => Valores
  camposEdicion: (v: Valores, cambiar: (clave: string, valor: string) => void) => ReactNode
  cuerpoEdicion: (v: Valores) => Record<string, unknown>
  validar?: (v: Valores) => string | null
}

const ICONO = 'w-5 h-5'
const TH = 'px-5 py-4 font-semibold'

function Encabezado({ icono, texto }: { icono: ReactNode; texto: string }) {
  return (
    <th className={TH}>
      <span className="inline-flex items-center gap-2">
        {icono} {texto}
      </span>
    </th>
  )
}

export default function PantallaProduccion({
  ruta,
  rutaNuevo,
  nombre,
  titulo,
  subtitulo,
  accionTexto,
  emojiOrigen,
  fichas,
  columnas,
  valoresIniciales,
  camposEdicion,
  cuerpoEdicion,
  validar,
}: Props) {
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
  const [valores, setValores] = useState<Valores>({})
  const [observaciones, setObservaciones] = useState('')
  const [fechaHoraEdit, setFechaHoraEdit] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [errorForm, setErrorForm] = useState('')

  const cargar = useCallback(
    () =>
      api
        .get(ruta)
        .then((r) => {
          setRegistros(aLista(r.data).filter((x: any) => !x.eliminado_en))
          setError('')
        })
        .catch(() => setError(`No se pudo cargar la producción de ${nombre}`)),
    [ruta, nombre],
  )

  useEffect(() => {
    cargar().finally(() => setCargando(false))
  }, [cargar])

  const hoy = hoyLocal()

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
    setValores(valoresIniciales(r))
    setObservaciones(r.observaciones ?? '')
    setFechaHoraEdit(r.registrado_en ? aLocal(new Date(r.registrado_en)) : aLocal(new Date()))
    setEditando(r)
  }

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editando) return
    setErrorForm('')
    const problema = validar?.(valores)
    if (problema) {
      setErrorForm(problema)
      return
    }
    setGuardando(true)
    try {
      await api.put(`${ruta}/${editando.id}`, {
        ...cuerpoEdicion(valores),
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
    if (!window.confirm(`¿Eliminar este registro de ${nombre}?`)) return
    setError('')
    setAviso('')
    try {
      await api.delete(`${ruta}/${r.id}`)
      await cargar()
      setAviso('Registro eliminado.')
    } catch (err: any) {
      setError(err.response?.data?.error?.message ?? 'No se pudo eliminar el registro')
    }
  }

  const conAcciones = puedeEditar || puedeEliminar
  const totalColumnas = 5 + columnas.length + (conAcciones ? 1 : 0)
  const celdaVacia = 'px-5 py-8 text-center text-gray-500'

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
        titulo={titulo}
        subtitulo={subtitulo}
        accionTexto={accionTexto}
        onAccion={() => navigate(rutaNuevo)}
      />

      {error && <p className="text-red-600">{error}</p>}
      {aviso && <p className="text-bosque text-sm">{aviso}</p>}

      {/* Fichas */}
      <section className="grid gap-4 sm:grid-cols-3">
        {fichas.map((f) => (
          <FichaResumen
            key={f.titulo}
            icono={f.icono}
            fondo={f.fondo}
            titulo={f.titulo}
            valor={cargando ? '…' : f.valor(registros, hoy)}
            colorValor={f.colorValor}
            tituloClase="font-semibold text-marron"
            adorno
          />
        ))}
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
                <Encabezado icono={<CalendarDays className={ICONO} />} texto="Fecha" />
                <Encabezado icono={<span className="text-lg">{emojiOrigen}</span>} texto="Animal / Lote" />
                {columnas.map((c) => (
                  <Encabezado key={c.titulo} icono={c.icono} texto={c.titulo} />
                ))}
                <Encabezado icono={<Clock className={ICONO} />} texto="Jornada" />
                <Encabezado icono={<FileText className={ICONO} />} texto="Observaciones" />
                <Encabezado icono={<User className={ICONO} />} texto="Registro" />
                {conAcciones && <Encabezado icono={<Settings className={ICONO} />} texto="Acciones" />}
              </tr>
            </thead>
            <tbody>
              {cargando ? (
                <tr>
                  <td colSpan={totalColumnas} className={celdaVacia}>
                    Cargando...
                  </td>
                </tr>
              ) : visibles.length === 0 ? (
                <tr>
                  <td colSpan={totalColumnas} className={celdaVacia}>
                    No hay registros de {nombre}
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
                    {columnas.map((c) => (
                      <td
                        key={c.titulo}
                        className={`px-5 py-3 ${c.clase?.(r) ?? 'text-sm font-bold text-marron'}`}
                      >
                        {c.celda(r)}
                      </td>
                    ))}
                    <td className="px-5 py-3 text-sm">{r.jornada ?? '—'}</td>
                    <td className="px-5 py-3 text-sm text-gray-600">{r.observaciones || '—'}</td>
                    <td className="px-5 py-3 text-sm">{r.creado_por?.nombre_usuario ?? '—'}</td>
                    {conAcciones && (
                      <td className="px-5 py-3">
                        <div className="flex gap-2">
                          {puedeEditar && (
                            <button
                              onClick={() => abrirEdicion(r)}
                              title="Editar"
                              className="w-10 h-10 rounded-xl bg-menta hover:brightness-95 flex items-center justify-center text-bosque"
                            >
                              <Pencil className={ICONO} />
                            </button>
                          )}
                          {puedeEliminar && (
                            <button
                              onClick={() => eliminar(r)}
                              title="Eliminar"
                              className="w-10 h-10 rounded-xl bg-pink-100 hover:bg-pink-200 dark:bg-pink-900/30 flex items-center justify-center text-red-600"
                            >
                              <Trash2 className={ICONO} />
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
        <Modal titulo={`Editar registro de ${nombre}`} onCerrar={() => setEditando(null)}>
          <form onSubmit={guardar} className="space-y-4">
            <p className="text-sm text-gray-500">{nombreOrigen(editando)}</p>

            <div className="grid grid-cols-2 gap-3">
              {camposEdicion(valores, (clave, valor) => setValores((v) => ({ ...v, [clave]: valor })))}
            </div>

            <Campo etiqueta="Fecha y hora">
              <input
                type="datetime-local"
                value={fechaHoraEdit}
                onChange={(e) => setFechaHoraEdit(e.target.value)}
                required
                className={campo}
              />
            </Campo>

            <Campo etiqueta="Observaciones">
              <textarea
                value={observaciones}
                onChange={(e) => setObservaciones(e.target.value)}
                rows={2}
                maxLength={255}
                className={campo}
              />
            </Campo>

            {errorForm && <p className="text-red-600 text-sm">{errorForm}</p>}

            <BotonesFormulario
              onCancelar={() => setEditando(null)}
              guardando={guardando}
              texto="Guardar cambios"
              textoGuardando="Guardando..."
            />
          </form>
        </Modal>
      )}
    </div>
  )
}