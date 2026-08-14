import { useCallback, useState } from 'react'
import { facturasApi } from '@/features/facturas/infrastructure/facturasApi'
import { mensajeDeError } from '@/shared/utils/errors'
import type { Presupuesto } from '@/features/presupuestos/domain/types'

export interface ErrorFacturacion {
  presupuestoNumero: number
  mensaje: string
}

interface UseFacturarPresupuestoResult {
  facturandoId: number | null
  errorFacturacion: ErrorFacturacion | null
  cerrarError: () => void
  facturar: (presupuesto: Presupuesto) => Promise<boolean>
}

/** Dispara POST /api/facturas/facturar/{id}. `onFacturado` sirve para refrescar la grilla. */
export function useFacturarPresupuesto(onFacturado: () => void): UseFacturarPresupuestoResult {
  const [facturandoId, setFacturandoId] = useState<number | null>(null)
  const [errorFacturacion, setErrorFacturacion] = useState<ErrorFacturacion | null>(null)

  const facturar = useCallback(
    async (presupuesto: Presupuesto) => {
      setFacturandoId(presupuesto.id)

      try {
        await facturasApi.facturar(presupuesto.id)
        onFacturado()
        return true
      } catch (err) {
        setErrorFacturacion({
          presupuestoNumero: presupuesto.numero,
          mensaje: mensajeDeError(err, 'No se pudo facturar el presupuesto.'),
        })
        return false
      } finally {
        setFacturandoId(null)
      }
    },
    [onFacturado],
  )

  return { facturandoId, errorFacturacion, cerrarError: () => setErrorFacturacion(null), facturar }
}
