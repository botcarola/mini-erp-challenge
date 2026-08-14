import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PresupuestosListPage } from '@/features/presupuestos/presentation/pages/PresupuestosListPage'
import { usePresupuestos } from '@/features/presupuestos/application/usePresupuestos'
import { useFacturarPresupuesto } from '@/features/presupuestos/application/useFacturarPresupuesto'
import type { Presupuesto } from '@/features/presupuestos/domain/types'

vi.mock('@/features/presupuestos/application/usePresupuestos')
vi.mock('@/features/presupuestos/application/useFacturarPresupuesto')

function renderPage() {
  return render(
    <MemoryRouter>
      <PresupuestosListPage />
    </MemoryRouter>,
  )
}

const PRESUPUESTO_APROBADO: Presupuesto = {
  id: 1,
  numero: 5,
  fecha: '2026-08-13T00:00:00Z',
  clienteId: 1,
  clienteRazonSocial: 'Distribuidora del Sur S.A.',
  estado: 'Aprobado',
  validezDias: 15,
  items: [],
  subtotal: 100,
  iva: 21,
  total: 121,
}

const PRESUPUESTO_FACTURADO: Presupuesto = { ...PRESUPUESTO_APROBADO, id: 2, numero: 6, estado: 'Facturado' }

describe('PresupuestosListPage', () => {
  beforeEach(() => {
    vi.mocked(useFacturarPresupuesto).mockReturnValue({
      facturandoId: null,
      errorFacturacion: null,
      cerrarError: vi.fn(),
      facturar: vi.fn(),
    })
  })

  it('muestra el estado de carga', () => {
    vi.mocked(usePresupuestos).mockReturnValue({ presupuestos: [], loading: true, error: null, recargar: vi.fn() })

    renderPage()

    expect(screen.getByText(/cargando presupuestos/i)).toBeInTheDocument()
  })

  it('muestra un estado de error humano (sin tecnicismos) con boton de reintentar', async () => {
    const recargar = vi.fn()
    vi.mocked(usePresupuestos).mockReturnValue({
      presupuestos: [],
      loading: false,
      error: 'No se pudo conectar con el servidor. Revisá tu conexión e intentá de nuevo.',
      recargar,
    })

    renderPage()

    expect(screen.getByText(/no pudimos cargar los presupuestos/i)).toBeInTheDocument()
    expect(screen.getByText(/revisá tu conexión/i)).toBeInTheDocument()
    expect(screen.queryByText(/failed to fetch/i)).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /reintentar/i }))
    expect(recargar).toHaveBeenCalledTimes(1)
  })

  it('muestra un estado vacio con link para crear el primero', () => {
    vi.mocked(usePresupuestos).mockReturnValue({ presupuestos: [], loading: false, error: null, recargar: vi.fn() })

    renderPage()

    expect(screen.getByText(/todavía no hay presupuestos/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /creá el primero/i })).toHaveAttribute('href', '/presupuestos/nuevo')
  })

  it('muestra el boton Facturar solo en presupuestos en estado Aprobado', () => {
    vi.mocked(usePresupuestos).mockReturnValue({
      presupuestos: [PRESUPUESTO_APROBADO, PRESUPUESTO_FACTURADO],
      loading: false,
      error: null,
      recargar: vi.fn(),
    })

    renderPage()

    expect(screen.getByText('#5')).toBeInTheDocument()
    expect(screen.getByText('#6')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /^facturar$/i })).toHaveLength(1)
  })

  it('llama a facturar con el presupuesto completo al hacer click en Facturar', async () => {
    const facturar = vi.fn()
    vi.mocked(useFacturarPresupuesto).mockReturnValue({
      facturandoId: null,
      errorFacturacion: null,
      cerrarError: vi.fn(),
      facturar,
    })
    vi.mocked(usePresupuestos).mockReturnValue({
      presupuestos: [PRESUPUESTO_APROBADO],
      loading: false,
      error: null,
      recargar: vi.fn(),
    })

    renderPage()
    await userEvent.click(screen.getByRole('button', { name: /^facturar$/i }))

    expect(facturar).toHaveBeenCalledWith(PRESUPUESTO_APROBADO)
  })

  it('muestra el modal de error cuando useFacturarPresupuesto expone un errorFacturacion', () => {
    vi.mocked(useFacturarPresupuesto).mockReturnValue({
      facturandoId: null,
      errorFacturacion: {
        presupuestoNumero: 12,
        mensaje: 'Stock insuficiente para el articulo ART-006 (Auriculares).',
      },
      cerrarError: vi.fn(),
      facturar: vi.fn(),
    })
    vi.mocked(usePresupuestos).mockReturnValue({
      presupuestos: [PRESUPUESTO_APROBADO],
      loading: false,
      error: null,
      recargar: vi.fn(),
    })

    renderPage()

    expect(screen.getByRole('dialog')).toHaveTextContent('No se puede facturar el presupuesto #12')
    expect(screen.getByRole('dialog')).toHaveTextContent('ART-006')
  })
})
