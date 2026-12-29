import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Dna,
  ChevronDown,
  HeartPulse,
  Home,
  MapPin,
  LogOut,
  Menu,
  Milk,
  Package,
  PawPrint,
  Search,
  User,
  Users,
  Wallet,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { NOMBRE_ROL, puede, rolActual } from '../permisos'
import type { Permiso } from '../permisos'
import { limpiarSesion } from '../sesion'
import ToggleTema from './ToggleTema'
import Notificaciones from './Notificaciones'
import ErrorPantalla from './ErrorPantalla'
import { CerdoSentado, GallinaCuerpo, VacaAsomada } from './AnimalesGranja'

interface Opcion {
  texto: string
  icono: LucideIcon
  ruta: string
  // Pantallas que mantienen resaltado este botón
  rutas: string[]
  permiso?: Permiso
}

const MENU: Opcion[] = [
  { texto: 'Inicio', icono: Home, ruta: '/inicio', rutas: ['/inicio'] },
  {
    texto: 'Animales',
    icono: PawPrint,
    ruta: '/animales',
    rutas: ['/animales', '/alimentacion', '/pesos', '/nacimientos'],
  },
  { texto: 'Producción', icono: Milk, ruta: '/produccion', rutas: ['/produccion'] },
  {
    texto: 'Ubicación',
    icono: MapPin,
    ruta: '/ubicaciones',
    rutas: ['/ubicaciones', '/ubicacion', '/potreros', '/lotes'],
  },
  { texto: 'Inventario', icono: Package, ruta: '/inventario', rutas: ['/inventario', '/bodega'] },
  { texto: 'Salud', icono: HeartPulse, ruta: '/salud', rutas: ['/salud'] },
  { texto: 'Reproducción', icono: Dna, ruta: '/reproduccion', rutas: ['/reproduccion'] },
  {
    texto: 'Finanzas',
    icono: Wallet,
    ruta: '/finanzas',
    rutas: ['/finanzas'],
    permiso: 'finanzas.ver',
  },
  {
    texto: 'Usuarios',
    icono: Users,
    ruta: '/usuarios',
    rutas: ['/usuarios'],
    permiso: 'usuarios.ver',
  },
]

export default function Layout() {
  const navigate = useNavigate()
  const location = useLocation()
  const user = JSON.parse(localStorage.getItem('user') ?? '{}')
  const rol = NOMBRE_ROL[rolActual()] ?? 'Usuario'
  const inicial = (user.nombre_usuario ?? '?').charAt(0).toUpperCase()
  const menu = MENU.filter((m) => !m.permiso || puede(m.permiso))

  const [menuMovil, setMenuMovil] = useState(false)
  const [menuUsuario, setMenuUsuario] = useState(false)
  const [busqueda, setBusqueda] = useState('')

  useEffect(() => {
    setMenuMovil(false)
    setMenuUsuario(false)
  }, [location.pathname])

  const estaActivo = (m: Opcion) =>
    m.rutas.some((r) => location.pathname === r || location.pathname.startsWith(`${r}/`))

  const salir = () => {
    limpiarSesion()
    navigate('/')
  }

  const buscar = (e: React.FormEvent) => {
    e.preventDefault()
    const q = busqueda.trim()
    if (q) navigate(`/animales?q=${encodeURIComponent(q)}`)
  }

  const claseItem = (activo: boolean) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition ${
      activo ? 'bg-bosque text-white shadow-sm' : 'text-marron/80 hover:bg-menta'
    }`

  const lateral = (
    <div className="flex flex-col h-full relative overflow-hidden">
      <Link
        to="/inicio"
        className="h-20 shrink-0 flex items-center gap-3 px-5 border-b border-black/5 relative z-10"
      >
        <span className="w-10 h-10 rounded-full bg-bosque flex items-center justify-center">
          <PawPrint className="w-5 h-5 text-white" />
        </span>
        <span className="font-display font-bold text-xl leading-5 text-marron">
          Fincas y<br />
          Patitas
        </span>
      </Link>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1 relative z-10">
        {menu.map((m) => {
          const Icono = m.icono
          return (
            <Link key={m.texto} to={m.ruta} className={claseItem(estaActivo(m))}>
              <Icono className="w-5 h-5" />
              {m.texto}
            </Link>
          )
        })}
      </nav>

      <div
        className="sidebar-fondo-granja pointer-events-none absolute inset-x-0 bottom-0 h-44 z-0"
        aria-hidden="true"
      >
        <svg className="absolute bottom-0 w-full h-20" viewBox="0 0 240 80" preserveAspectRatio="none">
          <path d="M0 50 Q45 25 90 48 T180 46 T240 42 V80 H0Z" fill="#BFD79A" />
          <path d="M0 62 Q48 40 96 60 T192 58 T240 54 V80 H0Z" fill="#82B45D" />
          <path d="M18 64 l5-12 l5 12 M210 68 l6-16 l6 16 M72 70 l5-13 l5 13" stroke="#4F7A2B" strokeWidth="3" strokeLinecap="round" fill="none" />
        </svg>
        <VacaAsomada className="absolute bottom-7 -left-5 w-24 h-24 opacity-95" />
        <CerdoSentado className="absolute bottom-2 left-[88px] w-20 h-20 opacity-95" />
        <GallinaCuerpo className="absolute bottom-2 right-1 w-16 h-20 opacity-95" />
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-crema">
      {/* Menú lateral fijo (computador) */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-60 bg-crema border-r border-black/5 z-30">
        {lateral}
      </aside>

      {/* Menú deslizable (celular) */}
      {menuMovil && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <aside className="w-60 bg-crema h-full shadow-xl">{lateral}</aside>
          <button
            type="button"
            aria-label="Cerrar menú"
            tabIndex={-1}
            className="flex-1 bg-black/40 cursor-default"
            onClick={() => setMenuMovil(false)}
          />
        </div>
      )}

      <div className="lg:pl-60">
        {/* Barra superior */}
        <header className="sticky top-0 z-20 h-16 bg-crema/90 backdrop-blur border-b border-black/5 flex items-center gap-3 px-4 lg:px-6">
          <button
            type="button"
            onClick={() => setMenuMovil((m) => !m)}
            className="lg:hidden p-2 rounded-lg text-marron hover:bg-black/5"
            aria-label="Abrir menú"
          >
            {menuMovil ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <form onSubmit={buscar} className="relative flex-1 max-w-xl">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar animales, registros, productos..."
              className="w-full rounded-full bg-white border border-black/5 pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-bosque/40"
            />
          </form>

          <div className="ml-auto flex items-center gap-3">
            <ToggleTema />

            <Notificaciones />

            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuUsuario((m) => !m)}
                className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-black/5"
              >
                <span className="w-9 h-9 rounded-full bg-bosque text-white flex items-center justify-center text-sm font-semibold">
                  {inicial}
                </span>
                <span className="hidden sm:block text-left leading-tight">
                  <span className="block text-sm font-semibold text-marron">
                    {user.nombre_usuario}
                  </span>
                  <span className="block text-xs text-gray-500">{rol}</span>
                </span>
                <ChevronDown className="w-4 h-4 text-gray-500" />
              </button>

              {menuUsuario && (
                <>
                  <button
                    type="button"
                    aria-label="Cerrar menú de usuario"
                    tabIndex={-1}
                    className="fixed inset-0 z-30 cursor-default"
                    onClick={() => setMenuUsuario(false)}
                  />
                  <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-lg py-1 z-40">
                    <Link
                      to="/perfil"
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-crema"
                    >
                      <User className="w-4 h-4" />
                      Mi perfil
                    </Link>
                    <button
                      type="button"
                      onClick={salir}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-crema"
                    >
                      <LogOut className="w-4 h-4" />
                      Cerrar sesión
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <main className="[&>div]:min-h-[calc(100vh-4rem)]">
          <ErrorPantalla key={location.pathname}>
            <Outlet />
          </ErrorPantalla>
        </main>
      </div>
    </div>
  )
}