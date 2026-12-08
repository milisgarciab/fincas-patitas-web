
import { describe, it, expect } from 'vitest'

describe('Pruebas iniciales de Fincas y Patitas', () => {
  it('debe comprobar que el sistema está funcionando', () => {
    const sistema = 'Fincas y Patitas'

    expect(sistema).toBe('Fincas y Patitas')
  })

  it('debe comprobar que un animal tiene un nombre', () => {
    const animal = {
      nombre: 'Luna',
      especie: 'Vaca',
    }

    expect(animal.nombre).toBe('Luna')
    expect(animal.especie).toBe('Vaca')
  })
})
