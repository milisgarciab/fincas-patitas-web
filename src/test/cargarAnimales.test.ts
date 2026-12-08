
import { beforeEach, describe, it, expect, vi } from 'vitest'

const { getMock } = vi.hoisted(() => ({
  getMock: vi.fn(),
}))

vi.mock('../api', () => ({
  api: {
    get: getMock,
  },
}))

import { cargarAnimales } from '../animalesLista'

describe('Pruebas de carga de animales desde el backend', () => {
  beforeEach(() => {
    getMock.mockReset()
  })

  it('debe cargar los animales de una sola página', async () => {
    getMock.mockResolvedValueOnce({
      data: {
        data: [{ id: 1, nombre: 'Luna' }],
        paginacion: { totalPaginas: 1 },
      },
    })

    const resultado = await cargarAnimales()

    expect(resultado).toHaveLength(1)
    expect(resultado[0].nombre).toBe('Luna')
    expect(getMock).toHaveBeenCalledTimes(1)
  })

  it('debe reunir los animales de varias páginas', async () => {
    getMock
      .mockResolvedValueOnce({
        data: {
          data: [{ id: 1, nombre: 'Luna' }],
          paginacion: { totalPaginas: 2 },
        },
      })
      .mockResolvedValueOnce({
        data: {
          data: [{ id: 2, nombre: 'Manchitas' }],
          paginacion: { totalPaginas: 2 },
        },
      })

    const resultado = await cargarAnimales()

    expect(resultado).toHaveLength(2)
    expect(resultado[0].nombre).toBe('Luna')
    expect(resultado[1].nombre).toBe('Manchitas')
    expect(getMock).toHaveBeenCalledTimes(2)
  })

  it('debe enviar el estado seleccionado al consultar', async () => {
    getMock.mockResolvedValueOnce({
      data: {
        data: [],
        paginacion: { totalPaginas: 1 },
      },
    })

    await cargarAnimales('Activo')

    expect(getMock).toHaveBeenCalledWith('/animales', {
      params: {
        page: 1,
        limit: 100,
        estado: 'Activo',
      },
    })
  })
})
