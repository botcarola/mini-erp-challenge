import { useCallback, useState } from 'react'
import { facturasApi } from '@/features/facturas/infrastructure/facturasApi'

interface UseFacturarPresupuestoResult {
  facturandoId: number | null
  error: string | null
  facturar: (presupuestoId: number) => Promise<boolean>
  limpiarError: () => void
}

/** Dispara POST /api/facturas/facturar/{id}. `onFacturado` sirve para refrescar la grilla. */
export function useFacturarPresupuesto(onFacturado: () => void): UseFacturarPresupuestoResult {
  const [facturandoId, setFacturandoId] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  const facturar = useCallback(
    async (presupuestoId: number) => {
      setFacturandoId(presupuestoId)
      setError(null)

      try {
        await facturasApi.facturar(presupuestoId)
        onFacturado()
        return true
      } catch (err) {
        setError(err instanceof Error ? err.message : 'No se pudo facturar el presupuesto.')
        return false
      } finally {
        setFacturandoId(null)
      }
    },
    [onFacturado],
  )

  return { facturandoId, error, facturar, limpiarError: () => setError(null) }
}
