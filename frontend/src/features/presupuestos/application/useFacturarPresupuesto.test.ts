import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useFacturarPresupuesto } from '@/features/presupuestos/application/useFacturarPresupuesto'
import { facturasApi } from '@/features/facturas/infrastructure/facturasApi'
import { ApiError } from '@/shared/infrastructure/httpClient'
import type { Factura } from '@/features/facturas/domain/types'
import type { Presupuesto } from '@/features/presupuestos/domain/types'

vi.mock('@/features/facturas/infrastructure/facturasApi', () => ({
  facturasApi: { facturar: vi.fn() },
}))

const PRESUPUESTO: Presupuesto = {
  id: 7,
  numero: 12,
  fecha: '2026-08-13T00:00:00Z',
  clienteId: 1,
  clienteRazonSocial: 'Consumidor Final',
  estado: 'Aprobado',
  validezDias: 15,
  items: [],
  subtotal: 100,
  iva: 21,
  total: 121,
}

describe('useFacturarPresupuesto', () => {
  it('en caso de exito, llama a la API con el id, dispara onFacturado y no deja error', async () => {
    const factura: Factura = {
      id: 1,
      numero: 1,
      fecha: '2026-08-13T00:00:00Z',
      presupuestoId: 7,
      subtotal: 100,
      iva: 21,
      total: 121,
    }
    vi.mocked(facturasApi.facturar).mockResolvedValue(factura)
    const onFacturado = vi.fn()

    const { result } = renderHook(() => useFacturarPresupuesto(onFacturado))

    let ok: boolean | undefined
    await act(async () => {
      ok = await result.current.facturar(PRESUPUESTO)
    })

    expect(facturasApi.facturar).toHaveBeenCalledWith(PRESUPUESTO.id)
    expect(onFacturado).toHaveBeenCalledTimes(1)
    expect(ok).toBe(true)
    expect(result.current.errorFacturacion).toBeNull()
    expect(result.current.facturandoId).toBeNull()
  })

  it('en caso de error de negocio (400), guarda el numero de presupuesto y el mensaje del backend para el modal', async () => {
    vi.mocked(facturasApi.facturar).mockRejectedValue(
      new ApiError('Stock insuficiente para el articulo ART-006 (Auriculares).', 400),
    )
    const onFacturado = vi.fn()

    const { result } = renderHook(() => useFacturarPresupuesto(onFacturado))

    let ok: boolean | undefined
    await act(async () => {
      ok = await result.current.facturar(PRESUPUESTO)
    })

    expect(ok).toBe(false)
    expect(onFacturado).not.toHaveBeenCalled()
    expect(result.current.errorFacturacion).toEqual({
      presupuestoNumero: PRESUPUESTO.numero,
      mensaje: 'Stock insuficiente para el articulo ART-006 (Auriculares).',
    })
  })

  it('en caso de error de red, guarda un mensaje generico en vez del error tecnico crudo', async () => {
    vi.mocked(facturasApi.facturar).mockRejectedValue(new TypeError('Failed to fetch'))

    const { result } = renderHook(() => useFacturarPresupuesto(vi.fn()))

    await act(async () => {
      await result.current.facturar(PRESUPUESTO)
    })

    expect(result.current.errorFacturacion?.mensaje).toBe(
      'No se pudo conectar con el servidor. Revisá tu conexión e intentá de nuevo.',
    )
  })

  it('cerrarError vuelve el estado de error a null', async () => {
    vi.mocked(facturasApi.facturar).mockRejectedValue(new ApiError('El presupuesto ya fue facturado.', 400))

    const { result } = renderHook(() => useFacturarPresupuesto(vi.fn()))

    await act(async () => {
      await result.current.facturar(PRESUPUESTO)
    })
    expect(result.current.errorFacturacion).not.toBeNull()

    act(() => result.current.cerrarError())
    expect(result.current.errorFacturacion).toBeNull()
  })
})
