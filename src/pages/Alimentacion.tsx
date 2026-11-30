import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CalendarDays, PawPrint, Search, Settings, Trash2, UtensilsCrossed, Weight } from 'lucide-react'
import { api } from '../api'
import { hoyLocal } from '../fechas'
import { aLista, cargarAnimales, etiquetaAnimal } from '../animalesLista'
import type { AnimalResumen } from '../animalesLista'
import { puede } from '../permisos'
import Modal from '../components/Modal'
import SelectorAnimal from '../components/SelectorAnimal'
import BannerAlimentacion, { PieGranja } from '../components/BannerAlimentacion'

const ALIMENTOS = ['Concentrado', 'Heno', 'Pasto', 'Sal mineralizada', 'Maíz', 'Silo']
const UNIDADES = ['Kg', 'Bulto', 'Ltr', 'Unidad', 'Arroba']

const campo =
  'w-full border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-bosque/40'

const fechaDia = (f: string | null | undefined) =>
  f ? new Date(f).toLocaleDateString('es-CO', { timeZone: 'UTC' }) : '—'

function emojiAlimento(tipo: string) {
  const n = (tipo ?? '').toLowerCase()
  if (/concentr/.test(n)) return '🌾'
  if (/heno|pasto|forraje/.test(n)) return '🌿'
  if (/ma[ií]z/.test(n)) return '🌽'
  if (/\bsal\b|sal /.test(n)) return '🧂'
  if (/silo/.test(n)) return '🥬'
  if (/agua/.test(n)) return '💧'
  return '🥣'
}

function tipoEspecie(nombre?: string | null) {
  const n = (nombre ?? '').toLowerCase()
  if (/bovin|vaca|toro|ganad/.test(n)) return { emoji: '🐄', fondo: 'bg-menta' }
  if (/cerd|porc/.test(n)) return { emoji: '🐖', fondo: 'bg-pink-100 dark:bg-pink-900/30' }
  if (/gallin|ave/.test(n)) return { emoji: '🐔', fondo: 'bg-amber-100 dark:bg-amber-900/30' }
  return { emoji: '🐾', fondo: 'bg-gray-200 dark:bg-white/10' }
}

export default function Alimentacion() {
  const [params] = useSearchParams()
  const animalFiltro = params.get('animal') ?? ''
  const puedeEliminar = puede('registros.eliminar')

  const [registros, setRegistros] = useState<any[]>([])
  const [animales, setAnimales] = useState<AnimalResumen[]>([])
  const [especies, setEspecies] = useState<{ id: number; nombre: string }[]>([])
  const [texto, setTexto] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const [abierto, setAbierto] = useState(params.get('nuevo') === '1')
  const [animalId, setAnimalId] = useState(animalFiltro)
  const [alimento, setAlimento] = useState('')
  const [cantidad, setCantidad] = useState('')
  const [unidad, setUnidad] = useState('Kg')
  const [fecha, setFecha] = useState(hoyLocal())
  const [guardando, setGuardando] = useState(false)
  const [errorForm, setErrorForm] = useState('')

  const cargar = useCallback(async () => {
    const [r, a, e] = await Promise.allSettled([
      api.get('/alimentacion'),
      cargarAnimales(),
      api.get('/especies'),
    ])
    if (r.status === 'fulfilled') {
      setRegistros(aLista(r.value.data))
      setError('')
    } else {
      setError('No se pudo cargar la alimentación')
    }
    setAnimales(a.status === 'fulfilled' ? a.value : [])
    setEspecies(e.status === 'fulfilled' ? aLista(e.value.data) : [])
  }, [])

  useEffect(() => {
    void cargar().finally(() => setCargando(false))
  }, [cargar])

  const animalDe = (id: number) => animales.find((a) => a.id === id)
  const especieDe = (id: number) => {
    const a = animalDe(id)
    return especies.find((s) => s.id === a?.especie_id)?.nombre ?? null
  }

  const visibles = registros
    .filter((r) => !animalFiltro || r.animal_id === Number(animalFiltro))
    .filter((r) => {
      const q = texto.trim().toLowerCase()
      if (!q) return true
      const a = animalDe(r.animal_id)
      return (
        r.tipo_alimento?.toLowerCase().includes(q) ||
        (a?.nombre ?? '').toLowerCase().includes(q) ||
        a?.codigo?.toLowerCase().includes(q)
      )
    })
    .sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)) || b.id - a.id)

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorForm('')
    setGuardando(true)
    try {
      await api.post('/alimentacion', {
        animal_id: Number(animalId),
        tipo_alimento: alimento.trim(),
        cantidad: Number(cantidad),
        unidad,
        fecha,
      })
      setAbierto(false)
      setAlimento('')
      setCantidad('')
      await cargar()
    } catch (err: any) {
      setErrorForm(err.response?.data?.error?.message ?? 'No se pudo guardar el registro')
    } finally {
      setGuardando(false)
    }
  }

  const eliminar = async (r: any) => {
    if (!window.confirm('¿Eliminar este registro de alimentación?')) return
    setError('')
    try {
      await api.delete(`/alimentacion/${r.id}`)
      await cargar()
    } catch (err: any) {
      setError(err.response?.data?.error?.message ?? 'No se pudo eliminar el registro')
    }
  }

  const abrirForm = () => {
    setErrorForm('')
    setAbierto(true)
  }

  const mes = hoyLocal().slice(0, 7)
  const delMes = registros.filter((r) => String(r.fecha).startsWith(mes)).length

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-5">
      <BannerAlimentacion
        total={registros.length}
        delMes={delMes}
        cargando={cargando}
        onRegistrar={abrirForm}
      />

      {error && <p className="text-red-600">{error}</p>}

      {animalFiltro && (
        <p className="text-sm text-gray-600">
          Mostrando solo a {etiquetaAnimal(animalDe(Number(animalFiltro)), Number(animalFiltro))}.{' '}
          <Link to="/alimentacion" className="text-bosque hover:underline">
            Ver todos
          </Link>
        </p>
      )}

      {/* Buscador */}
      <div className="relative">
        <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Buscar por alimento o animal..."
          aria-label="Buscar por alimento o animal"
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
                    <PawPrint className="w-5 h-5" /> Animal
                  </span>
                </th>
                <th className="px-5 py-4 font-semibold">
                  <span className="inline-flex items-center gap-2">
                    <UtensilsCrossed className="w-5 h-5" /> Alimento
                  </span>
                </th>
                <th className="px-5 py-4 font-semibold">
                  <span className="inline-flex items-center gap-2">
                    <Weight className="w-5 h-5" /> Cantidad
                  </span>
                </th>
                {puedeEliminar && (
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
                  <td colSpan={5} className="px-5 py-8 text-center text-gray-500">
                    Cargando...
                  </td>
                </tr>
              ) : visibles.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-gray-500">
                    No hay registros de alimentación
                  </td>
                </tr>
              ) : (
                visibles.map((r, i) => {
                  const tipo = tipoEspecie(especieDe(r.animal_id))
                  return (
                    <tr
                      key={r.id}
                      className={`border-t border-black/5 hover:bg-menta/40 ${
                        i % 2 === 1 ? 'bg-crema/60' : ''
                      }`}
                    >
                      <td className="px-5 py-3 text-sm">
                        <span className="inline-flex items-center gap-2 text-marron">
                          <CalendarDays className="w-5 h-5 text-gray-400" />
                          {fechaDia(r.fecha)}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-sm">
                        <span className="inline-flex items-center gap-3">
                          <span
                            className={`w-10 h-10 rounded-full flex items-center justify-center text-2xl shrink-0 ${tipo.fondo}`}
                          >
                            {tipo.emoji}
                          </span>
                          <Link
                            to={`/animales/${r.animal_id}`}
                            className="text-bosque font-semibold hover:underline"
                          >
                            {etiquetaAnimal(animalDe(r.animal_id), r.animal_id)}
                          </Link>
                        </span>
                      </td>
                      <td className="px-5 py-3 text-sm">
                        <span className="inline-flex items-center gap-2 text-marron font-semibold">
                          <span className="text-2xl">{emojiAlimento(r.tipo_alimento)}</span>
                          {r.tipo_alimento}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-sm">
                        <span className="inline-flex items-center gap-2 text-marron font-semibold">
                          <Weight className="w-5 h-5 text-amber-700" />
                          {Number(r.cantidad).toLocaleString('es-CO')} {r.unidad}
                        </span>
                      </td>
                      {puedeEliminar && (
                        <td className="px-5 py-3">
                          <button
                            type="button"
                            onClick={() => void eliminar(r)}
                            title="Eliminar"
                            aria-label="Eliminar"
                            className="w-10 h-10 rounded-xl bg-pink-100 hover:bg-pink-200 dark:bg-pink-900/30 flex items-center justify-center text-red-600"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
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

      <PieGranja />

      {abierto && (
        <Modal titulo="Registrar alimentación" onCerrar={() => setAbierto(false)}>
          <form onSubmit={guardar} className="space-y-4">
            <SelectorAnimal etiqueta="Animal" valor={animalId} onCambio={setAnimalId} requerido />

            <div>
              <label htmlFor="ali-alimento" className="block text-sm text-gray-600 mb-1">
                Tipo de alimento
              </label>
              <input
                id="ali-alimento"
                list="alimentos"
                value={alimento}
                onChange={(e) => setAlimento(e.target.value)}
                required
                maxLength={50}
                className={campo}
              />
              <datalist id="alimentos">
                {ALIMENTOS.map((a) => (
                  <option key={a} value={a} />
                ))}
              </datalist>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="ali-cantidad" className="block text-sm text-gray-600 mb-1">
                  Cantidad
                </label>
                <input
                  id="ali-cantidad"
                  type="number"
                  min="0"
                  step="0.01"
                  value={cantidad}
                  onChange={(e) => setCantidad(e.target.value)}
                  required
                  className={campo}
                />
              </div>
              <div>
                <label htmlFor="ali-unidad" className="block text-sm text-gray-600 mb-1">
                  Unidad
                </label>
                <input
                  id="ali-unidad"
                  list="unidades-alimento"
                  value={unidad}
                  onChange={(e) => setUnidad(e.target.value)}
                  required
                  maxLength={20}
                  className={campo}
                />
                <datalist id="unidades-alimento">
                  {UNIDADES.map((u) => (
                    <option key={u} value={u} />
                  ))}
                </datalist>
              </div>
            </div>

            <div>
              <label htmlFor="ali-fecha" className="block text-sm text-gray-600 mb-1">
                Fecha
              </label>
              <input
                id="ali-fecha"
                type="date"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                required
                className={campo}
              />
            </div>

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
                disabled={guardando || !animalId}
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