import type { Totales } from '@/features/presupuestos/domain/types'
import { formatMoney } from '@/shared/utils/format'

export function TotalesResumen({ totales }: { totales: Totales }) {
  return (
    <dl className="flex gap-6 text-sm">
      <div>
        <dt className="text-slate-500">Subtotal</dt>
        <dd className="font-medium text-slate-800">{formatMoney(totales.subtotal)}</dd>
      </div>
      <div>
        <dt className="text-slate-500">IVA</dt>
        <dd className="font-medium text-slate-800">{formatMoney(totales.iva)}</dd>
      </div>
      <div>
        <dt className="text-slate-500">Total</dt>
        <dd className="text-base font-semibold text-brand-700">{formatMoney(totales.total)}</dd>
      </div>
    </dl>
  )
}
