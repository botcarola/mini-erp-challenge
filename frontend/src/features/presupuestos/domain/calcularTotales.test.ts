import { describe, expect, it } from 'vitest'
import { calcularTotales } from '@/features/presupuestos/domain/calcularTotales'

describe('calcularTotales', () => {
  it('calcula subtotal, iva y total con una sola alicuota y sin descuento', () => {
    const totales = calcularTotales([
      { cantidad: 10, precioUnitario: 100, descuentoPct: 0, alicuotaIva: 21 },
      { cantidad: 2, precioUnitario: 50, descuentoPct: 0, alicuotaIva: 21 },
    ])

    expect(totales.subtotal).toBe(1100)
    expect(totales.iva).toBe(231)
    expect(totales.total).toBe(1331)
  })

  it('aplica el descuento antes de calcular el iva', () => {
    const totales = calcularTotales([{ cantidad: 10, precioUnitario: 100, descuentoPct: 10, alicuotaIva: 21 }])

    // 10 * 100 = 1000; -10% => 900; IVA 21% => 189; total 1089.
    expect(totales.subtotal).toBe(900)
    expect(totales.iva).toBe(189)
    expect(totales.total).toBe(1089)
  })

  it('calcula el iva por linea segun su propia alicuota cuando son mixtas', () => {
    const totales = calcularTotales([
      { cantidad: 10, precioUnitario: 100, descuentoPct: 0, alicuotaIva: 21 }, // sub 1000, iva 210
      { cantidad: 4, precioUnitario: 50, descuentoPct: 0, alicuotaIva: 10.5 }, // sub 200, iva 21
    ])

    expect(totales.subtotal).toBe(1200)
    expect(totales.iva).toBe(231) // 210 + 21, no un iva global sobre el subtotal
    expect(totales.total).toBe(1431)
  })

  it('reproduce el ejemplo del README con alicuotas mixtas (ART-001 + ART-004)', () => {
    const totales = calcularTotales([
      { cantidad: 1, precioUnitario: 35000, descuentoPct: 0, alicuotaIva: 21 },
      { cantidad: 1, precioUnitario: 4500, descuentoPct: 0, alicuotaIva: 10.5 },
    ])

    expect(totales.subtotal).toBe(39500)
    expect(totales.iva).toBe(7822.5)
    expect(totales.total).toBe(47322.5)
  })

  it('redondea el iva por linea antes de sumar, no sobre el total global', () => {
    // Dos lineas cuyo iva "crudo" es 0.005 cada una. Si se redondeara recien
    // al final sobre la suma, 0.005 + 0.005 = 0.01 exacto. Redondeando cada
    // linea por separado (regla de negocio 2) da 0.01 + 0.01 = 0.02.
    const totales = calcularTotales([
      { cantidad: 1, precioUnitario: 1, descuentoPct: 0, alicuotaIva: 0.5 },
      { cantidad: 1, precioUnitario: 1, descuentoPct: 0, alicuotaIva: 0.5 },
    ])

    expect(totales.iva).toBe(0.02)
  })

  it('devuelve todo en cero sin lineas', () => {
    expect(calcularTotales([])).toEqual({ subtotal: 0, iva: 0, total: 0 })
  })
})
