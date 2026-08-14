import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useCrearPresupuestoForm } from '@/features/presupuestos/application/useCrearPresupuestoForm'
import { presupuestosApi } from '@/features/presupuestos/infrastructure/presupuestosApi'
import { useToast } from '@/shared/presentation/ToastProvider'
import { ApiError } from '@/shared/infrastructure/httpClient'
import type { Presupuesto } from '@/features/presupuestos/domain/types'
import type { Articulo } from '@/shared/domain/types'

vi.mock('@/features/presupuestos/infrastructure/presupuestosApi', () => ({
  presupuestosApi: { crear: vi.fn() },
}))

vi.mock('@/shared/presentation/ToastProvider', () => ({
  useToast: vi.fn(),
}))

const mostrarToast = vi.fn()

const ART_001: Articulo = {
  id: 1,
  codigo: 'ART-001',
  descripcion: 'Teclado mecanico',
  precioUnitario: 35000,
  stockActual: 50,
  alicuotaIva: 21,
}

const ART_004: Articulo = {
  id: 4,
  codigo: 'ART-004',
  descripcion: 'Resma de papel A4',
  precioUnitario: 4500,
  stockActual: 200,
  alicuotaIva: 10.5,
}

describe('useCrearPresupuestoForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(useToast).mockReturnValue({ mostrarToast })
  })

  it('agrega un articulo nuevo con cantidad 1 y snapshot de precio/alicuota', () => {
    const { result } = renderHook(() => useCrearPresupuestoForm())

    act(() => result.current.agregarArticulo(ART_001))

    expect(result.current.lineas).toEqual([
      {
        articuloId: 1,
        codigo: 'ART-001',
        descripcion: 'Teclado mecanico',
        cantidad: 1,
        descuentoPct: 0,
        precioUnitario: 35000,
        alicuotaIva: 21,
        stockActual: 50,
      },
    ])
  })

  it('si se agrega el mismo articulo de nuevo, incrementa la cantidad en vez de duplicar la linea', () => {
    const { result } = renderHook(() => useCrearPresupuestoForm())

    act(() => result.current.agregarArticulo(ART_001))
    act(() => result.current.agregarArticulo(ART_001))

    expect(result.current.lineas).toHaveLength(1)
    expect(result.current.lineas[0].cantidad).toBe(2)
  })

  it('actualizarLinea cambia cantidad/descuento solo de la linea indicada', () => {
    const { result } = renderHook(() => useCrearPresupuestoForm())

    act(() => result.current.agregarArticulo(ART_001))
    act(() => result.current.agregarArticulo(ART_004))
    act(() => result.current.actualizarLinea(ART_004.id, { cantidad: 5, descuentoPct: 10 }))

    const linea001 = result.current.lineas.find((l) => l.articuloId === ART_001.id)
    const linea004 = result.current.lineas.find((l) => l.articuloId === ART_004.id)

    expect(linea001?.cantidad).toBe(1)
    expect(linea004).toMatchObject({ cantidad: 5, descuentoPct: 10 })
  })

  it('quitarLinea elimina la linea del articulo indicado', () => {
    const { result } = renderHook(() => useCrearPresupuestoForm())

    act(() => result.current.agregarArticulo(ART_001))
    act(() => result.current.quitarLinea(ART_001.id))

    expect(result.current.lineas).toHaveLength(0)
  })

  it('recalcula los totales en vivo cuando cambian las lineas', () => {
    const { result } = renderHook(() => useCrearPresupuestoForm())

    expect(result.current.totales).toEqual({ subtotal: 0, iva: 0, total: 0 })

    act(() => result.current.agregarArticulo(ART_001))
    act(() => result.current.agregarArticulo(ART_004))

    expect(result.current.totales).toEqual({ subtotal: 39500, iva: 7822.5, total: 47322.5 })
  })

  it('puedeGuardar es false sin cliente, sin lineas, o con una linea invalida', () => {
    const { result } = renderHook(() => useCrearPresupuestoForm())

    expect(result.current.puedeGuardar).toBe(false)

    act(() => result.current.setClienteId(1))
    expect(result.current.puedeGuardar).toBe(false) // todavia sin lineas

    act(() => result.current.agregarArticulo(ART_001))
    expect(result.current.puedeGuardar).toBe(true)

    act(() => result.current.actualizarLinea(ART_001.id, { cantidad: 0 }))
    expect(result.current.puedeGuardar).toBe(false)
  })

  it('puedeGuardar es false si la validez en dias no es mayor a 0', () => {
    const { result } = renderHook(() => useCrearPresupuestoForm())

    act(() => result.current.setClienteId(1))
    act(() => result.current.agregarArticulo(ART_001))
    expect(result.current.puedeGuardar).toBe(true)

    act(() => result.current.setValidezDias(0))
    expect(result.current.validezValida).toBe(false)
    expect(result.current.puedeGuardar).toBe(false)
  })

  it('guardar() rechaza sin llamar a la API si no hay cliente elegido', async () => {
    const { result } = renderHook(() => useCrearPresupuestoForm())
    act(() => result.current.agregarArticulo(ART_001))

    await act(async () => {
      await expect(result.current.guardar()).rejects.toThrow('Elegí un cliente.')
    })

    expect(presupuestosApi.crear).not.toHaveBeenCalled()
  })

  it('guardar() llama a la API con el payload correcto y devuelve el presupuesto creado', async () => {
    const presupuestoCreado: Presupuesto = {
      id: 10,
      numero: 10,
      fecha: '2026-08-13T00:00:00Z',
      clienteId: 1,
      clienteRazonSocial: 'Distribuidora del Sur S.A.',
      estado: 'Aprobado',
      validezDias: 15,
      items: [],
      subtotal: 0,
      iva: 0,
      total: 0,
    }
    vi.mocked(presupuestosApi.crear).mockResolvedValue(presupuestoCreado)

    const { result } = renderHook(() => useCrearPresupuestoForm())
    act(() => result.current.setClienteId(1))
    act(() => result.current.agregarArticulo(ART_001))
    act(() => result.current.actualizarLinea(ART_001.id, { cantidad: 2, descuentoPct: 5 }))

    let creado: Presupuesto | undefined
    await act(async () => {
      creado = await result.current.guardar()
    })

    expect(presupuestosApi.crear).toHaveBeenCalledWith({
      clienteId: 1,
      validezDias: 15,
      items: [{ articuloId: ART_001.id, cantidad: 2, descuentoPct: 5 }],
    })
    expect(creado).toBe(presupuestoCreado)
    expect(mostrarToast).not.toHaveBeenCalled()
  })

  it('guardar() muestra el mensaje de error del backend como notificación si la API rechaza la creacion', async () => {
    vi.mocked(presupuestosApi.crear).mockRejectedValue(new ApiError('La cantidad debe ser mayor a cero.', 400))

    const { result } = renderHook(() => useCrearPresupuestoForm())
    act(() => result.current.setClienteId(1))
    act(() => result.current.agregarArticulo(ART_001))

    await act(async () => {
      await expect(result.current.guardar()).rejects.toThrow('La cantidad debe ser mayor a cero.')
    })

    expect(mostrarToast).toHaveBeenCalledWith('La cantidad debe ser mayor a cero.', 'error')
  })
})
