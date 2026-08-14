import { useCallback, useEffect, useState } from 'react'
import { articulosApi } from '@/shared/infrastructure/articulosApi'
import { mensajeDeError } from '@/shared/utils/errors'
import type { Articulo } from '@/shared/domain/types'

const DEBOUNCE_MS = 300

interface UseArticulosSearchResult {
  resultados: Articulo[]
  loading: boolean
  error: string | null
  reintentar: () => void
}

/** Busca articulos por codigo/descripcion con debounce. Vuelve a buscar cuando cambia `busqueda`. */
export function useArticulosSearch(busqueda: string): UseArticulosSearchResult {
  const [resultados, setResultados] = useState<Articulo[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)

  const reintentar = useCallback(() => setVersion((v) => v + 1), [])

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
          console.error('Error al buscar articulos:', err)
          if (!cancelado) setError(mensajeDeError(err, 'No pudimos buscar artículos.'))
        })
        .finally(() => {
          if (!cancelado) setLoading(false)
        })
    }, DEBOUNCE_MS)

    return () => {
      cancelado = true
      window.clearTimeout(timeoutId)
    }
  }, [busqueda, version])

  return { resultados, loading, error, reintentar }
}
