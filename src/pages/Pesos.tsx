import { useEffect, useMemo, useState } from 'react'
import {
  Calendar,
  Minus,
  PawPrint,
  Pencil,
  RefreshCw,
  Scale,
  Search,
  Trash2,
  TrendingDown,
  TrendingUp,
  Zap,
} from 'lucide-react'
import { api } from '../api'
import { aInputFechaHora } from '../fechas'
import { puede } from '../permisos'
import Modal from '../components/Modal'
import SelectorAnimal from '../components/SelectorAnimal'
import BannerGranja from '../components/BannerGranja'
import PieGranja from '../components/PieGranja'

interface Registro {
  id: number
  animal_id: number
  peso_kg: string
  registrado_en: string | null
  animales: { id: number; codigo: string; nombre: string } | null
}

const campo =
  'w-full border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-bosque/40'

const fechaCorta = (f: string | null) =>
  f
    ? new Date(f).toLocaleDateString('es-CO', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
    : '—'

const kg = (n: number) => `${Number(n.toFixed(2))} kg`

export default function RegistrosPeso() {
  const puedeEditar = puede('registros.editar')
  const puedeEliminar = puede('registros.eliminar')

  const [registros, setRegistros] = useState<Registro[]>([])
  const [texto, setTexto] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const [creando, setCreando] = useState(false)
  const [editando, setEditando] = useState<Registro | null>(null)
  const [animalId, setAnimalId] = useState('')
  const [peso, setPeso] = useState('')
  const [fechaHora, setFechaHora] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [errorForm, setErrorForm] = useState('')

  const cargar = () =>
    api
      .get('/registros-peso')
      .then((r) => {
        setRegistros(Array.isArray(r.data) ? r.data : (r.data?.data ?? []))
        setError('')
      })
      .catch(() => setError('No se pudieron cargar los registros de peso'))

  useEffect(() => {
    cargar().finally(() => setCargando(false))
  }, [])

  // Cambio de peso frente al registro anterior del mismo animal
  const cambios = useMemo(() => {
    const mapa = new Map<number, number | null>()
    const ultimo = new Map<number, number>()
    const cronologico = [...registros].sort(
      (a, b) => (a.registrado_en ?? '').localeCompare(b.registrado_en ?? '') || a.id - b.id,
    )
    for (const r of cronologico) {
      const actual = Number(r.peso_kg)
      const previo = ultimo.get(r.animal_id)
      mapa.set(r.id, previo === undefined ? null : actual - previo)
      ultimo.set(r.animal_id, actual)
    }
    return mapa
  }, [registros])

  const visibles = [...registros]
    .filter((r) => {
      const q = texto.trim().toLowerCase()
      if (!q) return true
      return (
        r.animales?.nombre.toLowerCase().includes(q) ||
        r.animales?.codigo.toLowerCase().includes(q)
      )
    })
    .sort((a, b) => (b.registrado_en ?? '').localeCompare(a.registrado_en ?? '') || b.id - a.id)

  const abrirCrear = () => {
    setAnimalId('')
    setPeso('')
    setFechaHora('')
    setErrorForm('')
    setCreando(true)
  }

  const abrirEdicion = (r: Registro) => {
    setPeso(String(Number(r.peso_kg)))
    setFechaHora(r.registrado_en ? aInputFechaHora(r.registrado_en) : '')
    setErrorForm('')
    setEditando(r)
  }

  const crear = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorForm('')
    setGuardando(true)
    try {
      await api.post('/registros-peso', {
        animal_id: Number(animalId),
        peso_kg: Number(peso),
        registrado_en: fechaHora ? new Date(fechaHora).toISOString() : undefined,
      })
      setCreando(false)
      await cargar()
    } catch (err: any) {
      setErrorForm(err.response?.data?.error?.message ?? 'No se pudo registrar el peso')
    } finally {
      setGuardando(false)
    }
  }

  const guardarEdicion = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editando) return
    setErrorForm('')
    setGuardando(true)
    try {
      await api.put(`/registros-peso/${editando.id}`, {
        peso_kg: Number(peso),
        registrado_en: fechaHora ? new Date(fechaHora).toISOString() : undefined,
      })
      setEditando(null)
      await cargar()
    } catch (err: any) {
      setErrorForm(err.response?.data?.error?.message ?? 'No se pudo guardar el cambio')
    } finally {
      setGuardando(false)
    }
  }

  const eliminar = async (r: Registro) => {
    if (
      !window.confirm(
        `¿Eliminar el registro de ${kg(Number(r.peso_kg))} de ${r.animales?.nombre ?? 'este animal'}?`,
      )
    )
      return
    setError('')
    try {
      await api.delete(`/registros-peso/${r.id}`)
      await cargar()
    } catch (err: any) {
      setError(err.response?.data?.error?.message ?? 'No se pudo eliminar el registro')
    }
  }

  const celdaCambio = (id: number) => {
    const d = cambios.get(id)
    if (d === null || d === undefined) {
      return (
        <span className="inline-flex items-center gap-2 text-gray-400">
          <Minus className="w-5 h-5" />
          Primer registro
        </span>
      )
    }
    if (d === 0) {
      return (
        <span className="inline-flex items-center gap-2 text-gray-500">
          <Minus className="w-5 h-5" />
          Sin cambio
        </span>
      )
    }
    const sube = d > 0
    const Icono = sube ? TrendingUp : TrendingDown
    return (
      <span
        className={`inline-flex items-center gap-2 font-semibold ${
          sube ? 'text-bosque' : 'text-red-600'
        }`}
      >
        <Icono className="w-5 h-5" />
        {sube ? '+' : '−'}
        {kg(Math.abs(d))}
      </span>
    )
  }

  const th = 'px-5 py-4 font-display font-bold text-lg'

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-5">
      <BannerGranja
        titulo="Registros de peso"
        subtitulo="¡Controla el peso de cada animal!"
        accionTexto="Registrar peso"
        onAccion={abrirCrear}
      />

      <div className="relative">
        <Search className="w-5 h-5 text-gray-400 absolute left-5 top-1/2 -translate-y-1/2" />
        <input
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Buscar por animal..."
          className="w-full rounded-full border border-black/10 bg-white pl-14 pr-5 py-3.5 text-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-bosque/40"
        />
      </div>

      {error && <p className="text-red-600">{error}</p>}

      <div className="rounded-3xl overflow-hidden shadow-md bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-bosque text-white">
              <tr>
                <th className={th}>
                  <span className="inline-flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    Fecha
                  </span>
                </th>
                <th className={th}>
                  <span className="inline-flex items-center gap-2">
                    <PawPrint className="w-5 h-5" />
                    Animal
                  </span>
                </th>
                <th className={th}>
                  <span className="inline-flex items-center gap-2">
                    <Scale className="w-5 h-5" />
                    Peso
                  </span>
                </th>
                <th className={th}>
                  <span className="inline-flex items-center gap-2">
                    <RefreshCw className="w-5 h-5" />
                    Cambio
                  </span>
                </th>
                {puedeEditar && (
                  <th className={`${th} text-right`}>
                    <span className="inline-flex items-center gap-2">
                      <Zap className="w-5 h-5" />
                      Acciones
                    </span>
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {cargando ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-gray-500">
                    Cargando...
                  </td>
                </tr>
              ) : visibles.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-gray-500">
                    Todavía no hay registros de peso 🐷
                  </td>
                </tr>
              ) : (
                visibles.map((r) => (
                  <tr key={r.id} className="border-t border-gray-100 hover:bg-menta/40">
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-3 font-semibold text-gray-700">
                        <span className="w-9 h-9 rounded-full bg-menta flex items-center justify-center">
                          <Calendar className="w-4 h-4 text-bosque" />
                        </span>
                        {fechaCorta(r.registrado_en)}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-3">
                        <span className="w-10 h-10 rounded-full bg-pink-100 dark:bg-pink-900/30 flex items-center justify-center">
                          <PawPrint className="w-5 h-5 text-pink-500" />
                        </span>
                        <span className="font-semibold text-bosque">
                          {r.animales
                            ? `${r.animales.nombre} (${r.animales.codigo})`
                            : `Animal #${r.animal_id}`}
                        </span>
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-3 font-semibold text-gray-800">
                        <Scale className="w-5 h-5 text-bosque" />
                        {kg(Number(r.peso_kg))}
                      </span>
                    </td>
                    <td className="px-5 py-4">{celdaCambio(r.id)}</td>
                    {puedeEditar && (
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-3">
                          <button
                            onClick={() => abrirEdicion(r)}
                            title="Editar"
                            className="w-11 h-11 rounded-xl bg-menta text-bosque flex items-center justify-center hover:brightness-95"
                          >
                            <Pencil className="w-5 h-5" />
                          </button>
                          {puedeEliminar && (
                            <button
                              onClick={() => eliminar(r)}
                              title="Eliminar"
                              className="w-11 h-11 rounded-xl bg-rose-100 dark:bg-rose-900/30 text-red-600 flex items-center justify-center hover:brightness-95"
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

      <PieGranja />

      {creando && (
        <Modal titulo="Registrar peso" onCerrar={() => setCreando(false)}>
          <form onSubmit={crear} className="space-y-4">
            <SelectorAnimal etiqueta="Animal" valor={animalId} onCambio={setAnimalId} requerido />

            <div>
              <label className="block text-sm text-gray-600 mb-1">Peso (kg)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={peso}
                onChange={(e) => setPeso(e.target.value)}
                required
                className={campo}
              />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">
                Fecha y hora (opcional, por defecto ahora)
              </label>
              <input
                type="datetime-local"
                value={fechaHora}
                onChange={(e) => setFechaHora(e.target.value)}
                className={campo}
              />
            </div>

            {errorForm && <p className="text-red-600 text-sm">{errorForm}</p>}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setCreando(false)}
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

      {editando && (
        <Modal titulo="Editar registro de peso" onCerrar={() => setEditando(null)}>
          <form onSubmit={guardarEdicion} className="space-y-4">
            <p className="text-sm text-gray-500">
              Animal: {editando.animales?.nombre ?? `#${editando.animal_id}`}. El animal no se
              puede cambiar; si te equivocaste, elimina el registro y créalo de nuevo.
            </p>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Peso (kg)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={peso}
                onChange={(e) => setPeso(e.target.value)}
                required
                className={campo}
              />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Fecha y hora</label>
              <input
                type="datetime-local"
                value={fechaHora}
                onChange={(e) => setFechaHora(e.target.value)}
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