interface LoadingStateProps {
  mensaje?: string
}

/** Estado de carga centrado, mismo tratamiento visual que ErrorState (icono, texto, misma caja). */
export function LoadingState({ mensaje = 'Cargando…' }: LoadingStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-slate-200 bg-white px-6 py-16 text-center">
      <svg className="h-8 w-8 animate-spin text-brand-600" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={4} />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
        />
      </svg>
      <p role="status" className="text-sm text-slate-500">
        {mensaje}
      </p>
    </div>
  )
}
