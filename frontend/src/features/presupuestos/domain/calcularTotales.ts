import type { Totales } from '@/features/presupuestos/domain/types'

/**
 * Forma minima que necesita una linea para poder calcularse: tanto un
 * PresupuestoItem ya persistido como una linea en borrador (durante el alta,
 * antes de crear el presupuesto) cumplen esta forma.
 */
export interface LineaCalculable {
  cantidad: number
  precioUnitario: number
  descuentoPct: number
  alicuotaIva: number
}

/**
 * Espejo exacto de PresupuestoService.CalcularTotales del backend:
 * el IVA se calcula por linea segun su propia alicuota, redondeando a 2
 * decimales por linea, y recien despues se suma (no un IVA global sobre el
 * subtotal). El backend sigue siendo la fuente de verdad de lo que se guarda;
 * esto es solo para el total en vivo del editor.
 */
export function calcularTotales(items: LineaCalculable[]): Totales {
  let subtotal = 0
  let iva = 0

  for (const item of items) {
    const subtotalLinea = item.cantidad * item.precioUnitario * (1 - item.descuentoPct / 100)
    const ivaLinea = redondear2(subtotalLinea * (item.alicuotaIva / 100))
    subtotal += subtotalLinea
    iva += ivaLinea
  }

  return { subtotal, iva, total: subtotal + iva }
}

function redondear2(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100
}
