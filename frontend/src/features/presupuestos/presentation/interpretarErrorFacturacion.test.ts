import { describe, expect, it } from 'vitest'
import { interpretarErrorFacturacion } from '@/features/presupuestos/presentation/interpretarErrorFacturacion'

describe('interpretarErrorFacturacion', () => {
  it('extrae codigo y descripcion cuando el mensaje es de stock insuficiente', () => {
    const detalle = interpretarErrorFacturacion('Stock insuficiente para el articulo ART-006 (Auriculares).')

    expect(detalle.articulo).toEqual({ codigo: 'ART-006', descripcion: 'Auriculares' })
    expect(detalle.motivo).toMatch(/no hay stock suficiente/i)
  })

  it('deja el mensaje tal cual y sin articulo cuando no es un error de stock', () => {
    const detalle = interpretarErrorFacturacion('El presupuesto ya fue facturado.')

    expect(detalle.articulo).toBeNull()
    expect(detalle.motivo).toBe('El presupuesto ya fue facturado.')
  })

  it('tambien funciona con el mensaje de presupuesto vencido', () => {
    const detalle = interpretarErrorFacturacion('El presupuesto esta vencido y no se puede facturar.')

    expect(detalle.articulo).toBeNull()
    expect(detalle.motivo).toBe('El presupuesto esta vencido y no se puede facturar.')
  })
})
