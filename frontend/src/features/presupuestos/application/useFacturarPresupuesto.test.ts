import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useFacturarPresupuesto } from '@/features/presupuestos/application/useFacturarPresupuesto'
import { facturasApi } from '@/features/facturas/infrastructure/facturasApi'
import type { Factura } from '@/features/facturas/domain/types'

vi.mock('@/features/facturas/infrastructure/facturasApi', () => ({
  facturasApi: { facturar: vi.fn() },
}))

describe('useFacturarPresupuesto', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('en caso de exito, llama a la API, dispara onFacturado y no deja error', async () => {
    const factura: Factura = { id: 1, numero: 1, fecha: '2026-08-13T00:00:00Z', presupuestoId: 5, subtotal: 100, iva: 21, total: 121 }
    vi.mocked(facturasApi.facturar).mockResolvedValue(factura)
    const onFacturado = vi.fn()

    const { result } = renderHook(() => useFacturarPresupuesto(onFacturado))

    let ok: boolean | undefined
    await act(async () => {
      ok = await result.current.facturar(5)
    })

    expect(facturasApi.facturar).toHaveBeenCalledWith(5)
    expect(onFacturado).toHaveBeenCalledTimes(1)
    expect(ok).toBe(true)
    expect(result.current.error).toBeNull()
    expect(result.current.facturandoId).toBeNull()
  })

  it('en caso de error, expone el mensaje del backend y no llama a onFacturado', async () => {
    vi.mocked(facturasApi.facturar).mockRejectedValue(new Error('Stock insuficiente para el articulo ART-006.'))
    const onFacturado = vi.fn()

    const { result } = renderHook(() => useFacturarPresupuesto(onFacturado))

    let ok: boolean | undefined
    await act(async () => {
      ok = await result.current.facturar(7)
    })

    expect(ok).toBe(false)
    expect(onFacturado).not.toHaveBeenCalled()
    expect(result.current.error).toBe('Stock insuficiente para el articulo ART-006.')
  })

  it('limpiarError vuelve el error a null', async () => {
    vi.mocked(facturasApi.facturar).mockRejectedValue(new Error('El presupuesto ya fue facturado.'))

    const { result } = renderHook(() => useFacturarPresupuesto(vi.fn()))

    await act(async () => {
      await result.current.facturar(1)
    })
    expect(result.current.error).not.toBeNull()

    act(() => result.current.limpiarError())
    expect(result.current.error).toBeNull()
  })
})
