import { httpClient } from '@/shared/infrastructure/httpClient'
import type { Factura } from '@/features/facturas/domain/types'

export const facturasApi = {
  listar: () => httpClient.get<Factura[]>('/api/facturas'),
  facturar: (presupuestoId: number) => httpClient.post<Factura>(`/api/facturas/facturar/${presupuestoId}`),
}
