import { httpClient } from '@/shared/infrastructure/httpClient'
import type { CrearPresupuestoInput, Presupuesto } from '@/features/presupuestos/domain/types'

export const presupuestosApi = {
  listar: () => httpClient.get<Presupuesto[]>('/api/presupuestos'),
  obtener: (id: number) => httpClient.get<Presupuesto>(`/api/presupuestos/${id}`),
  crear: (input: CrearPresupuestoInput) => httpClient.post<Presupuesto>('/api/presupuestos', input),
  eliminar: (id: number) => httpClient.delete<void>(`/api/presupuestos/${id}`),
}
