import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Check,
  Hourglass,
  Pencil,
  Search,
  Trash2,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import { api } from '../api'
import { hoyLocal } from '../fechas'
import { aLista } from '../animalesLista'
import { puede } from '../permisos'
import Modal from '../components/Modal'
import BannerGranja from '../components/BannerGranja'
import { PieGranja } from '../components/BannerAlimentacion'

type Pestana = 'gastos' | 'ventas'

const CATEGORIAS = [
  'Alimentación',
  'Medicamentos',
  'Mano de obra',
  'Servicios',
  'Mantenimiento',
  'Transporte',
  'Otros',
]
const PRODUCTOS = ['Leche', 'Huevos', 'Bovino', 'Cerdo', 'Gallina']

const campo =
  'w-full border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-bosque/40'

const selector =
  'rounded-full border border-black/5 bg-white shadow-sm px-4 py-3 font-semibold text-marron focus:outline-none focus:ring-2 focus:ring-bosque/40'

const num = (v: unknown) => Number(v) || 0
const pesos = (n: number) =>
  n.toLocaleString('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })

const fechaDia = (f: string | null | undefined) =>
  f ? new Date(f).toLocaleDateString('es-CO', { timeZone: 'UTC' }) : '—'

const dia = (f: string | null | undefined) => (f ? String(f).slice(0, 10) : '')

const mensajeDe = (err: any, porDefecto: string) =>
  err.response?.data?.error?.message ?? porDefecto

function emojiCategoria(c?: string | null) {
  const n = (c ?? '').toLowerCase()
  if (/aliment/.test(n)) return '🌾'
  if (/medic/.test(n)) return '💊'
  if (/mano|obra|sueldo|salario/.test(n)) return '👷'
  if (/servic/.test(n)) return '💡'
  if (/manten|repar/.test(n)) return '🔧'
  if (/transp/.test(n)) return '🚚'
  return '💰'
}

function emojiProducto(p?: string | null) {
  const n = (p ?? '').toLowerCase()
  if (/leche/.test(n)) return '🥛'
  if (/huevo/.test(n)) return '🥚'
  if (/bovin|vaca|toro|novillo|ternero/.test(n)) return '🐄'
  if (/cerd|porc|lech[oó]n/.test(n)) return '🐖'
  if (/gallin|pollo|ave/.test(n)) return '🐔'
  return '🛒'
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
        <p className={`font-display font-extrabold text-3xl leading-9 ${colorValor}`}>{valor}</p>
      </div>
      <span className="pointer-events-none absolute top-4 right-5 w-4 h-1 rounded bg-bosque/60 rotate-[-55deg]" />
      <span className="pointer-events-none absolute top-7 right-4 w-4 h-1 rounded bg-bosque/60 rotate-[20deg]" />
    </div>
  )
}

export default function Finanzas() {
  const edita = puede('finanzas.editar')

  const [pestana, setPestana] = useState<Pestana>('gastos')
  const [gastos, setGastos] = useState<any[]>([])
  const [ventas, setVentas] = useState<any[]>([])
  const [texto, setTexto] = useState('')
  const [estadoVenta, setEstadoVenta] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const [trabajando, setTrabajando] = useState<number | null>(null)

  // Formulario de gasto
  const [gastoAbierto, setGastoAbierto] = useState(false)
  const [gastoId, setGastoId] = useState<number | null>(null)
  const [gCategoria, setGCategoria] = useState('')
  const [gDescripcion, setGDescripcion] = useState('')
  const [gMonto, setGMonto] = useState('')
  const [gFecha, setGFecha] = useState(hoyLocal())
  const [gMetodo, setGMetodo] = useState('')

  // Formulario de venta
  const [ventaAbierta, setVentaAbierta] = useState(false)
  const [ventaId, setVentaId] = useState<number | null>(null)
  const [vProducto, setVProducto] = useState('')
  const [vCantidad, setVCantidad] = useState('')
  const [vPrecio, setVPrecio] = useState('')
  const [vComprador, setVComprador] = useState('')
  const [vFecha, setVFecha] = useState(hoyLocal())
  const [vEstado, setVEstado] = useState('Pagado')
  const [vFechaPago, setVFechaPago] = useState('')
  const [vFechaLimite, setVFechaLimite] = useState('')

  const [guardando, setGuardando] = useState(false)
  const [errorForm, setErrorForm] = useState('')

  const cargar = useCallback(async () => {
    const [g, v] = await Promise.allSettled([api.get('/gastos'), api.get('/ventas')])
    if (g.status === 'fulfilled') setGastos(aLista(g.value.data))
    if (v.status === 'fulfilled') setVentas(aLista(v.value.data))
    setError(
      g.status === 'rejected' || v.status === 'rejected'
        ? 'No se pudieron cargar todas las cifras de finanzas'
        : '',
    )
  }, [])

  useEffect(() => {
    cargar().finally(() => setCargando(false))
  }, [cargar])

  // ---------- Totales ----------
  const pagada = (v: any) => (v.estado_pago ?? 'Pagado') !== 'Pendiente'
  const totalGastos = gastos.reduce((s, g) => s + num(g.monto), 0)
  const totalVentas = ventas.filter(pagada).reduce((s, v) => s + num(v.total), 0)
  const porCobrar = ventas.filter((v) => !pagada(v)).reduce((s, v) => s + num(v.total), 0)
  const diferencia = totalVentas - totalGastos

  const q = texto.trim().toLowerCase()
  const gastosVisibles = gastos
    .filter(
      (g) =>
        !q ||
        (g.categoria ?? '').toLowerCase().includes(q) ||
        (g.descripcion ?? '').toLowerCase().includes(q),
    )
    .sort((a, b) => dia(b.fecha).localeCompare(dia(a.fecha)) || b.id - a.id)

  const ventasVisibles = ventas
    .filter((v) => !estadoVenta || (v.estado_pago ?? 'Pagado') === estadoVenta)
    .filter(
      (v) =>
        !q ||
        (v.producto ?? '').toLowerCase().includes(q) ||
        (v.comprador ?? '').toLowerCase().includes(q),
    )
    .sort((a, b) => dia(b.fecha).localeCompare(dia(a.fecha)) || b.id - a.id)

  // ---------- Gastos ----------
  const abrirGasto = (g?: any) => {
    setErrorForm('')
    setGastoId(g?.id ?? null)
    setGCategoria(g?.categoria ?? '')
    setGDescripcion(g?.descripcion ?? '')
    setGMonto(g ? String(num(g.monto)) : '')
    setGFecha(g?.fecha ? dia(g.fecha) : hoyLocal())
    setGMetodo(g?.metodo_pago ?? '')
    setGastoAbierto(true)
  }

  const guardarGasto = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorForm('')
    setGuardando(true)
    const body: Record<string, unknown> = {
      categoria: gCategoria.trim(),
      descripcion: gDescripcion.trim() || undefined,
      monto: Number(gMonto),
      fecha: gFecha,
      // En edición, null borra el medio de pago; omitirlo lo deja igual
      metodo_pago: gMetodo || (gastoId ? null : undefined),
    }
    try {
      if (gastoId) await api.put(`/gastos/${gastoId}`, body)
      else await api.post('/gastos', body)
      setGastoAbierto(false)
      await cargar()
      setAviso(gastoId ? 'Gasto actualizado.' : 'Gasto registrado.')
    } catch (err: any) {
      setErrorForm(mensajeDe(err, 'No se pudo guardar el gasto'))
    } finally {
      setGuardando(false)
    }
  }

  const eliminarGasto = async (g: any) => {
    if (!window.confirm(`¿Eliminar el gasto de ${pesos(num(g.monto))}? No se puede deshacer.`)) return
    setError('')
    setAviso('')
    try {
      await api.delete(`/gastos/${g.id}`)
      await cargar()
      setAviso('Gasto eliminado.')
    } catch (err: any) {
      setError(mensajeDe(err, 'No se pudo eliminar el gasto'))
    }
  }

  // ---------- Ventas ----------
  const abrirVenta = (v?: any) => {
    setErrorForm('')
    setVentaId(v?.id ?? null)
    setVProducto(v?.producto ?? '')
    setVCantidad(v ? String(num(v.cantidad)) : '')
    setVPrecio(v ? String(num(v.precio_unitario)) : '')
    setVComprador(v?.comprador ?? '')
    setVFecha(v?.fecha ? dia(v.fecha) : hoyLocal())
    setVEstado(v?.estado_pago ?? 'Pagado')
    setVFechaPago(v?.fecha_pago ? dia(v.fecha_pago) : '')
    setVFechaLimite(v?.fecha_limite_pago ? dia(v.fecha_limite_pago) : '')
    setVentaAbierta(true)
  }

  const guardarVenta = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorForm('')
    setGuardando(true)
    const body: Record<string, unknown> = {
      producto: vProducto.trim(),
      cantidad: Number(vCantidad),
      precio_unitario: Number(vPrecio),
      comprador: vComprador.trim() || undefined,
      fecha: vFecha,
      estado_pago: vEstado,
    }
    if (vEstado === 'Pagado') body.fecha_pago = vFechaPago || undefined
    else body.fecha_limite_pago = vFechaLimite || (ventaId ? null : undefined)
    try {
      if (ventaId) await api.put(`/ventas/${ventaId}`, body)
      else await api.post('/ventas', body)
      setVentaAbierta(false)
      await cargar()
      setAviso(ventaId ? 'Venta actualizada.' : 'Venta registrada.')
    } catch (err: any) {
      setErrorForm(mensajeDe(err, 'No se pudo guardar la venta'))
    } finally {
      setGuardando(false)
    }
  }

  const marcarPagada = async (v: any) => {
    setError('')
    setAviso('')
    setTrabajando(v.id)
    try {
      await api.put(`/ventas/${v.id}`, { estado_pago: 'Pagado', fecha_pago: hoyLocal() })
      await cargar()
      setAviso('Venta marcada como pagada.')
    } catch (err: any) {
      setError(mensajeDe(err, 'No se pudo marcar como pagada'))
    } finally {
      setTrabajando(null)
    }
  }

  const eliminarVenta = async (v: any) => {
    if (!window.confirm(`¿Eliminar la venta de ${v.producto}? No se puede deshacer.`)) return
    setError('')
    setAviso('')
    try {
      await api.delete(`/ventas/${v.id}`)
      await cargar()
      setAviso('Venta eliminada.')
    } catch (err: any) {
      setError(mensajeDe(err, 'No se pudo eliminar la venta'))
    }
  }

  const botonRedondo = 'w-10 h-10 rounded-full flex items-center justify-center transition'
  const pestanaClase = (activa: boolean) =>
    `rounded-full px-6 py-3 font-bold shadow-sm transition ${
      activa ? 'bg-bosque text-white' : 'bg-white text-bosque-oscuro hover:bg-menta'
    }`

  const hoy = hoyLocal()
  const totalPrevio = num(vCantidad) * num(vPrecio)

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-5">
      <BannerGranja
        titulo="Finanzas"
        subtitulo="Ventas, gastos y el balance de tu finca"
        accionTexto={edita ? (pestana === 'gastos' ? 'Nuevo gasto' : 'Nueva venta') : undefined}
        onAccion={edita ? () => (pestana === 'gastos' ? abrirGasto() : abrirVenta()) : undefined}
      />

      {error && <p className="text-red-600">{error}</p>}
      {aviso && <p className="text-bosque text-sm">{aviso}</p>}

      {/* Fichas */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Ficha
          icono={TrendingUp}
          fondo="bg-menta text-bosque"
          titulo="Ventas"
          valor={cargando ? '…' : pesos(totalVentas)}
        />
        <Ficha
          icono={TrendingDown}
          fondo="bg-red-100 text-red-600 dark:bg-red-900/30"
          titulo="Gastos"
          valor={cargando ? '…' : pesos(totalGastos)}
          colorValor="text-red-600"
        />
        <Ficha
          icono={Wallet}
          fondo="bg-sky-100 text-sky-600 dark:bg-sky-900/30"
          titulo="Diferencia"
          valor={cargando ? '…' : pesos(diferencia)}
          colorValor={diferencia < 0 ? 'text-red-600' : 'text-bosque'}
        />
        <Ficha
          icono={Hourglass}
          fondo="bg-amber-100 text-amber-600 dark:bg-amber-900/30"
          titulo="Por cobrar"
          valor={cargando ? '…' : pesos(porCobrar)}
          colorValor="text-amber-600"
        />
      </section>

      {/* Pestañas y filtros */}
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={() => setPestana('gastos')} className={pestanaClase(pestana === 'gastos')}>
          Gastos
        </button>
        <button onClick={() => setPestana('ventas')} className={pestanaClase(pestana === 'ventas')}>
          Ventas
        </button>

        <div className="relative flex-1 min-w-56">
          <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder={
              pestana === 'gastos'
                ? 'Buscar por categoría o descripción...'
                : 'Buscar por producto o comprador...'
            }
            className="w-full rounded-full bg-white shadow-sm border border-black/5 pl-12 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-bosque/40"
          />
        </div>

        {pestana === 'ventas' && (
          <select
            value={estadoVenta}
            onChange={(e) => setEstadoVenta(e.target.value)}
            className={selector}
          >
            <option value="">Todos los pagos</option>
            <option value="Pagado">Pagadas</option>
            <option value="Pendiente">Pendientes</option>
          </select>
        )}

        <Link
          to="/finanzas/balance"
          className="flex items-center gap-2 rounded-full bg-white shadow-sm px-5 py-3 font-semibold text-bosque hover:bg-menta"
        >
          <TrendingUp className="w-5 h-5" />
          Balance y precios
        </Link>
      </div>

      {/* Tabla de gastos */}
      {pestana === 'gastos' && (
        <div className="rounded-3xl overflow-hidden shadow bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-bosque text-white">
                <tr>
                  <th className="px-5 py-4 font-semibold">Fecha</th>
                  <th className="px-5 py-4 font-semibold">Categoría</th>
                  <th className="px-5 py-4 font-semibold">Descripción</th>
                  <th className="px-5 py-4 font-semibold">Medio de pago</th>
                  <th className="px-5 py-4 font-semibold">Monto</th>
                  {edita && <th className="px-5 py-4 font-semibold text-right">Acciones</th>}
                </tr>
              </thead>
              <tbody>
                {cargando ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-gray-500">
                      Cargando...
                    </td>
                  </tr>
                ) : gastosVisibles.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-gray-500">
                      No hay gastos para mostrar
                    </td>
                  </tr>
                ) : (
                  gastosVisibles.map((g, i) => (
                    <tr
                      key={g.id}
                      className={`border-t border-black/5 hover:bg-menta/40 ${
                        i % 2 === 1 ? 'bg-crema/60' : ''
                      }`}
                    >
                      <td className="px-5 py-3 text-sm whitespace-nowrap">{fechaDia(g.fecha)}</td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <span className="w-10 h-10 rounded-full bg-menta flex items-center justify-center text-xl shrink-0">
                            {emojiCategoria(g.categoria)}
                          </span>
                          <span className="font-bold text-marron">{g.categoria}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-sm text-gray-600">{g.descripcion || '—'}</td>
                      <td className="px-5 py-3 text-sm">{g.metodo_pago ?? '—'}</td>
                      <td className="px-5 py-3 text-sm font-bold text-red-600">
                        {pesos(num(g.monto))}
                      </td>
                      {edita && (
                        <td className="px-5 py-3">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => abrirGasto(g)}
                              title="Editar"
                              className={`${botonRedondo} bg-menta text-bosque hover:brightness-95`}
                            >
                              <Pencil className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => eliminarGasto(g)}
                              title="Eliminar"
                              className={`${botonRedondo} bg-pink-100 dark:bg-pink-900/30 text-red-600 hover:bg-pink-200`}
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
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
      )}

      {/* Tabla de ventas */}
      {pestana === 'ventas' && (
        <div className="rounded-3xl overflow-hidden shadow bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-bosque text-white">
                <tr>
                  <th className="px-5 py-4 font-semibold">Fecha</th>
                  <th className="px-5 py-4 font-semibold">Producto</th>
                  <th className="px-5 py-4 font-semibold">Cantidad</th>
                  <th className="px-5 py-4 font-semibold">Precio unitario</th>
                  <th className="px-5 py-4 font-semibold">Total</th>
                  <th className="px-5 py-4 font-semibold">Comprador</th>
                  <th className="px-5 py-4 font-semibold">Pago</th>
                  {edita && <th className="px-5 py-4 font-semibold text-right">Acciones</th>}
                </tr>
              </thead>
              <tbody>
                {cargando ? (
                  <tr>
                    <td colSpan={8} className="px-5 py-8 text-center text-gray-500">
                      Cargando...
                    </td>
                  </tr>
                ) : ventasVisibles.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-5 py-8 text-center text-gray-500">
                      No hay ventas para mostrar
                    </td>
                  </tr>
                ) : (
                  ventasVisibles.map((v, i) => {
                    const pendiente = !pagada(v)
                    const vencida =
                      pendiente && v.fecha_limite_pago && dia(v.fecha_limite_pago) < hoy
                    return (
                      <tr
                        key={v.id}
                        className={`border-t border-black/5 hover:bg-menta/40 ${
                          i % 2 === 1 ? 'bg-crema/60' : ''
                        }`}
                      >
                        <td className="px-5 py-3 text-sm whitespace-nowrap">{fechaDia(v.fecha)}</td>
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <span className="w-10 h-10 rounded-full bg-menta flex items-center justify-center text-xl shrink-0">
                              {emojiProducto(v.producto)}
                            </span>
                            <span className="font-bold text-marron">{v.producto}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3 text-sm">{num(v.cantidad).toLocaleString('es-CO')}</td>
                        <td className="px-5 py-3 text-sm">{pesos(num(v.precio_unitario))}</td>
                        <td className="px-5 py-3 text-sm font-bold text-bosque">
                          {pesos(num(v.total))}
                        </td>
                        <td className="px-5 py-3 text-sm">{v.comprador || '—'}</td>
                        <td className="px-5 py-3 text-sm">
                          <span
                            translate="no"
                            className={`inline-flex rounded-full px-3 py-1 text-sm font-bold ${
                              pendiente
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200'
                                : 'bg-menta text-bosque-oscuro'
                            }`}
                          >
                            {pendiente ? 'Pendiente' : 'Pagado'}
                          </span>
                          {pendiente && v.fecha_limite_pago && (
                            <span
                              className={`block text-xs mt-1 ${
                                vencida ? 'text-red-600 font-semibold' : 'text-gray-500'
                              }`}
                            >
                              {vencida ? 'Venció' : 'Límite'}: {fechaDia(v.fecha_limite_pago)}
                            </span>
                          )}
                        </td>
                        {edita && (
                          <td className="px-5 py-3">
                            <div className="flex items-center justify-end gap-2 flex-wrap">
                              {pendiente && (
                                <button
                                  onClick={() => marcarPagada(v)}
                                  disabled={trabajando === v.id}
                                  title="Marcar como pagada"
                                  className="flex items-center gap-1 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold px-4 py-2 disabled:opacity-50"
                                >
                                  <Check className="w-4 h-4" />
                                  Pagada
                                </button>
                              )}
                              <button
                                onClick={() => abrirVenta(v)}
                                title="Editar"
                                className={`${botonRedondo} bg-menta text-bosque hover:brightness-95`}
                              >
                                <Pencil className="w-5 h-5" />
                              </button>
                              <button
                                onClick={() => eliminarVenta(v)}
                                title="Eliminar"
                                className={`${botonRedondo} bg-pink-100 dark:bg-pink-900/30 text-red-600 hover:bg-pink-200`}
                              >
                                <Trash2 className="w-5 h-5" />
                              </button>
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
      )}

      {/* Pie sin letrero, como en el diseño */}
      <div className="[&_.z-10]:hidden">
        <PieGranja />
      </div>

      {gastoAbierto && (
        <Modal titulo={gastoId ? 'Editar gasto' : 'Nuevo gasto'} onCerrar={() => setGastoAbierto(false)}>
          <form onSubmit={guardarGasto} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Categoría</label>
              <input
                list="categorias-gasto"
                value={gCategoria}
                onChange={(e) => setGCategoria(e.target.value)}
                required
                maxLength={30}
                className={campo}
              />
              <datalist id="categorias-gasto">
                {CATEGORIAS.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Descripción (opcional)</label>
              <input
                value={gDescripcion}
                onChange={(e) => setGDescripcion(e.target.value)}
                className={campo}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Monto</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={gMonto}
                  onChange={(e) => setGMonto(e.target.value)}
                  required
                  className={campo}
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Fecha</label>
                <input
                  type="date"
                  value={gFecha}
                  onChange={(e) => setGFecha(e.target.value)}
                  required
                  className={campo}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Medio de pago</label>
              <select value={gMetodo} onChange={(e) => setGMetodo(e.target.value)} className={campo}>
                <option value="">Sin especificar</option>
                <option value="Efectivo">Efectivo</option>
                <option value="Transferencia">Transferencia</option>
              </select>
            </div>
            {errorForm && <p className="text-red-600 text-sm">{errorForm}</p>}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setGastoAbierto(false)}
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

      {ventaAbierta && (
        <Modal titulo={ventaId ? 'Editar venta' : 'Nueva venta'} onCerrar={() => setVentaAbierta(false)}>
          <form onSubmit={guardarVenta} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Producto</label>
              <input
                list="productos-venta"
                value={vProducto}
                onChange={(e) => setVProducto(e.target.value)}
                required
                maxLength={50}
                className={campo}
              />
              <datalist id="productos-venta">
                {PRODUCTOS.map((p) => (
                  <option key={p} value={p} />
                ))}
              </datalist>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Cantidad</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={vCantidad}
                  onChange={(e) => setVCantidad(e.target.value)}
                  required
                  className={campo}
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Precio unitario</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={vPrecio}
                  onChange={(e) => setVPrecio(e.target.value)}
                  required
                  className={campo}
                />
              </div>
            </div>
            <p className="text-sm text-gray-600">
              Total: <span className="font-bold text-bosque">{pesos(totalPrevio)}</span>
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Comprador (opcional)</label>
                <input
                  value={vComprador}
                  onChange={(e) => setVComprador(e.target.value)}
                  maxLength={100}
                  className={campo}
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Fecha de la venta</label>
                <input
                  type="date"
                  value={vFecha}
                  onChange={(e) => setVFecha(e.target.value)}
                  required
                  className={campo}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Estado del pago</label>
                <select value={vEstado} onChange={(e) => setVEstado(e.target.value)} className={campo}>
                  <option value="Pagado">Pagado</option>
                  <option value="Pendiente">Pendiente</option>
                </select>
              </div>
              {vEstado === 'Pagado' ? (
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Fecha de pago</label>
                  <input
                    type="date"
                    value={vFechaPago}
                    onChange={(e) => setVFechaPago(e.target.value)}
                    className={campo}
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Fecha límite de pago</label>
                  <input
                    type="date"
                    value={vFechaLimite}
                    min={vFecha}
                    onChange={(e) => setVFechaLimite(e.target.value)}
                    className={campo}
                  />
                </div>
              )}
            </div>
            {errorForm && <p className="text-red-600 text-sm">{errorForm}</p>}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setVentaAbierta(false)}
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