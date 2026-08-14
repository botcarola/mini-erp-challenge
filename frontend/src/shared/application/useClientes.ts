import { useCallback, useEffect, useState } from 'react'
import { clientesApi } from '@/shared/infrastructure/clientesApi'
import { mensajeDeError } from '@/shared/utils/errors'
import type { Cliente } from '@/shared/domain/types'

interface UseClientesResult {
  clientes: Cliente[]
  loading: boolean
  error: string | null
  recargar: () => void
}

export function useClientes(): UseClientesResult {
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)

  const recargar = useCallback(() => setVersion((v) => v + 1), [])

  useEffect(() => {
    let cancelado = false
    setLoading(true)
    setError(null)

    clientesApi
      .listar()
      .then((data) => {
        if (!cancelado) setClientes(data)
      })
      .catch((err: unknown) => {
        console.error('Error al cargar los clientes:', err)
        if (!cancelado) setError(mensajeDeError(err, 'No pudimos cargar los clientes.'))
      })
      .finally(() => {
        if (!cancelado) setLoading(false)
      })

    return () => {
      cancelado = true
    }
  }, [version])

  return { clientes, loading, error, recargar }
}
