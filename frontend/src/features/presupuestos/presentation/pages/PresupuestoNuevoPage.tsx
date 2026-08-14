import { Link, useNavigate } from 'react-router-dom'
import { useClientes } from '@/shared/application/useClientes'
import { useCrearPresupuestoForm } from '@/features/presupuestos/application/useCrearPresupuestoForm'
import { BuscadorArticulos } from '@/features/presupuestos/presentation/components/BuscadorArticulos'
import { LineasPresupuesto } from '@/features/presupuestos/presentation/components/LineasPresupuesto'
import { TotalesResumen } from '@/features/presupuestos/presentation/components/TotalesResumen'
import { ErrorState } from '@/shared/presentation/ErrorState'
import { LoadingState } from '@/shared/presentation/LoadingState'

export function PresupuestoNuevoPage() {
  const navigate = useNavigate()
  const { clientes, loading: cargandoClientes, error: errorClientes, recargar: recargarClientes } = useClientes()
  const form = useCrearPresupuestoForm()

  async function handleGuardar() {
    try {
      await form.guardar()
      navigate('/presupuestos')
    } catch {
      // el error ya se muestra como notificación desde useCrearPresupuestoForm
    }
  }

  if (cargandoClientes) {
    return <LoadingState mensaje="Cargando…" />
  }

  if (errorClientes) {
    return (
      <ErrorState titulo="No pudimos cargar los clientes" descripcion={errorClientes} onReintentar={recargarClientes} />
    )
  }

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <section className="grid grid-cols-2 gap-4 rounded-lg border border-slate-200 bg-white p-4">
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium text-slate-700">
            Cliente <span className="text-red-600">*</span>
          </span>
          <select
            value={form.clienteId ?? ''}
            onChange={(e) => form.setClienteId(e.target.value ? Number(e.target.value) : null)}
            className="rounded-md border border-slate-300 px-3 py-2 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          >
            <option value="">Elegí un cliente</option>
            {clientes.map((cliente) => (
              <option key={cliente.id} value={cliente.id}>
                {cliente.razonSocial}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium text-slate-700">
            Validez (días) <span className="text-red-600">*</span>
          </span>
          <input
            type="number"
            min={1}
            value={form.validezDias}
            onChange={(e) => form.setValidezDias(Number(e.target.value))}
            className={`rounded-md border px-3 py-2 focus:outline-none focus:ring-1 focus:ring-brand-500 ${
              form.validezValida ? 'border-slate-300' : 'border-red-400'
            }`}
          />
          {!form.validezValida && <span className="text-xs text-red-600">Tiene que ser mayor a 0.</span>}
        </label>
      </section>

      <section className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
        <BuscadorArticulos onSeleccionar={form.agregarArticulo} />
        <LineasPresupuesto lineas={form.lineas} onActualizar={form.actualizarLinea} onQuitar={form.quitarLinea} />
      </section>

      <section className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-4">
        <TotalesResumen totales={form.totales} />
        <div className="flex flex-col items-end gap-1">
          <div className="flex gap-2">
            <Link
              to="/presupuestos"
              className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Cancelar
            </Link>
            <button
              type="button"
              onClick={handleGuardar}
              disabled={!form.puedeGuardar || form.guardando}
              className="rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {form.guardando ? 'Creando…' : 'Crear Presupuesto'}
            </button>
          </div>
          {!form.puedeGuardar && !form.guardando && (
            <span className="text-xs text-slate-400">
              Elegí un cliente y agregá al menos un artículo con cantidad válida.
            </span>
          )}
        </div>
      </section>
    </div>
  )
}
