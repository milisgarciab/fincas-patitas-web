import { CalendarDays, Droplet, Egg, Layers } from 'lucide-react'
import PantallaProduccion, { campo } from '../components/PantallaProduccion'
import { Campo } from '../components/Formulario'
import { num, sumar } from '../produccionComun'

const fmt = (n: number) => n.toLocaleString('es-CO')

export default function ProduccionHuevos() {
  return (
    <PantallaProduccion
      ruta="/produccion-huevos"
      rutaNuevo="/produccion/huevos/nuevo"
      nombre="huevos"
      titulo="Huevos"
      subtitulo="Recolecta y registra la producción de huevos"
      accionTexto="Registrar huevos"
      emojiOrigen="🐔"
      fichas={[
        {
          icono: Egg,
          fondo: 'bg-amber-100 text-amber-600 dark:bg-amber-900/30',
          titulo: 'Total recopilado',
          valor: (registros) => fmt(sumar(registros, 'cantidad')),
        },
        {
          icono: CalendarDays,
          fondo: 'bg-sky-100 text-sky-600 dark:bg-sky-900/30',
          titulo: 'Hoy',
          valor: (registros, hoy) => fmt(sumar(registros, 'cantidad', hoy)),
        },
        {
          icono: Egg,
          fondo: 'bg-orange-100 text-orange-600 dark:bg-orange-900/30',
          titulo: 'Rotos',
          valor: (registros) => fmt(sumar(registros, 'cantidad_rotos')),
          colorValor: 'text-red-600',
        },
      ]}
      columnas={[
        {
          icono: <Layers className="w-5 h-5" />,
          titulo: 'Cantidad',
          celda: (r) => fmt(num(r.cantidad)),
        },
        {
          icono: <Droplet className="w-5 h-5" />,
          titulo: 'Rotos',
          celda: (r) => fmt(num(r.cantidad_rotos)),
          clase: (r) =>
            num(r.cantidad_rotos) > 0
              ? 'px-5 py-3 text-sm font-bold text-red-600'
              : 'px-5 py-3 text-sm font-bold text-gray-500',
        },
      ]}
      valoresIniciales={(r) => ({
        cantidad: String(num(r.cantidad)),
        rotos: String(num(r.cantidad_rotos)),
      })}
      camposEdicion={(v, cambiar) => (
        <>
          <Campo etiqueta="Cantidad">
            <input
              type="number"
              min="0"
              value={v.cantidad}
              onChange={(e) => cambiar('cantidad', e.target.value)}
              required
              className={campo}
            />
          </Campo>
          <Campo etiqueta="Rotos">
            <input
              type="number"
              min="0"
              value={v.rotos}
              onChange={(e) => cambiar('rotos', e.target.value)}
              className={campo}
            />
          </Campo>
        </>
      )}
      cuerpoEdicion={(v) => ({
        cantidad: Number(v.cantidad),
        cantidad_rotos: Number(v.rotos),
      })}
      validar={(v) =>
        Number(v.rotos) > Number(v.cantidad)
          ? 'Los huevos rotos no pueden superar la cantidad recolectada.'
          : null
      }
    />
  )
}
