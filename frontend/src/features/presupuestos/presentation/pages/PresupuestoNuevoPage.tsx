import { Link, useNavigate } from 'react-router-dom'
import { useClientes } from '@/shared/application/useClientes'
import { useCrearPresupuestoForm } from '@/features/presupuestos/application/useCrearPresupuestoForm'
import { BuscadorArticulos } from '@/features/presupuestos/presentation/components/BuscadorArticulos'
import { LineasPresupuesto } from '@/features/presupuestos/presentation/components/LineasPresupuesto'
import { TotalesResumen } from '@/features/presupuestos/presentation/components/TotalesResumen'

export function PresupuestoNuevoPage() {
  const navigate = useNavigate()
  const { clientes, loading: cargandoClientes } = useClientes()
  const form = useCrearPresupuestoForm()

  async function handleGuardar() {
    try {
      await form.guardar()
      navigate('/presupuestos')
    } catch {
      // el mensaje de error ya queda expuesto via form.error
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      {form.error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{form.error}</div>
      )}

      <section className="grid grid-cols-2 gap-4 rounded-lg border border-slate-200 bg-white p-4">
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium text-slate-700">Cliente</span>
          <select
            value={form.clienteId ?? ''}
            onChange={(e) => form.setClienteId(e.target.value ? Number(e.target.value) : null)}
            disabled={cargandoClientes}
            className="rounded-md border border-slate-300 px-3 py-2 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          >
            <option value="">{cargandoClientes ? 'Cargando…' : 'Elegí un cliente'}</option>
            {clientes.map((cliente) => (
              <option key={cliente.id} value={cliente.id}>
                {cliente.razonSocial}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium text-slate-700">Validez (días)</span>
          <input
            type="number"
            min={1}
            value={form.validezDias}
            onChange={(e) => form.setValidezDias(Number(e.target.value))}
            className="rounded-md border border-slate-300 px-3 py-2 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
        </label>
      </section>

      <section className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
        <BuscadorArticulos onSeleccionar={form.agregarArticulo} />
        <LineasPresupuesto lineas={form.lineas} onActualizar={form.actualizarLinea} onQuitar={form.quitarLinea} />
      </section>

      <section className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-4">
        <TotalesResumen totales={form.totales} />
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
            {form.guardando ? 'Guardando…' : 'Guardar presupuesto'}
          </button>
        </div>
      </section>
    </div>
  )
}
