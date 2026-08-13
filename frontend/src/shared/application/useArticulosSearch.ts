import { useEffect, useState } from 'react'
import { articulosApi } from '@/shared/infrastructure/articulosApi'
import type { Articulo } from '@/shared/domain/types'

const DEBOUNCE_MS = 300

interface UseArticulosSearchResult {
  resultados: Articulo[]
  loading: boolean
  error: string | null
}

/** Busca articulos por codigo/descripcion con debounce. Vuelve a buscar cuando cambia `busqueda`. */
export function useArticulosSearch(busqueda: string): UseArticulosSearchResult {
  const [resultados, setResultados] = useState<Articulo[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelado = false
    setLoading(true)
    setError(null)

    const timeoutId = window.setTimeout(() => {
      articulosApi
        .buscar(busqueda)
        .then((data) => {
          if (!cancelado) setResultados(data)
        })
        .catch((err: unknown) => {
          if (!cancelado) setError(err instanceof Error ? err.message : 'Error al buscar articulos.')
        })
        .finally(() => {
          if (!cancelado) setLoading(false)
        })
    }, DEBOUNCE_MS)

    return () => {
      cancelado = true
      window.clearTimeout(timeoutId)
    }
  }, [busqueda])

  return { resultados, loading, error }
}
