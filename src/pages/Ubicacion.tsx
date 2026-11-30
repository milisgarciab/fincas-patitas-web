import { useState } from 'react'
import {
  Crosshair,
  ExternalLink,
  Globe,
  Info,
  Map as IconoMapa,
  MapPin,
  Navigation,
} from 'lucide-react'
import { puede } from '../permisos'
import BannerGranja from '../components/BannerGranja'
import { PieGranja } from '../components/BannerAlimentacion'

const CLAVE = 'ubicacionFinca'
const POR_DEFECTO = 'Colombia'

// Acepta "4.711, -74.0721" o una dirección; devuelve null si no hay nada válido
function leer(): string | null {
  try {
    const crudo = localStorage.getItem(CLAVE)
    if (!crudo) return null
    const v = JSON.parse(crudo)
    if (typeof v === 'string' && v.trim()) return v
    if (v && typeof v.texto === 'string' && v.texto.trim()) return v.texto
  } catch {
    // si está dañado, se ignora
  }
  return null
}

const REGEX_COORDENADAS = /^\s*(-?\d+(?:\.\d+)?)\s*[,; ]\s*(-?\d+(?:\.\d+)?)\s*$/

function esCoordenada(texto: string) {
  const m = texto.match(REGEX_COORDENADAS)
  if (!m) return false
  const lat = Number(m[1])
  const lng = Number(m[2])
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180
}

export default function Ubicacion() {
  const edita = puede('ubicacion.editar')

  const guardada = leer()
  const [entrada, setEntrada] = useState(guardada ?? '')
  const [consulta, setConsulta] = useState(guardada ?? POR_DEFECTO)
  const [vista, setVista] = useState<'mapa' | 'satelite'>('mapa')
  const [aviso, setAviso] = useState('')
  const [error, setError] = useState('')
  const [buscandoGps, setBuscandoGps] = useState(false)

  const coordenadas = esCoordenada(consulta)
  const zoom = consulta === POR_DEFECTO ? 5 : coordenadas ? 16 : 14
  const q = coordenadas ? consulta.replace(/\s+/g, '').replace(';', ',') : consulta

  const mapaUrl =
    `https://www.google.com/maps?q=${encodeURIComponent(q)}` +
    `&z=${zoom}&t=${vista === 'satelite' ? 'k' : 'm'}&hl=es&output=embed`
  const abrirUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`
  const rutaUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}`

  const guardar = () => {
    setError('')
    setAviso('')
    const texto = entrada.trim()
    if (!texto) {
      setError('Escribe una dirección o unas coordenadas.')
      return
    }
    try {
      localStorage.setItem(CLAVE, JSON.stringify(texto))
    } catch {
      setError('No se pudo guardar en este navegador.')
      return
    }
    setConsulta(texto)
    setAviso('Ubicación guardada en este navegador.')
  }

  const usarMiUbicacion = () => {
    setError('')
    setAviso('')
    if (!navigator.geolocation) {
      setError('Este navegador no permite obtener la ubicación.')
      return
    }
    setBuscandoGps(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const texto = `${pos.coords.latitude.toFixed(6)}, ${pos.coords.longitude.toFixed(6)}`
        setEntrada(texto)
        setConsulta(texto)
        setBuscandoGps(false)
        setAviso('Se usó tu ubicación actual. Pulsa "Guardar ubicación" para conservarla.')
      },
      () => {
        setBuscandoGps(false)
        setError('No se pudo obtener tu ubicación. Revisa el permiso del navegador.')
      },
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  const pestana = (activa: boolean) =>
    `flex items-center gap-2 rounded-full px-5 py-2.5 font-bold transition ${
      activa ? 'bg-bosque text-white shadow-sm' : 'bg-crema text-marron hover:bg-menta'
    }`

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-5">
      <BannerGranja titulo="Ubicación" subtitulo="Dónde queda tu finca" />

      {/* Dirección o coordenadas */}
      <section className="relative rounded-3xl bg-white shadow-sm p-6 flex flex-col sm:flex-row gap-5 sm:mx-6">
        <span className="pointer-events-none absolute top-5 right-7 w-4 h-1 rounded bg-bosque/60 rotate-[-55deg]" />
        <span className="pointer-events-none absolute top-9 right-5 w-4 h-1 rounded bg-bosque/60 rotate-[20deg]" />

        <span className="w-24 h-24 rounded-full bg-menta flex items-center justify-center shrink-0">
          <MapPin className="w-12 h-12 text-bosque" />
        </span>

        <div className="flex-1 min-w-0 space-y-3">
          <label htmlFor="direccion" className="block font-display font-bold text-xl text-marron">
            Dirección o coordenadas
          </label>
          <input
            id="direccion"
            value={entrada}
            onChange={(e) => setEntrada(e.target.value)}
            disabled={!edita}
            placeholder="Ej: 4.711000, -74.072100 o Vereda La Esperanza, Villeta"
            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-bosque/40 disabled:bg-gray-100 disabled:text-gray-500"
          />

          <div className="flex flex-wrap gap-3">
            <button
              onClick={guardar}
              disabled={!edita}
              className="flex items-center gap-2 bg-bosque hover:bg-bosque-oscuro text-white font-semibold rounded-full px-6 py-3 shadow-md disabled:opacity-50"
            >
              <MapPin className="w-5 h-5" />
              Guardar ubicación
            </button>
            <button
              onClick={usarMiUbicacion}
              disabled={!edita || buscandoGps}
              className="flex items-center gap-2 border-2 border-bosque text-bosque font-semibold rounded-full px-6 py-3 hover:bg-menta disabled:opacity-50"
            >
              <Crosshair className="w-5 h-5" />
              {buscandoGps ? 'Buscando...' : 'Usar mi ubicación actual'}
            </button>
          </div>

          {error && <p className="text-red-600 text-sm">{error}</p>}
          {aviso && <p className="text-bosque text-sm">{aviso}</p>}

          <p className="flex items-start gap-2 text-xs text-gray-500">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            {edita
              ? 'Se guardará solo en este navegador. Para ver las coordenadas de un punto: en Google Maps, haz clic derecho sobre el lugar y toca los números.'
              : 'Solo el Administrador y el Encargado pueden cambiar la ubicación de la finca.'}
          </p>
        </div>
      </section>

      {/* Mapa */}
      <section className="rounded-3xl bg-white shadow-sm p-4 sm:p-5 space-y-4 sm:mx-6">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex gap-2 mr-auto">
            <button onClick={() => setVista('mapa')} className={pestana(vista === 'mapa')}>
              <IconoMapa className="w-5 h-5" />
              Mapa
            </button>
            <button onClick={() => setVista('satelite')} className={pestana(vista === 'satelite')}>
              <Globe className="w-5 h-5" />
              Satélite
            </button>
          </div>

          <a
            href={abrirUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 text-sm"
          >
            <ExternalLink className="w-4 h-4" />
            Abrir en Maps
          </a>
          <a
            href={rutaUrl}
            target="_blank"
            rel="noreferrer"
            title="Cómo llegar"
            className="w-10 h-10 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-600 flex items-center justify-center"
          >
            <Navigation className="w-5 h-5" />
          </a>
        </div>

        <iframe
          key={mapaUrl}
          title="Mapa de la finca"
          src={mapaUrl}
          className="w-full h-[420px] rounded-2xl border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </section>

      {/* Pie sin letrero, como en el diseño */}
      <div className="[&_.z-10]:hidden">
        <PieGranja />
      </div>
    </div>
  )
}