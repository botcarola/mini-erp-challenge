import { Modal } from '@/shared/presentation/Modal'
import { interpretarErrorFacturacion } from '@/features/presupuestos/presentation/interpretarErrorFacturacion'

interface FacturarErrorModalProps {
  presupuestoNumero: number
  mensaje: string
  onClose: () => void
}

export function FacturarErrorModal({ presupuestoNumero, mensaje, onClose }: FacturarErrorModalProps) {
  const { motivo, articulo } = interpretarErrorFacturacion(mensaje)

  return (
    <Modal onClose={onClose}>
      <h2 className="text-base font-semibold text-slate-900">
        No se puede facturar el presupuesto #{presupuestoNumero}
      </h2>
      <p className="mt-2 text-sm text-slate-600">{motivo}</p>

      {articulo && (
        <div className="mt-4 rounded-md border border-slate-200 bg-slate-50 p-3 text-sm">
          <p className="mb-1 font-medium text-slate-700">Artículo</p>
          <p className="text-slate-600">
            <span className="font-medium text-slate-800">{articulo.codigo}</span> — {articulo.descripcion}
          </p>
        </div>
      )}

      <div className="mt-5 flex justify-end">
        <button
          type="button"
          onClick={onClose}
          className="rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-700"
        >
          Cerrar
        </button>
      </div>
    </Modal>
  )
}
