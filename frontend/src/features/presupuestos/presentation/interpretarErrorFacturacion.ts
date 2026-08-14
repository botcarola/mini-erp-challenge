export interface ArticuloEnMensaje {
  codigo: string
  descripcion: string
}

export interface DetalleErrorFacturacion {
  motivo: string
  articulo: ArticuloEnMensaje | null
}

// El backend no manda datos estructurados para este error, solo el mensaje ya
// armado (ej: "Stock insuficiente para el articulo ART-006 (Auriculares)."),
// pero el formato es estable. Lo interpretamos para poder resaltar el
// articulo en el modal sin inventar datos que el backend no envia (como el
// stock disponible o la cantidad solicitada).
const PATRON_STOCK_INSUFICIENTE = /articulo (\S+) \((.+)\)\.$/i

export function interpretarErrorFacturacion(mensajeBackend: string): DetalleErrorFacturacion {
  const match = PATRON_STOCK_INSUFICIENTE.exec(mensajeBackend)

  if (match) {
    return {
      motivo: 'El presupuesto no pudo ser facturado porque no hay stock suficiente para completar la operación.',
      articulo: { codigo: match[1], descripcion: match[2] },
    }
  }

  return { motivo: mensajeBackend, articulo: null }
}
