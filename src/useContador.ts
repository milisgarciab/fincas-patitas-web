import { useEffect, useState } from 'react'

export function useContador(meta: number) {
  const [valor, setValor] = useState(0)
  useEffect(() => {
    if (meta <= 0) {
      setValor(0)
      return
    }
    let cuadro = 0
    const inicio = performance.now()
    const duracion = 900
    const paso = (ahora: number) => {
      const t = Math.min((ahora - inicio) / duracion, 1)
      setValor(Math.round(meta * (1 - Math.pow(1 - t, 3))))
      if (t < 1) cuadro = requestAnimationFrame(paso)
    }
    cuadro = requestAnimationFrame(paso)
    return () => cancelAnimationFrame(cuadro)
  }, [meta])
  return valor
}