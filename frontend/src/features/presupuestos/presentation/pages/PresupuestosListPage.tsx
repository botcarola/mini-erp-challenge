import { Link } from 'react-router-dom'
import { usePresupuestos } from '@/features/presupuestos/application/usePresupuestos'
import { useFacturarPresupuesto } from '@/features/presupuestos/application/useFacturarPresupuesto'
import { EstadoBadge } from '@/features/presupuestos/presentation/components/EstadoBadge'
import { FacturarErrorModal } from '@/features/presupuestos/presentation/components/FacturarErrorModal'
import { ErrorState } from '@/shared/presentation/ErrorState'
import { LoadingState } from '@/shared/presentation/LoadingState'
import { formatFecha, formatMoney } from '@/shared/utils/format'

export function PresupuestosListPage() {
  const { presupuestos, loading, error, recargar } = usePresupuestos()
  const { facturandoId, errorFacturacion, cerrarError, facturar } = useFacturarPresupuesto(recargar)

  if (loading) {
    return <LoadingState mensaje="Cargando presupuestos…" />
  }

  if (error) {
    return <ErrorState titulo="No pudimos cargar los presupuestos" descripcion={error} onReintentar={recargar} />
  }

  if (presupuestos.length === 0) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
        Todavía no hay presupuestos.{' '}
        <Link to="/presupuestos/nuevo" className="font-medium text-brand-700 hover:underline">
          Creá el primero
        </Link>
        .
      </div>
    )
  }

  return (
    <>
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Número</th>
              <th className="px-4 py-3">Fecha</th>
              <th className="px-4 py-3">Cliente</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3 text-right">Total</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {presupuestos.map((presupuesto) => (
              <tr key={presupuesto.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-slate-800">#{presupuesto.numero}</td>
                <td className="px-4 py-3 text-slate-600">{formatFecha(presupuesto.fecha)}</td>
                <td className="px-4 py-3 text-slate-600">{presupuesto.clienteRazonSocial}</td>
                <td className="px-4 py-3">
                  <EstadoBadge estado={presupuesto.estado} />
                </td>
                <td className="px-4 py-3 text-right font-medium text-slate-800">{formatMoney(presupuesto.total)}</td>
                <td className="px-4 py-3 text-right">
                  {presupuesto.estado === 'Aprobado' && (
                    <button
                      type="button"
                      onClick={() => facturar(presupuesto)}
                      disabled={facturandoId === presupuesto.id}
                      className="rounded-md border border-brand-600 px-3 py-1 text-xs font-medium text-brand-700 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {facturandoId === presupuesto.id ? 'Facturando…' : 'Facturar'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {errorFacturacion && (
        <FacturarErrorModal
          presupuestoNumero={errorFacturacion.presupuestoNumero}
          mensaje={errorFacturacion.mensaje}
          onClose={cerrarError}
        />
      )}
    </>
  )
}
