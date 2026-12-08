
import { describe, it, expect } from 'vitest'
import { hoyLocal, fechaLocal, aInputFechaHora } from '../fechas'

describe('Pruebas unitarias del manejo de fechas', () => {

  it('debe devolver la fecha actual en formato YYYY-MM-DD', () => {
    const resultado = hoyLocal()

    expect(resultado).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })

  it('debe convertir una fecha ISO al formato YYYY-MM-DD local', () => {
    const resultado = fechaLocal('2026-12-02T15:30:00')

    expect(resultado).toBe('2026-12-02')
  })

  it('debe convertir una fecha ISO al formato de datetime-local', () => {
    const resultado = aInputFechaHora('2026-12-02T15:30:00')

    expect(resultado).toBe('2026-12-02T15:30')
  })

})
