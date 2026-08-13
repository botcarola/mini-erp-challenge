import { httpClient } from '@/shared/infrastructure/httpClient'
import type { Cliente } from '@/shared/domain/types'

export const clientesApi = {
  listar: () => httpClient.get<Cliente[]>('/api/clientes'),
}
