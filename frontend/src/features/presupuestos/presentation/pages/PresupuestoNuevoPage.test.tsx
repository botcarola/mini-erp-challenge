import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { PresupuestoNuevoPage } from '@/features/presupuestos/presentation/pages/PresupuestoNuevoPage'
import { useClientes } from '@/shared/application/useClientes'
import { useCrearPresupuestoForm } from '@/features/presupuestos/application/useCrearPresupuestoForm'

vi.mock('@/shared/application/useClientes')
vi.mock('@/features/presupuestos/application/useCrearPresupuestoForm')

function renderPage() {
  return render(
    <MemoryRouter>
      <PresupuestoNuevoPage />
    </MemoryRouter>,
  )
}

const FORM_MOCK = {
  clienteId: null,
  setClienteId: vi.fn(),
  validezDias: 15,
  setValidezDias: vi.fn(),
  validezValida: true,
  lineas: [],
  agregarArticulo: vi.fn(),
  actualizarLinea: vi.fn(),
  quitarLinea: vi.fn(),
  totales: { subtotal: 0, iva: 0, total: 0 },
  puedeGuardar: false,
  guardando: false,
  guardar: vi.fn(),
}

describe('PresupuestoNuevoPage', () => {
  it('muestra un spinner de carga (y no el formulario) mientras cargan los clientes', () => {
    vi.mocked(useClientes).mockReturnValue({
      clientes: [],
      loading: true,
      error: null,
      recargar: vi.fn(),
    })
    vi.mocked(useCrearPresupuestoForm).mockReturnValue(FORM_MOCK)

    renderPage()

    expect(screen.getByRole('status')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /crear presupuesto/i })).not.toBeInTheDocument()
  })

  it('bloquea toda la pantalla con un estado de error humano cuando fallan los clientes', async () => {
    const recargar = vi.fn()
    vi.mocked(useClientes).mockReturnValue({
      clientes: [],
      loading: false,
      error: 'No se pudo conectar con el servidor. Revisá tu conexión e intentá de nuevo.',
      recargar,
    })
    vi.mocked(useCrearPresupuestoForm).mockReturnValue(FORM_MOCK)

    renderPage()

    expect(screen.getByText(/no pudimos cargar los clientes/i)).toBeInTheDocument()
    expect(screen.queryByText(/failed to fetch/i)).not.toBeInTheDocument()
    // El formulario no deberia renderizarse mientras no haya clientes.
    expect(screen.queryByText(/crear presupuesto/i)).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /reintentar/i }))
    expect(recargar).toHaveBeenCalledTimes(1)
  })

  it('muestra el formulario normalmente cuando los clientes cargan bien', () => {
    vi.mocked(useClientes).mockReturnValue({
      clientes: [{ id: 1, razonSocial: 'Consumidor Final', cuit: '00-00000000-0', condicionIva: 'ConsumidorFinal' }],
      loading: false,
      error: null,
      recargar: vi.fn(),
    })
    vi.mocked(useCrearPresupuestoForm).mockReturnValue(FORM_MOCK)

    renderPage()

    expect(screen.getByRole('button', { name: /crear presupuesto/i })).toBeInTheDocument()
    expect(screen.queryByText(/no pudimos cargar los clientes/i)).not.toBeInTheDocument()
  })
})
