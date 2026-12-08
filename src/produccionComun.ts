// Funciones compartidas por las pantallas de producción (huevos y leche)

export const num = (v: unknown) => Number(v) || 0

// Día local YYYY-MM-DD de un registro
export const dia = (iso: string | null | undefined) => {
  if (!iso) return ''
  const d = new Date(iso)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export const fechaHora = (f: string | null | undefined) =>
  f ? new Date(f).toLocaleString('es-CO', { dateStyle: 'short', timeStyle: 'short' }) : '—'

// Para el input datetime-local (hora local, sin zona)
export const aLocal = (d: Date) => {
  const c = new Date(d)
  c.setMinutes(c.getMinutes() - c.getTimezoneOffset())
  return c.toISOString().slice(0, 16)
}

// Nombre del animal o del lote al que pertenece un registro
export const nombreOrigen = (r: any) =>
  r.animales
    ? `${r.animales.nombre ?? 'Sin nombre'} (${r.animales.codigo})`
    : r.lotes_animales
      ? r.lotes_animales.nombre
      : r.animal_id
        ? `Animal #${r.animal_id}`
        : r.lote_id
          ? `Lote #${r.lote_id}`
          : '—'

// Suma un campo numérico de los registros; con soloDia, solo los de ese día
export const sumar = (registros: any[], campo: string, soloDia?: string) =>
  registros
    .filter((r) => !soloDia || dia(r.registrado_en) === soloDia)
    .reduce((s, r) => s + num(r[campo]), 0)