import { useEffect, useState } from 'react'
import { clientesApi } from '@/shared/infrastructure/clientesApi'
import type { Cliente } from '@/shared/domain/types'

interface UseClientesResult {
  clientes: Cliente[]
  loading: boolean
  error: string | null
}

export function useClientes(): UseClientesResult {
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelado = false

    clientesApi
      .listar()
      .then((data) => {
        if (!cancelado) setClientes(data)
      })
      .catch((err: unknown) => {
        if (!cancelado) setError(err instanceof Error ? err.message : 'Error al cargar los clientes.')
      })
      .finally(() => {
        if (!cancelado) setLoading(false)
      })

    return () => {
      cancelado = true
    }
  }, [])

  return { clientes, loading, error }
}
