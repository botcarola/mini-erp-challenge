interface ErrorStateProps {
  titulo: string
  descripcion: string
  onReintentar?: () => void
}

/**
 * Estado de error centrado para reemplazar un fetch fallido en el area
 * principal (en vez de un banner rojo agresivo sobre una pantalla vacia).
 * El mensaje siempre es en lenguaje humano — el detalle tecnico, si hace
 * falta, va a la consola, no a la UI.
 */
export function ErrorState({ titulo, descripcion, onReintentar }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-slate-200 bg-white px-6 py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-500">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-6 w-6">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12.5" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      </div>
      <h2 className="text-base font-semibold text-slate-800">{titulo}</h2>
      <p className="max-w-sm text-sm text-slate-500">{descripcion}</p>
      {onReintentar && (
        <button
          type="button"
          onClick={onReintentar}
          className="mt-2 rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-700"
        >
          Reintentar
        </button>
      )}
    </div>
  )
}
