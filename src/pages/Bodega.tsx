import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRightLeft,
  CalendarClock,
  History,
  Package,
  Pencil,
  Search,
  Trash2,
  TriangleAlert,
} from 'lucide-react'
import { api } from '../api'
import { hoyLocal } from '../fechas'
import { aLista } from '../animalesLista'
import { puede } from '../permisos'
import Modal from '../components/Modal'
import BannerGranja from '../components/BannerGranja'
import { PieGranja } from '../components/BannerAlimentacion'

interface Insumo {
  id: number
  nombre: string
  descripcion: string | null
  unidad_medida: string
  stock_actual: string
  stock_minimo: string
  stock_bajo: boolean
  categorias_bodega: { id: number; nombre: string }
}

interface Categoria {
  id: number
  nombre: string
}

interface Movimiento {
  id: number
  tipo: string
  cantidad: string
  motivo: string | null
  fecha: string
}

type Tipo = 'Entrada' | 'Salida'

// Unidades que ya usa tu inventario
const UNIDADES = ['Unidad', 'Bulto', 'Kg', 'Ltr', 'ml', 'Dosis', 'Arroba']

const MOTIVOS: Record<Tipo, string[]> = {
  Entrada: ['Compra'],
  Salida: ['Consumo', 'Merma'],
}

const campo =
  'w-full border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-bosque/40'

const selector =
  'rounded-full border border-black/5 bg-white shadow-sm px-4 py-3 font-semibold text-marron focus:outline-none focus:ring-2 focus:ring-bosque/40'

const num = (v: unknown) => Number(v) || 0

function emojiCategoria(nombre?: string | null) {
  const n = (nombre ?? '').toLowerCase()
  if (/aliment/.test(n)) return '🌾'
  if (/medic/.test(n)) return '💊'
  if (/herram|otro/.test(n)) return '🧰'
  if (/finca|elemento/.test(n)) return '🏡'
  return '📦'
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

export default function Bodega() {
  const navigate = useNavigate()
  const puedeCrear = puede('insumos.crear')
  const puedeEditar = puede('registros.editar')
  const puedeEliminar = puede('registros.eliminar')
  const puedeEntrada = puede('stock.entrada')

  const [insumos, setInsumos] = useState<Insumo[]>([])
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [texto, setTexto] = useState('')
  const [categoriaId, setCategoriaId] = useState('')
  const [soloBajo, setSoloBajo] = useState(false)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')

  // Edición
  const [editando, setEditando] = useState<Insumo | null>(null)
  const [nombre, setNombre] = useState('')
  const [categoriaEdit, setCategoriaEdit] = useState('')
  const [unidad, setUnidad] = useState('Unidad')
  const [guardando, setGuardando] = useState(false)
  const [errorEdicion, setErrorEdicion] = useState('')

  // Movimiento de stock
  const [moviendo, setMoviendo] = useState<Insumo | null>(null)
  const [tipoMov, setTipoMov] = useState<Tipo>('Salida')
  const [cantidadMov, setCantidadMov] = useState('')
  const [motivoMov, setMotivoMov] = useState('Consumo')
  const [fechaMov, setFechaMov] = useState(hoyLocal())
  const [errorMov, setErrorMov] = useState('')

  // Historial
  const [historial, setHistorial] = useState<Insumo | null>(null)
  const [movimientos, setMovimientos] = useState<Movimiento[] | null>(null)

  const cargar = useCallback(
    () =>
      Promise.all([api.get('/bodega'), api.get('/categorias-bodega')])
        .then(([ins, cat]) => {
          setInsumos(aLista(ins.data))
          setCategorias(aLista(cat.data))
          setError('')
        })
        .catch(() => setError('No se pudo cargar el inventario')),
    [],
  )

  useEffect(() => {
    cargar().finally(() => setCargando(false))
  }, [cargar])

  const filtrados = insumos
    .filter((i) => i.nombre.toLowerCase().includes(texto.trim().toLowerCase()))
    .filter((i) => !categoriaId || i.categorias_bodega?.id === Number(categoriaId))
    .filter((i) => !soloBajo || i.stock_bajo)
    .sort((a, b) => a.nombre.localeCompare(b.nombre))

  const totalBajo = insumos.filter((i) => i.stock_bajo).length

  // Barra: el stock frente a 3 veces el mínimo
  const relleno = (i: Insumo) =>
    Math.min(100, (num(i.stock_actual) / ((num(i.stock_minimo) || 1) * 3)) * 100)

  // ---------- Editar ----------
  const abrirEdicion = (i: Insumo) => {
    setNombre(i.nombre)
    setCategoriaEdit(String(i.categorias_bodega?.id ?? ''))
    setUnidad(i.unidad_medida)
    setErrorEdicion('')
    setEditando(i)
  }

  const guardarEdicion = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editando) return
    setErrorEdicion('')
    setGuardando(true)
    try {
      await api.put(`/bodega/${editando.id}`, {
        categoria_id: Number(categoriaEdit),
        nombre: nombre.trim(),
        unidad_medida: unidad,
      })
      setEditando(null)
      await cargar()
      setAviso('Insumo actualizado.')
    } catch (err: any) {
      setErrorEdicion(err.response?.data?.error?.message ?? 'No se pudo guardar el cambio')
    } finally {
      setGuardando(false)
    }
  }

  const eliminar = async (i: Insumo) => {
    if (
      !window.confirm(
        `¿Eliminar el insumo "${i.nombre}"? También se borran sus lotes y no se puede deshacer.`,
      )
    )
      return
    setError('')
    setAviso('')
    try {
      await api.delete(`/bodega/${i.id}`)
      await cargar()
      setAviso('Insumo eliminado.')
    } catch (err: any) {
      setError(err.response?.data?.error?.message ?? 'No se pudo eliminar el insumo')
    }
  }

  // ---------- Movimiento de stock ----------
  const abrirMovimiento = (i: Insumo) => {
    setTipoMov('Salida')
    setMotivoMov('Consumo')
    setCantidadMov('')
    setFechaMov(hoyLocal())
    setErrorMov('')
    setMoviendo(i)
  }

  const cambiarTipo = (t: Tipo) => {
    setTipoMov(t)
    setMotivoMov(MOTIVOS[t][0])
  }

  const guardarMovimiento = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!moviendo) return
    setErrorMov('')
    setGuardando(true)
    try {
      await api.post(`/bodega/${moviendo.id}/movimientos`, {
        tipo: tipoMov,
        cantidad: Number(cantidadMov),
        motivo: motivoMov,
        fecha: fechaMov,
      })
      setMoviendo(null)
      await cargar()
      setAviso('Movimiento registrado.')
    } catch (err: any) {
      setErrorMov(err.response?.data?.error?.message ?? 'No se pudo registrar el movimiento')
    } finally {
      setGuardando(false)
    }
  }

  // ---------- Historial ----------
  const abrirHistorial = (i: Insumo) => {
    setHistorial(i)
    setMovimientos(null)
    api
      .get('/movimientos-inventario', { params: { insumo_id: i.id } })
      .then((r) => setMovimientos(aLista(r.data)))
      .catch(() => setMovimientos([]))
  }

  const botonRedondo = 'w-10 h-10 rounded-full flex items-center justify-center transition'

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-5">
      <BannerGranja
        titulo="Inventario"
        subtitulo="Insumos, existencias y movimientos de la finca"
        accionTexto={puedeCrear ? 'Nuevo insumo' : undefined}
        onAccion={puedeCrear ? () => navigate('/bodega/nuevo') : undefined}
      />

      {error && <p className="text-red-600">{error}</p>}
      {aviso && <p className="text-bosque text-sm">{aviso}</p>}

      {/* Fichas */}
      <section className="grid gap-4 sm:grid-cols-2">
        <Ficha
          icono={Package}
          fondo="bg-menta text-bosque"
          titulo="Insumos"
          valor={cargando ? '…' : String(insumos.length)}
        />
        <Ficha
          icono={TriangleAlert}
          fondo="bg-red-100 text-red-600 dark:bg-red-900/30"
          titulo="Con stock bajo"
          valor={cargando ? '…' : String(totalBajo)}
          colorValor="text-red-600"
        />
      </section>

      {/* Filtros */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-56">
          <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por nombre..."
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            className="w-full rounded-full bg-white shadow-sm border border-black/5 pl-12 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-bosque/40"
          />
        </div>

        <select
          value={categoriaId}
          onChange={(e) => setCategoriaId(e.target.value)}
          className={selector}
        >
          <option value="">Todas las categorías</option>
          {categorias.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre}
            </option>
          ))}
        </select>

        <button
          onClick={() => setSoloBajo((v) => !v)}
          className={`rounded-full px-5 py-3 font-semibold shadow-sm transition ${
            soloBajo ? 'bg-red-500 text-white' : 'bg-white text-marron hover:bg-menta'
          }`}
        >
          Solo stock bajo
        </button>

        <Link
          to="/bodega/lotes"
          className="flex items-center gap-2 rounded-full bg-white shadow-sm px-5 py-3 font-semibold text-bosque hover:bg-menta"
        >
          <CalendarClock className="w-5 h-5" />
          Vencimientos
        </Link>
      </div>

      {/* Tabla */}
      <div className="rounded-3xl overflow-hidden shadow bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-bosque text-white">
              <tr>
                <th className="px-5 py-4 font-semibold">Insumo</th>
                <th className="px-5 py-4 font-semibold">Categoría</th>
                <th className="px-5 py-4 font-semibold">Unidad</th>
                <th className="px-5 py-4 font-semibold">Stock</th>
                <th className="px-5 py-4 font-semibold">Mínimo</th>
                <th className="px-5 py-4 font-semibold">Estado</th>
                <th className="px-5 py-4 font-semibold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {cargando ? (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-gray-500">
                    Cargando...
                  </td>
                </tr>
              ) : filtrados.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-gray-500">
                    No hay insumos para mostrar
                  </td>
                </tr>
              ) : (
                filtrados.map((i, idx) => (
                  <tr
                    key={i.id}
                    className={`border-t border-black/5 hover:bg-menta/40 ${
                      idx % 2 === 1 ? 'bg-crema/60' : ''
                    }`}
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <span className="w-11 h-11 rounded-full bg-menta flex items-center justify-center text-2xl shrink-0">
                          {emojiCategoria(i.categorias_bodega?.nombre)}
                        </span>
                        <div>
                          <p className="font-bold text-marron">{i.nombre}</p>
                          {i.descripcion && (
                            <p className="text-xs text-gray-500">{i.descripcion}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-sm">{i.categorias_bodega?.nombre ?? '—'}</td>
                    <td className="px-5 py-3 text-sm">{i.unidad_medida}</td>
                    <td className="px-5 py-3 text-sm min-w-28">
                      <span className="font-bold text-marron">{num(i.stock_actual)}</span>
                      <div className="h-1.5 mt-1 rounded-full bg-gray-200 dark:bg-white/10 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${i.stock_bajo ? 'bg-red-500' : 'bg-bosque'}`}
                          style={{ width: `${relleno(i)}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-5 py-3 text-sm">{num(i.stock_minimo)}</td>
                    <td className="px-5 py-3">
                      <span
                        translate="no"
                        className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-bold ${
                          i.stock_bajo
                            ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-200'
                            : 'bg-menta text-bosque-oscuro'
                        }`}
                      >
                        {i.stock_bajo ? 'Stock bajo' : 'Suficiente'}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => abrirMovimiento(i)}
                          title="Registrar entrada o salida"
                          className={`${botonRedondo} bg-menta text-bosque hover:brightness-95`}
                        >
                          <ArrowRightLeft className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => abrirHistorial(i)}
                          title="Historial de movimientos"
                          className={`${botonRedondo} bg-sky-100 dark:bg-sky-900/30 text-sky-600 hover:brightness-95`}
                        >
                          <History className="w-5 h-5" />
                        </button>
                        {puedeEditar && (
                          <button
                            onClick={() => abrirEdicion(i)}
                            title="Editar"
                            className={`${botonRedondo} bg-menta text-bosque hover:brightness-95`}
                          >
                            <Pencil className="w-5 h-5" />
                          </button>
                        )}
                        {puedeEliminar && (
                          <button
                            onClick={() => eliminar(i)}
                            title="Eliminar"
                            className={`${botonRedondo} bg-pink-100 dark:bg-pink-900/30 text-red-600 hover:bg-pink-200`}
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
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
        <Modal titulo="Editar insumo" onCerrar={() => setEditando(null)}>
          <form onSubmit={guardarEdicion} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Nombre</label>
              <input
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                required
                className={campo}
              />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Categoría</label>
              <select
                value={categoriaEdit}
                onChange={(e) => setCategoriaEdit(e.target.value)}
                required
                className={campo}
              >
                {categorias.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Unidad de medida</label>
              <select value={unidad} onChange={(e) => setUnidad(e.target.value)} className={campo}>
                {[...new Set([...UNIDADES, editando.unidad_medida])].map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>

            <p className="text-xs text-gray-500">
              El stock no se edita aquí: cambia con las entradas y salidas de stock.
            </p>

            {errorEdicion && <p className="text-red-600 text-sm">{errorEdicion}</p>}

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

      {moviendo && (
        <Modal titulo={`Movimiento de stock: ${moviendo.nombre}`} onCerrar={() => setMoviendo(null)}>
          <form onSubmit={guardarMovimiento} className="space-y-4">
            <p className="text-sm text-gray-500">
              Stock actual: {num(moviendo.stock_actual)} {moviendo.unidad_medida}
            </p>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Tipo</label>
              <select
                value={tipoMov}
                onChange={(e) => cambiarTipo(e.target.value as Tipo)}
                className={campo}
              >
                {puedeEntrada && <option value="Entrada">Entrada (compra)</option>}
                <option value="Salida">Salida (consumo o merma)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Motivo</label>
              <select
                value={motivoMov}
                onChange={(e) => setMotivoMov(e.target.value)}
                className={campo}
              >
                {MOTIVOS[tipoMov].map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">
                Cantidad ({moviendo.unidad_medida})
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={cantidadMov}
                onChange={(e) => setCantidadMov(e.target.value)}
                required
                className={campo}
              />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Fecha</label>
              <input
                type="date"
                value={fechaMov}
                onChange={(e) => setFechaMov(e.target.value)}
                required
                className={campo}
              />
            </div>

            {errorMov && <p className="text-red-600 text-sm">{errorMov}</p>}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setMoviendo(null)}
                className="flex-1 border border-gray-300 rounded-lg py-2"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardando}
                className="flex-1 bg-bosque hover:bg-bosque-oscuro text-white font-semibold rounded-lg py-2 disabled:opacity-50"
              >
                {guardando ? 'Guardando...' : 'Registrar'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {historial && (
        <Modal titulo={`Historial: ${historial.nombre}`} onCerrar={() => setHistorial(null)}>
          {movimientos === null ? (
            <p className="text-sm text-gray-500">Cargando...</p>
          ) : movimientos.length === 0 ? (
            <p className="text-sm text-gray-500">Este insumo todavía no tiene movimientos.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-gray-500">
                  <th className="py-1 pr-3">Fecha</th>
                  <th className="py-1 pr-3">Tipo</th>
                  <th className="py-1 pr-3">Cantidad</th>
                  <th className="py-1">Motivo</th>
                </tr>
              </thead>
              <tbody>
                {[...movimientos]
                  .sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)))
                  .map((m) => (
                    <tr key={m.id} className="border-t border-gray-100">
                      <td className="py-1 pr-3">{new Date(m.fecha).toLocaleDateString('es-CO')}</td>
                      <td className="py-1 pr-3">{m.tipo}</td>
                      <td className="py-1 pr-3">{num(m.cantidad)}</td>
                      <td className="py-1">{m.motivo ?? '—'}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          )}
        </Modal>
      )}
    </div>
  )
}