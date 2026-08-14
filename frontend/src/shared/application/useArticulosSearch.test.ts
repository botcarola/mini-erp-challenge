import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useArticulosSearch } from '@/shared/application/useArticulosSearch'
import { articulosApi } from '@/shared/infrastructure/articulosApi'

vi.mock('@/shared/infrastructure/articulosApi', () => ({
  articulosApi: { buscar: vi.fn() },
}))

describe('useArticulosSearch', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('busca (con debounce) y devuelve resultados', async () => {
    vi.mocked(articulosApi.buscar).mockResolvedValue([])

    const { result } = renderHook(() => useArticulosSearch('teclado'))

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(articulosApi.buscar).toHaveBeenCalledWith('teclado')
    expect(result.current.error).toBeNull()
  })

  it('traduce un error de red a un mensaje humano', async () => {
    vi.mocked(articulosApi.buscar).mockRejectedValue(new TypeError('Failed to fetch'))

    const { result } = renderHook(() => useArticulosSearch('teclado'))

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.error).toBe('No se pudo conectar con el servidor. Revisá tu conexión e intentá de nuevo.')
  })

  it('reintentar() vuelve a buscar con el mismo texto', async () => {
    vi.mocked(articulosApi.buscar).mockResolvedValue([])
    const { result } = renderHook(() => useArticulosSearch('teclado'))
    await waitFor(() => expect(result.current.loading).toBe(false))

    act(() => result.current.reintentar())

    await waitFor(() => expect(articulosApi.buscar).toHaveBeenCalledTimes(2))
  })
})
