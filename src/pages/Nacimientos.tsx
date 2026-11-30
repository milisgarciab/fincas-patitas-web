import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, Mars, Search, Venus } from 'lucide-react'
import { api } from '../api'
import { aLista, cargarAnimales } from '../animalesLista'
import type { AnimalResumen } from '../animalesLista'
import BannerNacimientos from '../components/BannerNacimientos'

const fechaDia = (f: string | null | undefined) =>
  f ? new Date(f).toLocaleDateString('es-CO', { timeZone: 'UTC' }) : '—'

function tipoEspecie(nombre?: string | null) {
  const n = (nombre ?? '').toLowerCase()
  if (/bovin|vaca|toro|ganad/.test(n)) return { emoji: '🐄', fondo: 'bg-menta' }
  if (/cerd|porc/.test(n)) return { emoji: '🐖', fondo: 'bg-pink-100 dark:bg-pink-900/30' }
  if (/gallin|ave/.test(n)) return { emoji: '🐔', fondo: 'bg-amber-100 dark:bg-amber-900/30' }
  return { emoji: '🐾', fondo: 'bg-gray-200 dark:bg-white/10' }
}

export default function Nacimientos() {
  const [nacimientos, setNacimientos] = useState<any[]>([])
  const [animales, setAnimales] = useState<AnimalResumen[]>([])
  const [especies, setEspecies] = useState<{ id: number; nombre: string }[]>([])
  const [texto, setTexto] = useState('')
  const [anio, setAnio] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    void Promise.allSettled([api.get('/nacimientos'), cargarAnimales(), api.get('/especies')])
      .then(([n, a, e]) => {
        if (n.status === 'fulfilled') setNacimientos(aLista(n.value.data))
        else setError('No se pudieron cargar los nacimientos')
        setAnimales(a.status === 'fulfilled' ? a.value : [])
        setEspecies(e.status === 'fulfilled' ? aLista(e.value.data) : [])
      })
      .finally(() => setCargando(false))
  }, [])

  const nombreDe = (id: number | null) => {
    if (!id) return '—'
    const a = animales.find((x) => x.id === id)
    return a ? `${a.nombre ?? 'Sin nombre'} (${a.codigo})` : `Animal #${id}`
  }

  const especieDe = (n: any) => {
    if (n.especies?.nombre) return n.especies.nombre as string
    const id = n.especie_id ?? animales.find((a) => a.id === n.id)?.especie_id
    return especies.find((s) => s.id === id)?.nombre ?? null
  }

  const anios = [
    ...new Set(
      nacimientos
        .map((n) => (n.fecha_nacimiento ? String(n.fecha_nacimiento).slice(0, 4) : null))
        .filter(Boolean) as string[],
    ),
  ].sort((a, b) => b.localeCompare(a))

  const visibles = nacimientos
    .filter((n) => !anio || String(n.fecha_nacimiento).startsWith(anio))
    .filter((n) => {
      const q = texto.trim().toLowerCase()
      if (!q) return true
      return (
        (n.nombre ?? '').toLowerCase().includes(q) ||
        n.codigo?.toLowerCase().includes(q) ||
        nombreDe(n.madre_id).toLowerCase().includes(q) ||
        nombreDe(n.padre_id).toLowerCase().includes(q)
      )
    })
    .sort((a, b) => String(b.fecha_nacimiento).localeCompare(String(a.fecha_nacimiento)))

  const enlace = (id: number | null) =>
    id ? (
      <Link to={`/animales/${id}`} className="text-bosque font-semibold hover:underline">
        {nombreDe(id)}
      </Link>
    ) : (
      <span className="text-gray-400">—</span>
    )

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-5">
      <BannerNacimientos total={nacimientos.length} cargando={cargando} />

      {error && <p className="text-red-600">{error}</p>}

      {/* Buscador y año */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-56">
          <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Buscar por cría, madre o padre..."
            aria-label="Buscar por cría, madre o padre"
            className="w-full rounded-full bg-white shadow-sm border border-black/5 pl-12 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-bosque/40"
          />
        </div>
        <div className="relative">
          <CalendarDays className="w-5 h-5 text-bosque absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <select
            value={anio}
            onChange={(e) => setAnio(e.target.value)}
            aria-label="Filtrar por año"
            className="appearance-none rounded-full bg-white shadow-sm border border-black/5 pl-11 pr-10 py-3 font-semibold text-marron focus:outline-none focus:ring-2 focus:ring-bosque/40"
          >
            <option value="">Todos los años</option>
            {anios.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tabla */}
      <div className="rounded-3xl overflow-hidden shadow bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-bosque text-white">
              <tr>
                <th className="px-5 py-4 font-semibold">
                  <span className="inline-flex items-center gap-2">
                    <span className="text-xl">🐮</span> Cría
                  </span>
                </th>
                <th className="px-5 py-4 font-semibold">
                  <span className="inline-flex items-center gap-2">
                    <Mars className="w-5 h-5" /> Género
                  </span>
                </th>
                <th className="px-5 py-4 font-semibold">
                  <span className="inline-flex items-center gap-2">
                    <CalendarDays className="w-5 h-5" /> Nacimiento
                  </span>
                </th>
                <th className="px-5 py-4 font-semibold">
                  <span className="inline-flex items-center gap-2">
                    <span className="text-xl">🐄</span> Madre
                  </span>
                </th>
                <th className="px-5 py-4 font-semibold">
                  <span className="inline-flex items-center gap-2">
                    <span className="text-xl">🐂</span> Padre
                  </span>
                </th>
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
                    No hay nacimientos para mostrar
                  </td>
                </tr>
              ) : (
                visibles.map((n, i) => {
                  const tipo = tipoEspecie(especieDe(n))
                  const hembra = n.genero === 'Hembra'
                  return (
                    <tr
                      key={n.id}
                      className={`border-t border-black/5 hover:bg-menta/40 ${
                        i % 2 === 1 ? 'bg-crema/60' : ''
                      }`}
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <span
                            className={`w-12 h-12 rounded-full flex items-center justify-center text-3xl shrink-0 ${tipo.fondo}`}
                          >
                            {tipo.emoji}
                          </span>
                          <div>
                            <Link
                              to={`/animales/${n.id}`}
                              className="font-bold text-bosque hover:underline"
                            >
                              {n.nombre ?? 'Sin nombre'}
                            </Link>
                            <span className="block text-xs text-gray-500">{n.codigo}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold ${
                            hembra
                              ? 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-200'
                              : 'bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-200'
                          }`}
                        >
                          {hembra ? <Venus className="w-4 h-4" /> : <Mars className="w-4 h-4" />}
                          {n.genero}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-sm">
                        <span className="inline-flex items-center gap-2 text-marron">
                          <CalendarDays className="w-5 h-5 text-gray-400" />
                          {fechaDia(n.fecha_nacimiento)}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-sm">{enlace(n.madre_id)}</td>
                      <td className="px-5 py-3 text-sm">{enlace(n.padre_id)}</td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}