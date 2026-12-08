
import { beforeEach, describe, it, expect } from 'vitest'

import { NOMBRE_ROL, rolActual, puede } from '../permisos'

describe('Pruebas de permisos y roles de usuarios', () => {

  beforeEach(() => {
    localStorage.clear()
  })

  describe('Validación de nombres de roles', () => {
    it('debe identificar correctamente al administrador', () => {
      expect(NOMBRE_ROL[1]).toBe('Administrador')
    })

    it('debe identificar correctamente al encargado', () => {
      expect(NOMBRE_ROL[2]).toBe('Encargado')
    })

    it('debe identificar correctamente al empleado', () => {
      expect(NOMBRE_ROL[3]).toBe('Empleado')
    })
  })

  describe('Función rolActual', () => {
    it('debe obtener el rol del usuario almacenado', () => {
      localStorage.setItem('user', JSON.stringify({ rol_id: 1 }))

      expect(rolActual()).toBe(1)
    })

    it('debe asignar el rol más restringido cuando no existe usuario', () => {
      expect(rolActual()).toBe(3)
    })
  })

  describe('Función puede', () => {
    it('el administrador debe poder gestionar usuarios', () => {
      expect(puede('usuarios.gestionar', 1)).toBe(true)
    })

    it('el encargado no debe poder gestionar usuarios', () => {
      expect(puede('usuarios.gestionar', 2)).toBe(false)
    })

    it('el empleado debe poder editar registros', () => {
      expect(puede('registros.editar', 3)).toBe(true)
    })

    it('el empleado no debe poder eliminar registros', () => {
      expect(puede('registros.eliminar', 3)).toBe(false)
    })

    it('el encargado debe poder consultar finanzas', () => {
      expect(puede('finanzas.ver', 2)).toBe(true)
    })

    it('el empleado no debe poder consultar finanzas', () => {
      expect(puede('finanzas.ver', 3)).toBe(false)
    })
  })
})
