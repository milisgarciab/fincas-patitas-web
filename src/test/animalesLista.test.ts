
import { describe, it, expect } from 'vitest'
import { aLista, etiquetaAnimal } from '../animalesLista'

describe('Pruebas del inventario ganadero', () => {

  describe('Función aLista', () => {
    it('debe devolver los animales cuando recibe una lista', () => {
      const animales = [
        { id: 1, nombre: 'Luna' },
        { id: 2, nombre: 'Manchitas' },
      ]

      expect(aLista(animales)).toEqual(animales)
    })

    it('debe obtener los animales cuando recibe un objeto con data', () => {
      const respuesta = {
        data: [
          { id: 1, nombre: 'Luna' },
        ],
      }

      expect(aLista(respuesta)).toEqual(respuesta.data)
    })

    it('debe devolver una lista vacía cuando no recibe datos', () => {
      expect(aLista(null)).toEqual([])
    })
  })

  describe('Función etiquetaAnimal', () => {
    it('debe mostrar el nombre y código del animal', () => {
      const animal = {
        nombre: 'Luna',
        codigo: 'VAC-001',
      }

      expect(etiquetaAnimal(animal)).toBe('Luna (VAC-001)')
    })

    it('debe mostrar Sin nombre cuando el animal no tiene nombre', () => {
      const animal = {
        nombre: null,
        codigo: 'VAC-002',
      }

      expect(etiquetaAnimal(animal)).toBe('Sin nombre (VAC-002)')
    })

    it('debe mostrar el identificador cuando no existe el animal', () => {
      expect(etiquetaAnimal(null, 15)).toBe('Animal #15')
    })
  })

})
