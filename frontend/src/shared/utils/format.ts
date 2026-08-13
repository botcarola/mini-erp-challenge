const currencyFormatter = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const dateFormatter = new Intl.DateTimeFormat('es-AR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

export function formatMoney(valor: number): string {
  return currencyFormatter.format(valor)
}

export function formatFecha(fechaIso: string): string {
  return dateFormatter.format(new Date(fechaIso))
}
