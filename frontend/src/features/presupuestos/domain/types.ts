export type EstadoPresupuesto = 'Borrador' | 'Aprobado' | 'Rechazado' | 'Facturado'

export interface PresupuestoItem {
  articuloId: number
  articuloCodigo: string
  articuloDescripcion: string
  cantidad: number
  precioUnitario: number
  descuentoPct: number
  alicuotaIva: number
  subtotalLinea: number
}

export interface Presupuesto {
  id: number
  numero: number
  fecha: string
  clienteId: number
  clienteRazonSocial: string
  estado: EstadoPresupuesto
  validezDias: number
  items: PresupuestoItem[]
  subtotal: number
  iva: number
  total: number
}

export interface Totales {
  subtotal: number
  iva: number
  total: number
}

export interface CrearPresupuestoItemInput {
  articuloId: number
  cantidad: number
  descuentoPct: number
}

export interface CrearPresupuestoInput {
  clienteId: number
  validezDias: number
  items: CrearPresupuestoItemInput[]
}
