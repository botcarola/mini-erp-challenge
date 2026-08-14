import type { LineaBorrador } from '@/features/presupuestos/application/useCrearPresupuestoForm'
import { formatMoney } from '@/shared/utils/format'

interface LineasPresupuestoProps {
  lineas: LineaBorrador[]
  onActualizar: (articuloId: number, cambios: Partial<Pick<LineaBorrador, 'cantidad' | 'descuentoPct'>>) => void
  onQuitar: (articuloId: number) => void
}

export function LineasPresupuesto({ lineas, onActualizar, onQuitar }: LineasPresupuestoProps) {
  if (lineas.length === 0) {
    return (
      <div className="rounded-md border border-dashed border-slate-300 p-6 text-center text-sm text-slate-400">
        Buscá un artículo arriba para agregarlo al presupuesto.
      </div>
    )
  }

  return (
    <table className="w-full text-sm">
      <thead className="border-b border-slate-200 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
        <tr>
          <th className="py-2">Artículo</th>
          <th className="py-2 text-right">Precio unit.</th>
          <th className="py-2 text-right">
            Cantidad <span className="text-red-600">*</span>
          </th>
          <th className="py-2 text-right">Desc. %</th>
          <th className="py-2 text-right">IVA</th>
          <th className="py-2 text-right">Subtotal línea</th>
          <th className="py-2" />
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        {lineas.map((linea) => {
          const subtotalLinea = linea.cantidad * linea.precioUnitario * (1 - linea.descuentoPct / 100)
          const cantidadInvalida = linea.cantidad <= 0
          const descuentoInvalido = linea.descuentoPct < 0 || linea.descuentoPct > 100

          return (
            <tr key={linea.articuloId} className="align-top">
              <td className="py-2">
                <div className="font-medium text-slate-800">{linea.codigo}</div>
                <div className="text-slate-500">{linea.descripcion}</div>
              </td>
              <td className="py-2 text-right text-slate-600">{formatMoney(linea.precioUnitario)}</td>
              <td className="py-2 text-right align-top">
                <div className="flex flex-col items-end gap-0.5">
                  <input
                    type="number"
                    min={1}
                    step={1}
                    value={linea.cantidad}
                    onChange={(e) => onActualizar(linea.articuloId, { cantidad: Number(e.target.value) })}
                    className={`w-20 rounded-md border px-2 py-1 text-right focus:outline-none focus:ring-1 focus:ring-brand-500 ${
                      cantidadInvalida ? 'border-red-400' : 'border-slate-300'
                    }`}
                  />
                  {cantidadInvalida && <span className="text-xs text-red-600">Mayor a 0</span>}
                </div>
              </td>
              <td className="py-2 text-right align-top">
                <div className="flex flex-col items-end gap-0.5">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step={0.5}
                    value={linea.descuentoPct}
                    onChange={(e) => onActualizar(linea.articuloId, { descuentoPct: Number(e.target.value) })}
                    className={`w-20 rounded-md border px-2 py-1 text-right focus:outline-none focus:ring-1 focus:ring-brand-500 ${
                      descuentoInvalido ? 'border-red-400' : 'border-slate-300'
                    }`}
                  />
                  {descuentoInvalido && <span className="text-xs text-red-600">Entre 0 y 100</span>}
                </div>
              </td>
              <td className="py-2 text-right text-slate-600">{linea.alicuotaIva}%</td>
              <td className="py-2 text-right font-medium text-slate-800">{formatMoney(subtotalLinea)}</td>
              <td className="py-2 text-right">
                <button
                  type="button"
                  onClick={() => onQuitar(linea.articuloId)}
                  className="text-slate-400 hover:text-red-600"
                  aria-label={`Quitar ${linea.codigo}`}
                >
                  ✕
                </button>
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
