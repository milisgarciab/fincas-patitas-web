import { useEffect, useState } from 'react'
import type { ComponentType } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Eye,
  PawPrint,
  Pencil,
  Plus,
  Scale,
  Search,
  SlidersHorizontal,
  Sprout,
  Tags,
  Trash2,
  Wheat,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { api } from '../api'
import { hoyLocal } from '../fechas'
import { aLista, cargarAnimales } from '../animalesLista'
import { puede } from '../permisos'
import type { Permiso } from '../permisos'
import BannerGranja from '../components/BannerGranja'
import { PieGranja } from '../components/BannerAlimentacion'
import { CerdoAsomado, GallinaCuerpo, VacaAsomada } from '../components/AnimalesGranja'

interface Animal {
  id: number
  codigo: string
  nombre: string | null
  genero: string
  estado: string | null
  fecha_nacimiento: string | null
  potrero_id: number | null
  especies: { nombre: string } | null
  razas: { nombre: string } | null
}

interface Acceso {
  titulo: string
  texto: string
  ruta: string
  icono: LucideIcon
  permiso?: Permiso
  destacado?: boolean
}

const POR_PAGINA = 10

const ACCESOS: Acceso[] = [
  {
    titulo: 'Registrar Animal',
    texto: 'Añade un nuevo animal',
    ruta: '/animales/nuevo',
    icono: Plus,
    destacado: true,
  },
  { titulo: 'Nacimientos', texto: 'Crías nacidas en la finca', ruta: '/nacimientos', icono: Sprout },
  { titulo: 'Alimentación', texto: 'Qué y cuánto come cada uno', ruta: '/alimentacion', icono: Wheat },
  { titulo: 'Peso', texto: 'Evolución del peso', ruta: '/pesos', icono: Scale },
  {
    titulo: 'Gestionar Razas',
    texto: 'Administra las razas',
    ruta: '/catalogos',
    icono: Tags,
    permiso: 'catalogos.gestionar',
  },
]

type Dibujo = ComponentType<{ className?: string }>

function tipoEspecie(nombre?: string | null): { dibujo: Dibujo | null; emoji: string; chip: string } {
  const n = (nombre ?? '').toLowerCase()
  if (/bovin|vaca|toro|ganad/.test(n))
    return { dibujo: VacaAsomada, emoji: '🐄', chip: 'bg-menta text-bosque-oscuro' }
  if (/cerd|porc/.test(n))
    return {
      dibujo: CerdoAsomado,
      emoji: '🐖',
      chip: 'bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-200',
    }
  if (/gallin|ave/.test(n))
    return {
      dibujo: GallinaCuerpo,
      emoji: '🐔',
      chip: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200',
    }
  return { dibujo: null, emoji: '🐾', chip: 'bg-gray-200 text-gray-700' }
}

// "3 años", "8 meses", "20 días"
function edad(f: string | null) {
  if (!f) return '—'
  const [y, m, d] = f.slice(0, 10).split('-').map(Number)
  const [hy, hm, hd] = hoyLocal().split('-').map(Number)
  let meses = (hy - y) * 12 + (hm - m)
  if (hd < d) meses--
  if (meses < 0) return '—'
  if (meses >= 12) {
    const a = Math.floor(meses / 12)
    return `${a} ${a === 1 ? 'año' : 'años'}`
  }
  if (meses >= 1) return `${meses} ${meses === 1 ? 'mes' : 'meses'}`
  const dias = Math.max(
    0,
    Math.round((Date.UTC(hy, hm - 1, hd) - Date.UTC(y, m - 1, d)) / 86400000),
  )
  return `${dias} ${dias === 1 ? 'día' : 'días'}`
}

function Miniatura({ dibujo: Dibujo, emoji }: { dibujo: Dibujo | null; emoji: string }) {
  return (
    <div className="w-14 h-14 rounded-xl bg-menta flex items-center justify-center overflow-hidden">
      {Dibujo ? <Dibujo className="w-12 h-12" /> : <span className="text-2xl">{emoji}</span>}
    </div>
  )
}

const selector =
  'rounded-full border border-black/5 bg-white shadow-sm px-4 py-2.5 text-sm font-semibold text-marron focus:outline-none focus:ring-2 focus:ring-bosque/40'

export default function Animales() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const puedeEditar = puede('animales.editar')

  const [animales, setAnimales] = useState<Animal[]>([])
  const [potreros, setPotreros] = useState<Map<number, string>>(new Map())
  const [texto, setTexto] = useState(q)
  const [especieFiltro, setEspecieFiltro] = useState('')
  const [estadoFiltro, setEstadoFiltro] = useState('Activo')
  const [generoFiltro, setGeneroFiltro] = useState('')
  const [verFiltros, setVerFiltros] = useState(false)
  const [pagina, setPagina] = useState(1)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [eliminandoId, setEliminandoId] = useState<number | null>(null)

  useEffect(() => {
    void Promise.allSettled([cargarAnimales<Animal>('Todos'), api.get('/ubicaciones-potreros')])
      .then(([a, p]) => {
        if (a.status === 'fulfilled') setAnimales(a.value)
        else setError('No se pudieron cargar los animales')
        if (p.status === 'fulfilled') {
          setPotreros(new Map(aLista(p.value.data).map((x: any) => [x.id, x.nombre])))
        }
      })
      .finally(() => setCargando(false))
  }, [])

  // Si se busca desde la barra de arriba, el texto cambia solo
  useEffect(() => {
    setTexto(q)
    setPagina(1)
  }, [q])

  const cambiarTexto = (valor: string) => {
    setTexto(valor)
    setPagina(1)
    setParams(valor ? { q: valor } : {}, { replace: true })
  }

  const eliminar = async (a: Animal) => {
    if (
      !window.confirm(`¿Eliminar a ${a.nombre ?? 'este animal'} (${a.codigo})? No se puede deshacer.`)
    )
      return
    setError('')
    setEliminandoId(a.id)
    try {
      await api.delete(`/animales/${a.id}`)
      setAnimales((lista) => lista.filter((x) => x.id !== a.id))
    } catch (err: any) {
      setError(err.response?.data?.error?.message ?? 'No se pudo eliminar el animal')
    } finally {
      setEliminandoId(null)
    }
  }

  const especies = [
    ...new Set(animales.map((a) => a.especies?.nombre).filter(Boolean)),
  ] as string[]
  const estados = [
    ...new Set(['Activo', ...animales.map((a) => a.estado).filter(Boolean)]),
  ] as string[]

  const busqueda = texto.trim().toLowerCase()
  const filtrados = animales
    .filter((a) => !especieFiltro || a.especies?.nombre === especieFiltro)
    .filter((a) => estadoFiltro === 'Todos' || a.estado === estadoFiltro)
    .filter((a) => !generoFiltro || a.genero === generoFiltro)
    .filter(
      (a) =>
        !busqueda ||
        (a.nombre ?? '').toLowerCase().includes(busqueda) ||
        a.codigo.toLowerCase().includes(busqueda) ||
        a.especies?.nombre.toLowerCase().includes(busqueda) ||
        a.razas?.nombre.toLowerCase().includes(busqueda),
    )

  const totalPaginas = Math.max(Math.ceil(filtrados.length / POR_PAGINA), 1)
  const paginaActual = Math.min(pagina, totalPaginas)
  const visibles = filtrados.slice((paginaActual - 1) * POR_PAGINA, paginaActual * POR_PAGINA)
  const desde = filtrados.length === 0 ? 0 : (paginaActual - 1) * POR_PAGINA + 1
  const hasta = Math.min(paginaActual * POR_PAGINA, filtrados.length)

  const paginas = Array.from({ length: totalPaginas }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPaginas || Math.abs(p - paginaActual) <= 1,
  )

  const accesos = ACCESOS.filter((a) => !a.permiso || puede(a.permiso))

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-5">
      <BannerGranja
        titulo="Animales"
        subtitulo="Gestiona y controla la información de tus animales de forma fácil y rápida."
      />

      {/* Accesos */}
      <section className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(210px,1fr))]">
        {accesos.map((a) => {
          const Icono = a.icono
          return (
            <Link
              key={a.ruta}
              to={a.ruta}
              className={`rounded-3xl p-4 flex items-center gap-3 transition hover:-translate-y-0.5 ${
                a.destacado
                  ? 'bg-bosque text-white shadow-lg'
                  : 'bg-white text-marron shadow-sm hover:shadow-md'
              }`}
            >
              <span
                className={`w-14 h-14 rounded-full flex items-center justify-center shrink-0 ${
                  a.destacado ? 'bg-white/15' : 'bg-menta text-bosque'
                }`}
              >
                <Icono className="w-7 h-7" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block font-display font-bold text-lg leading-5">{a.titulo}</span>
                <span
                  className={`block text-sm mt-0.5 ${a.destacado ? 'text-white/80' : 'text-gray-500'}`}
                >
                  {a.texto}
                </span>
              </span>
              <span
                className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                  a.destacado ? 'bg-white/20' : 'bg-crema'
                }`}
              >
                <ArrowRight className="w-4 h-4" />
              </span>
            </Link>
          )
        })}
      </section>

      {/* Lista */}
      <section className="bg-white rounded-3xl shadow-sm p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-display font-extrabold text-2xl text-marron flex items-center gap-2 mr-auto">
            <PawPrint className="w-6 h-6 text-bosque" />
            Lista de Animales
          </h2>

          <div className="relative min-w-56 flex-1 sm:flex-none sm:w-80">
            <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por nombre o identificación..."
              value={texto}
              onChange={(e) => cambiarTexto(e.target.value)}
              className="w-full rounded-full border border-black/5 bg-white shadow-sm pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-bosque/40"
            />
          </div>

          <select
            translate="no"
            value={especieFiltro}
            onChange={(e) => {
              setEspecieFiltro(e.target.value)
              setPagina(1)
            }}
            className={selector}
          >
            <option value="">Todos</option>
            {especies.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <button
            onClick={() => setVerFiltros((v) => !v)}
            className="flex items-center gap-2 bg-bosque hover:bg-bosque-oscuro text-white font-semibold rounded-full px-5 py-2.5 text-sm shadow-sm"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filtros
          </button>
        </div>

        {verFiltros && (
          <div className="flex flex-wrap gap-3 rounded-2xl bg-crema p-3">
            <label className="flex items-center gap-2 text-sm text-gray-700">
              Estado
              <select
                translate="no"
                value={estadoFiltro}
                onChange={(e) => {
                  setEstadoFiltro(e.target.value)
                  setPagina(1)
                }}
                className={selector}
              >
                {estados.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
                <option value="Todos">Todos los estados</option>
              </select>
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-700">
              Género
              <select
                translate="no"
                value={generoFiltro}
                onChange={(e) => {
                  setGeneroFiltro(e.target.value)
                  setPagina(1)
                }}
                className={selector}
              >
                <option value="">Todos</option>
                <option value="Macho">Macho</option>
                <option value="Hembra">Hembra</option>
              </select>
            </label>
          </div>
        )}

        {error && <p className="text-red-600">{error}</p>}

        <div className="rounded-2xl overflow-hidden border border-black/5">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-bosque text-white">
                <tr>
                  <th className="px-4 py-3.5 font-semibold">Foto</th>
                  <th className="px-4 py-3.5 font-semibold">Nombre</th>
                  <th className="px-4 py-3.5 font-semibold">Especie</th>
                  <th className="px-4 py-3.5 font-semibold">Raza</th>
                  <th className="px-4 py-3.5 font-semibold">Edad</th>
                  <th className="px-4 py-3.5 font-semibold">Estado</th>
                  <th className="px-4 py-3.5 font-semibold">Ubicación</th>
                  <th className="px-4 py-3.5 font-semibold text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {cargando ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-gray-500">
                      Cargando...
                    </td>
                  </tr>
                ) : visibles.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-gray-500">
                      No hay animales para mostrar
                    </td>
                  </tr>
                ) : (
                  visibles.map((a) => {
                    const tipo = tipoEspecie(a.especies?.nombre)
                    const activo = a.estado === 'Activo'
                    return (
                      <tr key={a.id} className="border-t border-black/5 hover:bg-menta/40">
                        <td className="px-4 py-2">
                          <Miniatura dibujo={tipo.dibujo} emoji={tipo.emoji} />
                        </td>
                        <td className="px-4 py-2">
                          <Link
                            to={`/animales/${a.id}`}
                            className="font-display font-bold text-lg text-marron hover:underline"
                          >
                            {a.nombre ?? 'Sin nombre'}
                          </Link>
                          <span className="block font-mono text-xs text-gray-500">{a.codigo}</span>
                        </td>
                        <td className="px-4 py-2">
                          <span
                            translate="no"
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold ${tipo.chip}`}
                          >
                            <span>{tipo.emoji}</span>
                            {a.especies?.nombre ?? '—'}
                          </span>
                        </td>
                        <td className="px-4 py-2 text-sm" translate="no">
                          {a.razas?.nombre ?? '—'}
                        </td>
                        <td className="px-4 py-2 text-sm">{edad(a.fecha_nacimiento)}</td>
                        <td className="px-4 py-2">
                          <span
                            translate="no"
                            className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-bold ${
                              activo ? 'bg-menta text-bosque-oscuro' : 'bg-gray-200 text-gray-700'
                            }`}
                          >
                            <span
                              className={`w-2 h-2 rounded-full ${activo ? 'bg-bosque' : 'bg-gray-500'}`}
                            />
                            {a.estado ?? '—'}
                          </span>
                        </td>
                        <td className="px-4 py-2 text-sm">
                          {a.potrero_id
                            ? (potreros.get(a.potrero_id) ?? `Potrero #${a.potrero_id}`)
                            : 'Sin potrero'}
                        </td>
                        <td className="px-4 py-2">
                          <div className="flex justify-end gap-2">
                            <Link
                              to={`/animales/${a.id}`}
                              title="Ver ficha"
                              className="w-10 h-10 rounded-full bg-crema hover:bg-menta flex items-center justify-center text-marron"
                            >
                              <Eye className="w-5 h-5" />
                            </Link>
                            {puedeEditar && (
                              <>
                                <Link
                                  to={`/animales/${a.id}/editar`}
                                  title="Editar"
                                  className="w-10 h-10 rounded-full bg-crema hover:bg-menta flex items-center justify-center text-marron"
                                >
                                  <Pencil className="w-5 h-5" />
                                </Link>
                                <button
                                  onClick={() => eliminar(a)}
                                  disabled={eliminandoId === a.id}
                                  title="Eliminar"
                                  className="w-10 h-10 rounded-full bg-crema hover:bg-red-100 flex items-center justify-center text-red-600 disabled:opacity-50"
                                >
                                  <Trash2 className="w-5 h-5" />
                                </button>
                              </>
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

        {!cargando && !error && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm text-gray-600">
              Mostrando {desde} - {hasta} de {filtrados.length} animales
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPagina(paginaActual - 1)}
                disabled={paginaActual <= 1}
                title="Anterior"
                className="w-9 h-9 rounded-lg bg-crema flex items-center justify-center text-marron disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {paginas.map((p, i) => (
                <span key={p} className="flex items-center gap-1">
                  {i > 0 && p - paginas[i - 1] > 1 && <span className="px-1 text-gray-400">…</span>}
                  <button
                    onClick={() => setPagina(p)}
                    className={`w-9 h-9 rounded-lg font-semibold ${
                      p === paginaActual ? 'bg-bosque text-white' : 'bg-crema text-marron'
                    }`}
                  >
                    {p}
                  </button>
                </span>
              ))}
              <button
                onClick={() => setPagina(paginaActual + 1)}
                disabled={paginaActual >= totalPaginas}
                title="Siguiente"
                className="w-9 h-9 rounded-lg bg-crema flex items-center justify-center text-marron disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Pie sin letrero, como en el diseño */}
      <div className="[&_.z-10]:hidden">
        <PieGranja />
      </div>
    </div>
  )
}