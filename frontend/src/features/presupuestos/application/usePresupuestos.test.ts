import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { usePresupuestos } from '@/features/presupuestos/application/usePresupuestos'
import { presupuestosApi } from '@/features/presupuestos/infrastructure/presupuestosApi'

vi.mock('@/features/presupuestos/infrastructure/presupuestosApi', () => ({
  presupuestosApi: { listar: vi.fn() },
}))

describe('usePresupuestos', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('carga la lista y apaga el loading al terminar', async () => {
    vi.mocked(presupuestosApi.listar).mockResolvedValue([])

    const { result } = renderHook(() => usePresupuestos())
    expect(result.current.loading).toBe(true)

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.presupuestos).toEqual([])
    expect(result.current.error).toBeNull()
  })

  it('traduce un error de red a un mensaje humano, sin exponer el texto tecnico crudo', async () => {
    vi.mocked(presupuestosApi.listar).mockRejectedValue(new TypeError('Failed to fetch'))

    const { result } = renderHook(() => usePresupuestos())

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.error).toBe('No se pudo conectar con el servidor. Revisá tu conexión e intentá de nuevo.')
  })

  it('recargar() vuelve a pedir la lista', async () => {
    vi.mocked(presupuestosApi.listar).mockResolvedValue([])
    const { result } = renderHook(() => usePresupuestos())
    await waitFor(() => expect(result.current.loading).toBe(false))

    act(() => result.current.recargar())

    await waitFor(() => expect(presupuestosApi.listar).toHaveBeenCalledTimes(2))
  })
})
