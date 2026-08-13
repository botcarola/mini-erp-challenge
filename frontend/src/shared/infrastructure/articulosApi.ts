import { httpClient } from '@/shared/infrastructure/httpClient'
import type { Articulo } from '@/shared/domain/types'

export const articulosApi = {
  buscar: (busqueda: string) => {
    const query = busqueda.trim() ? `?busqueda=${encodeURIComponent(busqueda.trim())}` : ''
    return httpClient.get<Articulo[]>(`/api/articulos${query}`)
  },
}
