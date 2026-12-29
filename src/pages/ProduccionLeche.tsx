import { CalendarDays, ClipboardCheck, GlassWater } from 'lucide-react'
import PantallaProduccion, { campo } from '../components/PantallaProduccion'
import { Campo } from '../components/Formulario'
import { num, sumar } from '../produccionComun'

const fmt = (n: number) =>
  n.toLocaleString('es-CO', { maximumFractionDigits: 1 })

export default function ProduccionLeche() {
  return (
    <PantallaProduccion
      ruta="/produccion-leche"
      rutaNuevo="/produccion/leche/nuevo"
      nombre="leche"
      titulo="Leche"
      subtitulo="Controla la producción de leche de tus animales"
      accionTexto="Registrar leche"
      emojiOrigen="🐮"
      fichas={[
        {
          icono: GlassWater,
          fondo: 'bg-menta text-bosque',
          titulo: 'Total',
          valor: (registros) => `${fmt(sumar(registros, 'litros'))} L`,
        },
        {
          icono: CalendarDays,
          fondo: 'bg-sky-100 text-sky-600 dark:bg-sky-900/30',
          titulo: 'Hoy',
          valor: (registros, hoy) => `${fmt(sumar(registros, 'litros', hoy))} L`,
        },
        {
          icono: ClipboardCheck,
          fondo: 'bg-menta text-bosque',
          titulo: 'Registros',
          valor: (registros) => String(registros.length),
        },
      ]}
      columnas={[
        {
          icono: <GlassWater className="w-5 h-5" />,
          titulo: 'Litros',
          celda: (r) => `${fmt(num(r.litros))} L`,
        },
      ]}
      valoresIniciales={(r) => ({
        litros: String(num(r.litros)),
        jornada: r.jornada ?? 'Mañana',
      })}
      camposEdicion={(v, cambiar) => (
        <>
          <Campo etiqueta="Litros">
            <input
              type="number"
              min="0"
              step="0.1"
              value={v.litros}
              onChange={(e) => cambiar('litros', e.target.value)}
              required
              className={campo}
            />
          </Campo>
          <Campo etiqueta="Jornada">
            <select
              value={v.jornada}
              onChange={(e) => cambiar('jornada', e.target.value)}
              className={campo}
            >
              <option value="Mañana">Mañana</option>
              <option value="Tarde">Tarde</option>
            </select>
          </Campo>
        </>
      )}
      cuerpoEdicion={(v) => ({
        litros: Number(v.litros),
        jornada: v.jornada,
      })}
    />
  )
}
