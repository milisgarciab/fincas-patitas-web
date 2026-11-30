import type { ReactNode } from 'react'

/** Etiqueta + campo. El campo va dentro del label, así quedan asociados. */
export function Campo({ etiqueta, children }: { etiqueta: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="block text-sm text-gray-600 mb-1">{etiqueta}</span>
      {children}
    </label>
  )
}

/** Botones Cancelar y Guardar al pie de un formulario */
export function BotonesFormulario({
  onCancelar,
  guardando,
  texto,
  textoGuardando,
}: {
  onCancelar: () => void
  guardando: boolean
  texto: string
  textoGuardando: string
}) {
  return (
    <div className="flex gap-3">
      <button
        type="button"
        onClick={onCancelar}
        className="flex-1 border border-gray-300 rounded-lg py-2"
      >
        Cancelar
      </button>
      <button
        type="submit"
        disabled={guardando}
        className="flex-1 bg-bosque hover:bg-bosque-oscuro text-white font-semibold rounded-lg py-2 disabled:opacity-50"
      >
        {guardando ? textoGuardando : texto}
      </button>
    </div>
  )
}