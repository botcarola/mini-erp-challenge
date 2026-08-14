import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'

export type ToastTipo = 'error' | 'success'

interface Toast {
  id: number
  mensaje: string
  tipo: ToastTipo
}

interface ToastContextValue {
  mostrarToast: (mensaje: string, tipo?: ToastTipo) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

const DURACION_MS = 6000

const ESTILOS: Record<ToastTipo, string> = {
  error: 'border-red-200 bg-red-50 text-red-700',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-700',
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const quitarToast = useCallback((id: number) => {
    setToasts((actuales) => actuales.filter((t) => t.id !== id))
  }, [])

  const mostrarToast = useCallback(
    (mensaje: string, tipo: ToastTipo = 'error') => {
      const id = Date.now() + Math.random()
      setToasts((actuales) => [...actuales, { id, mensaje, tipo }])
      window.setTimeout(() => quitarToast(id), DURACION_MS)
    },
    [quitarToast],
  )

  return (
    <ToastContext.Provider value={{ mostrarToast }}>
      {children}

      <div className="pointer-events-none fixed right-4 top-4 z-50 flex w-80 flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="alert"
            className={`pointer-events-auto flex items-start justify-between gap-3 rounded-md border px-4 py-3 text-sm shadow-lg ${ESTILOS[toast.tipo]}`}
          >
            <span>{toast.mensaje}</span>
            <button
              type="button"
              onClick={() => quitarToast(toast.id)}
              className="shrink-0 text-current opacity-60 hover:opacity-100"
              aria-label="Cerrar notificación"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast debe usarse dentro de un ToastProvider.')
  return ctx
}
