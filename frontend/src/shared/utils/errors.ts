import { ApiError } from '@/shared/infrastructure/httpClient'

/**
 * Distingue un error de negocio (400 con {error} del backend, mensaje ya
 * pensado para el usuario) de un error de red/inesperado (fetch() rechaza
 * con un TypeError si no hay conexion, CORS, o el backend esta caido), para
 * no mostrar mensajes tecnicos crudos como "Failed to fetch".
 */
export function mensajeDeError(err: unknown, fallback: string): string {
  if (err instanceof ApiError) return err.message
  if (err instanceof Error) return 'No se pudo conectar con el servidor. Revisá tu conexión e intentá de nuevo.'
  return fallback
}
