import { useCallback, useEffect, useState } from 'react'
import { presupuestosApi } from '@/features/presupuestos/infrastructure/presupuestosApi'
import { mensajeDeError } from '@/shared/utils/errors'
import type { Presupuesto } from '@/features/presupuestos/domain/types'

interface UsePresupuestosResult {
  presupuestos: Presupuesto[]
  loading: boolean
  error: string | null
  recargar: () => void
}

/** Lista de presupuestos para la grilla. `recargar` sirve para refrescar tras crear/eliminar/facturar. */
export function usePresupuestos(): UsePresupuestosResult {
  const [presupuestos, setPresupuestos] = useState<Presupuesto[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)

  const recargar = useCallback(() => setVersion((v) => v + 1), [])

  useEffect(() => {
    let cancelado = false
    setLoading(true)
    setError(null)

    presupuestosApi
      .listar()
      .then((data) => {
        if (!cancelado) setPresupuestos(data)
      })
      .catch((err: unknown) => {
        console.error('Error al cargar los presupuestos:', err)
        if (!cancelado) setError(mensajeDeError(err, 'No pudimos cargar los presupuestos.'))
      })
      .finally(() => {
        if (!cancelado) setLoading(false)
      })

    return () => {
      cancelado = true
    }
  }, [version])

  return { presupuestos, loading, error, recargar }
}
