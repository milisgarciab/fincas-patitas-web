import { useCallback, useEffect, useState } from 'react'
import { Ban, KeyRound, PawPrint, Search, ShieldCheck, UserCog, Users } from 'lucide-react'
import { api } from '../api'
import { aLista } from '../animalesLista'
import { NOMBRE_ROL, puede } from '../permisos'
import Modal from '../components/Modal'
import BannerGranja from '../components/BannerGranja'
import { PieGranja } from '../components/BannerAlimentacion'

interface Usuario {
  id: number
  nombre_usuario: string
  correo_electronico: string
  telefono?: string | null
  rol_id: number
  estado?: string | null
}

const ROLES = [
  { id: 1, nombre: 'Administrador' },
  { id: 2, nombre: 'Encargado' },
  { id: 3, nombre: 'Empleado' },
]

const claseRol = (rolId: number) =>
  rolId === 1
    ? 'bg-bosque text-white'
    : rolId === 2
      ? 'bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-100'
      : 'bg-menta text-bosque-oscuro'

const campo =
  'w-full border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-bosque/40'

const selector =
  'rounded-full border border-black/5 bg-white shadow-sm px-4 py-3 font-semibold text-marron focus:outline-none focus:ring-2 focus:ring-bosque/40'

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
    <div className="rounded-2xl bg-white shadow-sm p-4 flex items-center gap-3">
      <span className={`w-14 h-14 rounded-full flex items-center justify-center shrink-0 ${fondo}`}>
        <Icono className="w-7 h-7" />
      </span>
      <div>
        {/* translate="no" evita que el traductor cambie "Empleados" por otra palabra */}
        <p translate="no" className="text-sm font-semibold text-marron/80">
          {titulo}
        </p>
        <p className={`font-display font-extrabold text-4xl leading-9 ${colorValor}`}>{valor}</p>
      </div>
    </div>
  )
}

export default function Usuarios() {
  const gestiona = puede('usuarios.gestionar')
  const yo = JSON.parse(localStorage.getItem('user') ?? '{}')

  const [usuarios, setUsuarios] = useState<Usuario[]>([])
  const [texto, setTexto] = useState('')
  const [filtroRol, setFiltroRol] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const [trabajando, setTrabajando] = useState<number | null>(null)

  // Crear
  const [creando, setCreando] = useState(false)
  const [nNombre, setNNombre] = useState('')
  const [nCorreo, setNCorreo] = useState('')
  const [nTelefono, setNTelefono] = useState('')
  const [nClave, setNClave] = useState('')
  const [nRol, setNRol] = useState('3')
  const [guardando, setGuardando] = useState(false)
  const [errorCrear, setErrorCrear] = useState('')

  // Restablecer contraseña
  const [reseteando, setReseteando] = useState<Usuario | null>(null)
  const [nuevaClave, setNuevaClave] = useState('')
  const [errorClave, setErrorClave] = useState('')

  const cargar = useCallback(
    () =>
      api
        .get('/users')
        .then((r) => {
          setUsuarios(aLista(r.data))
          setError('')
        })
        .catch((err) =>
          setError(
            err.response?.status === 403
              ? 'Solo el Administrador puede ver la lista de usuarios.'
              : 'No se pudo cargar la lista de usuarios',
          ),
        ),
    [],
  )

  useEffect(() => {
    cargar().finally(() => setCargando(false))
  }, [cargar])

  const mensajeDe = (err: any, porDefecto: string) =>
    err.response?.data?.error?.message ?? porDefecto

  const cambiarRol = async (u: Usuario, rolId: number) => {
    if (rolId === u.rol_id) return
    if (!window.confirm(`¿Cambiar el rol de ${u.nombre_usuario} a ${NOMBRE_ROL[rolId]}?`)) return
    setError('')
    setAviso('')
    setTrabajando(u.id)
    try {
      await api.patch(`/users/${u.id}/rol`, { rol_id: rolId })
      await cargar()
      setAviso(`Rol de ${u.nombre_usuario} actualizado.`)
    } catch (err: any) {
      setError(mensajeDe(err, 'No se pudo cambiar el rol'))
    } finally {
      setTrabajando(null)
    }
  }

  const cambiarEstado = async (u: Usuario) => {
    const nuevo = u.estado === 'Inactivo' ? 'Activo' : 'Inactivo'
    if (!window.confirm(`¿${nuevo === 'Activo' ? 'Activar' : 'Desactivar'} a ${u.nombre_usuario}?`))
      return
    setError('')
    setAviso('')
    setTrabajando(u.id)
    try {
      await api.patch(`/users/${u.id}/status`, { estado: nuevo })
      await cargar()
      setAviso(`${u.nombre_usuario} quedó ${nuevo === 'Activo' ? 'activo' : 'inactivo'}.`)
    } catch (err: any) {
      setError(mensajeDe(err, 'No se pudo cambiar el estado'))
    } finally {
      setTrabajando(null)
    }
  }

  const abrirCrear = () => {
    setErrorCrear('')
    setCreando(true)
  }

  const crear = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorCrear('')
    setGuardando(true)
    try {
      await api.post('/users', {
        nombre_usuario: nNombre.trim(),
        correo_electronico: nCorreo.trim(),
        contrasena: nClave,
        telefono: nTelefono.trim() || undefined,
        rol_id: Number(nRol),
      })
      setCreando(false)
      setNNombre('')
      setNCorreo('')
      setNTelefono('')
      setNClave('')
      setNRol('3')
      await cargar()
      setAviso('Usuario creado.')
    } catch (err: any) {
      setErrorCrear(mensajeDe(err, 'No se pudo crear el usuario'))
    } finally {
      setGuardando(false)
    }
  }

  const restablecer = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!reseteando) return
    setErrorClave('')
    setGuardando(true)
    try {
      await api.patch(`/users/${reseteando.id}/reset-password`, { nueva_contrasena: nuevaClave })
      setAviso(`Contraseña de ${reseteando.nombre_usuario} restablecida.`)
      setReseteando(null)
      setNuevaClave('')
    } catch (err: any) {
      setErrorClave(mensajeDe(err, 'No se pudo restablecer la contraseña'))
    } finally {
      setGuardando(false)
    }
  }

  const visibles = usuarios
    .filter((u) => !filtroRol || u.rol_id === Number(filtroRol))
    .filter((u) => {
      const q = texto.trim().toLowerCase()
      return (
        !q ||
        (u.nombre_usuario ?? '').toLowerCase().includes(q) ||
        (u.correo_electronico ?? '').toLowerCase().includes(q)
      )
    })
    .sort((a, b) => a.rol_id - b.rol_id || a.nombre_usuario.localeCompare(b.nombre_usuario))

  const contar = (rolId: number) => usuarios.filter((u) => u.rol_id === rolId).length
  const inactivos = usuarios.filter((u) => u.estado === 'Inactivo').length

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-5">
      <BannerGranja
        titulo="Usuarios"
        subtitulo="Personas registradas y su rol"
        accionTexto={gestiona ? 'Nuevo usuario' : undefined}
        onAccion={gestiona ? abrirCrear : undefined}
      />

      {error && <p className="text-red-600">{error}</p>}
      {aviso && <p className="text-bosque text-sm">{aviso}</p>}

      {/* Fichas */}
      {!error && (
        <section className="grid gap-4 grid-cols-2 lg:grid-cols-5">
          <Ficha
            icono={Users}
            fondo="bg-menta text-bosque"
            titulo="Total"
            valor={cargando ? '…' : String(usuarios.length)}
          />
          <Ficha
            icono={ShieldCheck}
            fondo="bg-menta text-bosque"
            titulo="Administradores"
            valor={cargando ? '…' : String(contar(1))}
            colorValor="text-amber-600"
          />
          <Ficha
            icono={UserCog}
            fondo="bg-menta text-bosque"
            titulo="Encargados"
            valor={cargando ? '…' : String(contar(2))}
            colorValor="text-amber-600"
          />
          <Ficha
            icono={PawPrint}
            fondo="bg-menta text-bosque"
            titulo="Empleados"
            valor={cargando ? '…' : String(contar(3))}
            colorValor="text-amber-600"
          />
          <Ficha
            icono={Ban}
            fondo="bg-red-100 text-red-600 dark:bg-red-900/30"
            titulo="Inactivos"
            valor={cargando ? '…' : String(inactivos)}
            colorValor="text-amber-600"
          />
        </section>
      )}

      {/* Filtros */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-56">
          <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Buscar por nombre o correo..."
            className="w-full rounded-full bg-white shadow-sm border border-black/5 pl-12 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-bosque/40"
          />
        </div>
        <select
          translate="no"
          value={filtroRol}
          onChange={(e) => setFiltroRol(e.target.value)}
          className={selector}
        >
          <option value="">Todos los roles</option>
          {ROLES.map((r) => (
            <option key={r.id} value={r.id}>
              {r.nombre}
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
                <th className="px-5 py-4 font-semibold">Usuario</th>
                <th className="px-5 py-4 font-semibold">Correo</th>
                <th className="px-5 py-4 font-semibold">Teléfono</th>
                <th className="px-5 py-4 font-semibold">Rol</th>
                <th className="px-5 py-4 font-semibold">Estado</th>
                {gestiona && <th className="px-5 py-4 font-semibold">Acciones</th>}
              </tr>
            </thead>
            <tbody>
              {cargando ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-gray-500">
                    Cargando...
                  </td>
                </tr>
              ) : visibles.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-gray-500">
                    No hay usuarios para mostrar
                  </td>
                </tr>
              ) : (
                visibles.map((u, i) => {
                  const esYo = u.id === yo.id
                  const inactivo = u.estado === 'Inactivo'
                  return (
                    <tr
                      key={u.id}
                      className={`border-t border-black/5 hover:bg-menta/40 ${
                        i % 2 === 1 ? 'bg-crema/60' : ''
                      } ${inactivo ? 'opacity-70' : ''}`}
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <span className="w-10 h-10 rounded-full bg-bosque text-white flex items-center justify-center font-semibold shrink-0">
                            {(u.nombre_usuario ?? '?').charAt(0).toUpperCase()}
                          </span>
                          <span className="font-semibold text-marron">
                            {u.nombre_usuario}
                            {esYo && <span className="text-xs text-gray-500 font-normal"> (tú)</span>}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-sm">{u.correo_electronico}</td>
                      <td className="px-5 py-3 text-sm">{u.telefono || '—'}</td>
                      <td className="px-5 py-3" translate="no">
                        {gestiona && !esYo ? (
                          <select
                            value={u.rol_id}
                            disabled={trabajando === u.id}
                            onChange={(e) => cambiarRol(u, Number(e.target.value))}
                            className={`rounded-full px-3 py-1.5 text-sm font-bold border-0 ${claseRol(u.rol_id)}`}
                          >
                            {ROLES.map((r) => (
                              <option key={r.id} value={r.id}>
                                {r.nombre}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span
                            className={`inline-flex rounded-full px-3 py-1.5 text-sm font-bold ${claseRol(u.rol_id)}`}
                          >
                            {NOMBRE_ROL[u.rol_id] ?? `Rol ${u.rol_id}`}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          translate="no"
                          className={`inline-flex rounded-full px-3 py-1 text-sm font-bold ${
                            inactivo
                              ? 'bg-gray-200 text-gray-700 dark:bg-white/10 dark:text-gray-200'
                              : 'bg-menta text-bosque-oscuro'
                          }`}
                        >
                          {inactivo ? 'Inactivo' : 'Activo'}
                        </span>
                      </td>
                      {gestiona && (
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                setNuevaClave('')
                                setErrorClave('')
                                setReseteando(u)
                              }}
                              title="Restablecer contraseña"
                              className="w-10 h-10 rounded-full bg-menta text-bosque hover:brightness-95 flex items-center justify-center"
                            >
                              <KeyRound className="w-5 h-5" />
                            </button>

                            {!esYo && (
                              <button
                                type="button"
                                role="switch"
                                aria-checked={!inactivo}
                                title={inactivo ? 'Activar usuario' : 'Desactivar usuario'}
                                disabled={trabajando === u.id}
                                onClick={() => cambiarEstado(u)}
                                className={`relative w-12 h-7 rounded-full transition disabled:opacity-50 ${
                                  inactivo ? 'bg-gray-300 dark:bg-white/20' : 'bg-bosque'
                                }`}
                              >
                                <span
                                  className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow transition-all ${
                                    inactivo ? 'left-0.5' : 'left-[22px]'
                                  }`}
                                />
                              </button>
                            )}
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

      {/* Pie sin letrero, como en el diseño */}
      <div className="[&_.z-10]:hidden">
        <PieGranja />
      </div>

      {creando && (
        <Modal titulo="Nuevo usuario" onCerrar={() => setCreando(false)}>
          <form onSubmit={crear} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Nombre de usuario</label>
              <input
                value={nNombre}
                onChange={(e) => setNNombre(e.target.value)}
                required
                className={campo}
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Correo electrónico</label>
              <input
                type="email"
                value={nCorreo}
                onChange={(e) => setNCorreo(e.target.value)}
                required
                className={campo}
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Teléfono (opcional)</label>
              <input
                type="tel"
                value={nTelefono}
                onChange={(e) => setNTelefono(e.target.value)}
                className={campo}
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Contraseña</label>
              <input
                type="password"
                value={nClave}
                onChange={(e) => setNClave(e.target.value)}
                required
                minLength={8}
                className={campo}
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Rol</label>
              <select value={nRol} onChange={(e) => setNRol(e.target.value)} className={campo}>
                {ROLES.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.nombre}
                  </option>
                ))}
              </select>
            </div>

            {errorCrear && <p className="text-red-600 text-sm">{errorCrear}</p>}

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
                {guardando ? 'Creando...' : 'Crear usuario'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {reseteando && (
        <Modal titulo="Restablecer contraseña" onCerrar={() => setReseteando(null)}>
          <form onSubmit={restablecer} className="space-y-4">
            <p className="text-sm text-gray-500">Nueva contraseña para {reseteando.nombre_usuario}.</p>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Nueva contraseña</label>
              <input
                type="password"
                value={nuevaClave}
                onChange={(e) => setNuevaClave(e.target.value)}
                required
                minLength={8}
                className={campo}
              />
            </div>

            {errorClave && <p className="text-red-600 text-sm">{errorClave}</p>}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setReseteando(null)}
                className="flex-1 border border-gray-300 rounded-lg py-2"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardando}
                className="flex-1 bg-bosque hover:bg-bosque-oscuro text-white font-semibold rounded-lg py-2 disabled:opacity-50"
              >
                {guardando ? 'Guardando...' : 'Restablecer'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}