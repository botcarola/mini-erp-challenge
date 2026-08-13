import type { EstadoPresupuesto } from '@/features/presupuestos/domain/types'

const ESTILOS: Record<EstadoPresupuesto, string> = {
  Borrador: 'bg-slate-100 text-slate-600',
  Aprobado: 'bg-brand-50 text-brand-700',
  Rechazado: 'bg-red-50 text-red-700',
  Facturado: 'bg-emerald-50 text-emerald-700',
}

export function EstadoBadge({ estado }: { estado: EstadoPresupuesto }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${ESTILOS[estado]}`}>
      {estado}
    </span>
  )
}
