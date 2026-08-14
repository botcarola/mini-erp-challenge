import { render, renderHook, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { ToastProvider, useToast } from '@/shared/presentation/ToastProvider'

describe('ToastProvider / useToast', () => {
  it('useToast lanza si se usa fuera de un ToastProvider', () => {
    expect(() => renderHook(() => useToast())).toThrow('useToast debe usarse dentro de un ToastProvider.')
  })

  it('mostrarToast agrega una notificación visible', async () => {
    function Disparador() {
      const { mostrarToast } = useToast()
      return (
        <button type="button" onClick={() => mostrarToast('Stock insuficiente para el articulo ART-006.')}>
          Disparar
        </button>
      )
    }

    render(
      <ToastProvider>
        <Disparador />
      </ToastProvider>,
    )

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Disparar' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Stock insuficiente para el articulo ART-006.')
  })

  it('se puede cerrar una notificación con el boton de cerrar', async () => {
    function Disparador() {
      const { mostrarToast } = useToast()
      return (
        <button type="button" onClick={() => mostrarToast('Algo salió mal.')}>
          Disparar
        </button>
      )
    }

    render(
      <ToastProvider>
        <Disparador />
      </ToastProvider>,
    )

    await userEvent.click(screen.getByRole('button', { name: 'Disparar' }))
    expect(screen.getByRole('alert')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Cerrar notificación' }))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
