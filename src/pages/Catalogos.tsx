import { useCallback, useEffect, useState } from 'react'
import { PawPrint, Pencil, Plus, Search, ShoppingBasket, Trash2 } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { api } from '../api'
import { aLista } from '../animalesLista'
import Modal from '../components/Modal'
import BannerCatalogos from '../components/BannerCatalogos'
import { PieGranja } from '../components/BannerAlimentacion'

interface Especie {
  id: number
  nombre: string
}

type Pestana = 'especies' | 'razas' | 'categorias'

const campo =
  'w-full border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-bosque/40'

function Seccion({
  ruta,
  singular,
  conEspecie,
  especies,
  avisoEliminar,
  alCambiar,
}: {
  ruta: string
  singular: string
  conEspecie?: boolean
  especies: Especie[]
  avisoEliminar: string
  alCambiar?: () => void
}) {
  const [items, setItems] = useState<any[]>([])
  const [texto, setTexto] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const [abierto, setAbierto] = useState(false)
  const [editandoId, setEditandoId] = useState<number | null>(null)
  const [nombre, setNombre] = useState('')
  const [especieId, setEspecieId] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [errorForm, setErrorForm] = useState('')

  const cargar = useCallback(
    () =>
      api
        .get(ruta)
        .then((r) => {
          setItems(aLista(r.data))
          setError('')
        })
        .catch(() => setError(`No se pudo cargar la lista de ${singular}s`)),
    [ruta, singular],
  )

  useEffect(() => {
    setCargando(true)
    cargar().finally(() => setCargando(false))
  }, [cargar])

  const abrirForm = (it?: any) => {
    setErrorForm('')
    setEditandoId(it?.id ?? null)
    setNombre(it?.nombre ?? '')
    setEspecieId(it?.especie_id ? String(it.especie_id) : '')
    setAbierto(true)
  }

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorForm('')
    setGuardando(true)
    const body: Record<string, unknown> = { nombre: nombre.trim() }
    if (conEspecie) body.especie_id = Number(especieId)
    try {
      if (editandoId) await api.put(`${ruta}/${editandoId}`, body)
      else await api.post(ruta, body)
      setAbierto(false)
      await cargar()
      alCambiar?.()
    } catch (err: any) {
      setErrorForm(
        err.response?.status === 409
          ? (err.response?.data?.error?.message ?? 'Ya existe un registro con ese nombre')
          : (err.response?.data?.error?.message ?? 'No se pudo guardar'),
      )
    } finally {
      setGuardando(false)
    }
  }

  const eliminar = async (it: any) => {
    if (!window.confirm(`¿Eliminar "${it.nombre}"? ${avisoEliminar}`)) return
    setError('')
    try {
      await api.delete(`${ruta}/${it.id}`)
      await cargar()
      alCambiar?.()
    } catch (err: any) {
      setError(err.response?.data?.error?.message ?? `No se pudo eliminar ${singular}`)
    }
  }

  const visibles = items
    .filter((it) => it.nombre?.toLowerCase().includes(texto.trim().toLowerCase()))
    .sort((a, b) => a.nombre.localeCompare(b.nombre))

  const columnas = conEspecie ? 3 : 2

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-56">
          <Search className="w-5 h-5 text-gray-500 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Buscar..."
            className="w-full rounded-full bg-white shadow-sm border border-black/5 pl-12 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-bosque/40"
          />
        </div>

        <div className="relative">
          <button
            onClick={() => abrirForm()}
            className="flex items-center gap-2 bg-bosque hover:bg-bosque-oscuro text-white font-semibold rounded-full px-6 py-3 shadow-md"
          >
            <Plus className="w-5 h-5" />
            Nueva {singular}
          </button>
          {/* Destellos */}
          <span className="pointer-events-none absolute -top-2 -right-3 w-4 h-1 rounded bg-amber-400 rotate-[-50deg]" />
          <span className="pointer-events-none absolute top-1 -right-5 w-4 h-1 rounded bg-amber-400 rotate-[-15deg]" />
          <span className="pointer-events-none absolute top-4 -right-4 w-4 h-1 rounded bg-amber-400 rotate-[20deg]" />
        </div>
      </div>

      {error && <p className="text-red-600">{error}</p>}

      <div className="rounded-3xl overflow-hidden shadow bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-bosque text-white">
              <tr>
                <th className="px-6 py-4 font-bold">Nombre</th>
                {conEspecie && <th className="px-6 py-4 font-bold">Especie</th>}
                <th className="px-6 py-4 font-bold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {cargando ? (
                <tr>
                  <td colSpan={columnas} className="px-6 py-8 text-center text-gray-500">
                    Cargando...
                  </td>
                </tr>
              ) : visibles.length === 0 ? (
                <tr>
                  <td colSpan={columnas} className="px-6 py-8 text-center text-gray-500">
                    No hay registros
                  </td>
                </tr>
              ) : (
                visibles.map((it, i) => (
                  <tr
                    key={it.id}
                    className={`border-t border-black/5 hover:bg-menta/40 ${
                      i % 2 === 1 ? 'bg-crema/60' : ''
                    }`}
                  >
                    <td className="px-6 py-3 font-bold text-marron">{it.nombre}</td>
                    {conEspecie && (
                      <td className="px-6 py-3 text-sm">
                        <span className="inline-flex items-center rounded-full bg-menta text-bosque-oscuro px-3 py-1 font-semibold">
                          {it.especies?.nombre ??
                            especies.find((s) => s.id === it.especie_id)?.nombre ??
                            '—'}
                        </span>
                      </td>
                    )}
                    <td className="px-6 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => abrirForm(it)}
                          title="Editar"
                          className="w-11 h-11 rounded-xl bg-menta hover:brightness-95 flex items-center justify-center text-bosque"
                        >
                          <Pencil className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => eliminar(it)}
                          title="Eliminar"
                          className="w-11 h-11 rounded-xl bg-pink-100 hover:bg-pink-200 dark:bg-pink-900/30 flex items-center justify-center text-red-600"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {abierto && (
        <Modal
          titulo={editandoId ? `Editar ${singular}` : `Nueva ${singular}`}
          onCerrar={() => setAbierto(false)}
        >
          <form onSubmit={guardar} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Nombre</label>
              <input
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                required
                maxLength={50}
                className={campo}
              />
            </div>
            {conEspecie && (
              <div>
                <label className="block text-sm text-gray-600 mb-1">Especie</label>
                <select
                  value={especieId}
                  onChange={(e) => setEspecieId(e.target.value)}
                  required
                  className={campo}
                >
                  <option value="">Selecciona una especie</option>
                  {especies.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nombre}
                    </option>
                  ))}
                </select>
              </div>
            )}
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

const PESTANAS: { id: Pestana; texto: string; icono: LucideIcon }[] = [
  { id: 'especies', texto: 'Especies', icono: PawPrint },
  { id: 'razas', texto: 'Razas', icono: PawPrint },
  { id: 'categorias', texto: 'Categorías de bodega', icono: ShoppingBasket },
]

export default function Catalogos() {
  const [pestana, setPestana] = useState<Pestana>('especies')
  const [especies, setEspecies] = useState<Especie[]>([])

  const cargarEspecies = useCallback(() => {
    api
      .get('/especies')
      .then((r) => setEspecies(aLista(r.data)))
      .catch(() => setEspecies([]))
  }, [])

  useEffect(() => {
    cargarEspecies()
  }, [cargarEspecies])

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-5">
      <BannerCatalogos />

      <div className="flex flex-wrap gap-3">
        {PESTANAS.map((p) => {
          const Icono = p.icono
          const activa = pestana === p.id
          return (
            <button
              key={p.id}
              onClick={() => setPestana(p.id)}
              className={`flex items-center gap-2 rounded-full px-6 py-3 font-bold shadow-sm transition ${
                activa
                  ? 'bg-bosque text-white'
                  : 'bg-white text-bosque-oscuro hover:bg-menta'
              }`}
            >
              <Icono className="w-5 h-5" />
              {p.texto}
            </button>
          )
        })}
      </div>

      {pestana === 'especies' && (
        <Seccion
          ruta="/especies"
          singular="especie"
          especies={especies}
          avisoEliminar="No se puede eliminar si tiene razas asociadas."
          alCambiar={cargarEspecies}
        />
      )}
      {pestana === 'razas' && (
        <Seccion
          ruta="/razas"
          singular="raza"
          conEspecie
          especies={especies}
          avisoEliminar="No se puede eliminar si hay animales de esa raza."
        />
      )}
      {pestana === 'categorias' && (
        <Seccion
          ruta="/categorias-bodega"
          singular="categoría"
          especies={especies}
          avisoEliminar="ATENCIÓN: también se borran todos sus insumos y lotes de inventario. No se puede deshacer."
        />
      )}

      <PieGranja texto="Organiza y mantén al día tus catálogos" />
    </div>
  )
}