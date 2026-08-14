import { useCallback, useMemo, useState } from 'react'
import { presupuestosApi } from '@/features/presupuestos/infrastructure/presupuestosApi'
import { calcularTotales } from '@/features/presupuestos/domain/calcularTotales'
import type { Presupuesto } from '@/features/presupuestos/domain/types'
import type { Articulo } from '@/shared/domain/types'
import { useToast } from '@/shared/presentation/ToastProvider'
import { mensajeDeError } from '@/shared/utils/errors'

export interface LineaBorrador {
  articuloId: number
  codigo: string
  descripcion: string
  cantidad: number
  descuentoPct: number
  precioUnitario: number
  alicuotaIva: number
  stockActual: number
}

const VALIDEZ_DIAS_DEFAULT = 15

/**
 * Encapsula todo el estado y las reglas del formulario de alta: cliente,
 * lineas (agregar/actualizar/quitar), totales en vivo y el submit contra la API.
 * La pagina/los componentes solo llaman estas funciones y renderizan el resultado.
 */
export function useCrearPresupuestoForm() {
  const { mostrarToast } = useToast()
  const [clienteId, setClienteId] = useState<number | null>(null)
  const [validezDias, setValidezDias] = useState(VALIDEZ_DIAS_DEFAULT)
  const [lineas, setLineas] = useState<LineaBorrador[]>([])
  const [guardando, setGuardando] = useState(false)

  const agregarArticulo = useCallback((articulo: Articulo) => {
    setLineas((actuales) => {
      const existente = actuales.find((l) => l.articuloId === articulo.id)
      if (existente) {
        return actuales.map((l) => (l.articuloId === articulo.id ? { ...l, cantidad: l.cantidad + 1 } : l))
      }
      return [
        ...actuales,
        {
          articuloId: articulo.id,
          codigo: articulo.codigo,
          descripcion: articulo.descripcion,
          cantidad: 1,
          descuentoPct: 0,
          precioUnitario: articulo.precioUnitario,
          alicuotaIva: articulo.alicuotaIva,
          stockActual: articulo.stockActual,
        },
      ]
    })
  }, [])

  const actualizarLinea = useCallback(
    (articuloId: number, cambios: Partial<Pick<LineaBorrador, 'cantidad' | 'descuentoPct'>>) => {
      setLineas((actuales) => actuales.map((l) => (l.articuloId === articuloId ? { ...l, ...cambios } : l)))
    },
    [],
  )

  const quitarLinea = useCallback((articuloId: number) => {
    setLineas((actuales) => actuales.filter((l) => l.articuloId !== articuloId))
  }, [])

  const totales = useMemo(() => calcularTotales(lineas), [lineas])

  const validezValida = validezDias > 0
  const lineasValidas = lineas.every((l) => l.cantidad > 0 && l.descuentoPct >= 0 && l.descuentoPct <= 100)
  const puedeGuardar = clienteId !== null && lineas.length > 0 && lineasValidas && validezValida

  const guardar = useCallback(async (): Promise<Presupuesto> => {
    if (clienteId === null) throw new Error('Elegí un cliente.')

    setGuardando(true)

    try {
      return await presupuestosApi.crear({
        clienteId,
        validezDias,
        items: lineas.map((l) => ({
          articuloId: l.articuloId,
          cantidad: l.cantidad,
          descuentoPct: l.descuentoPct,
        })),
      })
    } catch (err) {
      mostrarToast(mensajeDeError(err, 'No se pudo crear el presupuesto.'), 'error')
      throw err
    } finally {
      setGuardando(false)
    }
  }, [clienteId, validezDias, lineas, mostrarToast])

  return {
    clienteId,
    setClienteId,
    validezDias,
    setValidezDias,
    validezValida,
    lineas,
    agregarArticulo,
    actualizarLinea,
    quitarLinea,
    totales,
    puedeGuardar,
    guardando,
    guardar,
  }
}
