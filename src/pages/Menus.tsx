import { Link, Navigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { puede } from '../permisos'
import type { Permiso } from '../permisos'
import BannerGranja from '../components/BannerGranja'
import { PieGranja } from '../components/BannerAlimentacion'
import {
  IconoInsumos,
  IconoLotes,
  IconoMapa,
  IconoPotreros,
  IconoUsuarios,
  IconoVencimientos,
} from '../components/IconosGranja'

interface Tarjeta {
  titulo: string
  texto: string
  ruta: string
  ilustracion: React.ReactNode
  permiso?: Permiso
}

function HubGranja({
  titulo,
  subtitulo,
  tarjetas,
}: {
  titulo: string
  subtitulo: string
  tarjetas: Tarjeta[]
}) {
  const visibles = tarjetas.filter((t) => !t.permiso || puede(t.permiso))

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-5">
      <BannerGranja titulo={titulo} subtitulo={subtitulo} />

      <section className="grid gap-5 md:grid-cols-2 px-0 md:px-6">
        {visibles.map((t) => (
          <Link
            key={t.ruta}
            to={t.ruta}
            className="group relative rounded-3xl bg-white shadow-sm hover:shadow-md transition p-6 flex flex-col gap-4"
          >
            {/* Destellos */}
            <span className="pointer-events-none absolute top-5 right-7 w-4 h-1 rounded bg-bosque/60 rotate-[-55deg]" />
            <span className="pointer-events-none absolute top-9 right-5 w-4 h-1 rounded bg-bosque/60 rotate-[20deg]" />

            <div className="flex items-center gap-5">
              <span className="w-28 h-28 rounded-full bg-menta flex items-center justify-center shrink-0 group-hover:scale-105 transition">
                {t.ilustracion}
              </span>
              <div>
                <h2 className="font-display font-extrabold text-3xl text-marron">{t.titulo}</h2>
                <p className="text-gray-500">{t.texto}</p>
              </div>
            </div>

            <span className="inline-flex items-center gap-2 font-bold text-bosque group-hover:underline">
              Entrar <ArrowRight className="w-5 h-5" />
            </span>
          </Link>
        ))}
      </section>

      {/* El pie va sin letrero, como en el diseño */}
      <div className="[&_.z-10]:hidden">
        <PieGranja />
      </div>
    </div>
  )
}

// Por si algún enlace viejo o el App.tsx todavía lo usan
export function HubAnimales() {
  return <Navigate to="/animales" replace />
}

export function HubUbicacion() {
  return (
    <HubGranja
      titulo="Ubicación"
      subtitulo="Elige qué quieres revisar o administrar."
      tarjetas={[
        {
          titulo: 'Mapa',
          texto: 'Ubicación de la finca',
          ruta: '/ubicacion',
          ilustracion: <IconoMapa />,
        },
        {
          titulo: 'Potreros',
          texto: 'Terrenos, ocupación y encargados',
          ruta: '/potreros',
          ilustracion: <IconoPotreros />,
        },
        {
          titulo: 'Lotes',
          texto: 'Grupos de animales por especie',
          ruta: '/lotes',
          ilustracion: <IconoLotes />,
        },
      ]}
    />
  )
}

export function HubInventario() {
  return (
    <HubGranja
      titulo="Inventario"
      subtitulo="Elige qué quieres revisar o registrar."
      tarjetas={[
        {
          titulo: 'Insumos',
          texto: 'Stock, entradas y salidas',
          ruta: '/bodega',
          ilustracion: <IconoInsumos />,
        },
        {
          titulo: 'Vencimientos',
          texto: 'Lotes de inventario y fechas de vencimiento',
          ruta: '/bodega/lotes',
          ilustracion: <IconoVencimientos />,
        },
      ]}
    />
  )
}

export function HubAdministracion() {
  return (
    <HubGranja
      titulo="Administración"
      subtitulo="Control de las personas que usan el sistema."
      tarjetas={[
        {
          titulo: 'Usuarios',
          texto: 'Cuentas, roles y estado',
          ruta: '/usuarios',
          ilustracion: <IconoUsuarios />,
          permiso: 'usuarios.ver',
        },
      ]}
    />
  )
}