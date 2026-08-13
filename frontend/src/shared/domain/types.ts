export interface Cliente {
  id: number
  razonSocial: string
  cuit: string
  condicionIva: string
}

export interface Articulo {
  id: number
  codigo: string
  descripcion: string
  precioUnitario: number
  stockActual: number
  alicuotaIva: number
}
