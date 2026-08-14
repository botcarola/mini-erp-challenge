import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useClientes } from '@/shared/application/useClientes'
import { clientesApi } from '@/shared/infrastructure/clientesApi'

vi.mock('@/shared/infrastructure/clientesApi', () => ({
  clientesApi: { listar: vi.fn() },
}))

describe('useClientes', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('carga la lista y apaga el loading al terminar', async () => {
    vi.mocked(clientesApi.listar).mockResolvedValue([])

    const { result } = renderHook(() => useClientes())
    expect(result.current.loading).toBe(true)

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.clientes).toEqual([])
    expect(result.current.error).toBeNull()
  })

  it('traduce un error de red a un mensaje humano', async () => {
    vi.mocked(clientesApi.listar).mockRejectedValue(new TypeError('Failed to fetch'))

    const { result } = renderHook(() => useClientes())

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.error).toBe('No se pudo conectar con el servidor. Revisá tu conexión e intentá de nuevo.')
  })

  it('recargar() vuelve a pedir la lista', async () => {
    vi.mocked(clientesApi.listar).mockResolvedValue([])
    const { result } = renderHook(() => useClientes())
    await waitFor(() => expect(result.current.loading).toBe(false))

    act(() => result.current.recargar())

    await waitFor(() => expect(clientesApi.listar).toHaveBeenCalledTimes(2))
  })
})
