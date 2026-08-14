import { useState } from 'react'
import { useArticulosSearch } from '@/shared/application/useArticulosSearch'
import type { Articulo } from '@/shared/domain/types'
import { formatMoney } from '@/shared/utils/format'

interface BuscadorArticulosProps {
  onSeleccionar: (articulo: Articulo) => void
}

export function BuscadorArticulos({ onSeleccionar }: BuscadorArticulosProps) {
  const [query, setQuery] = useState('')
  const [abierto, setAbierto] = useState(false)
  const { resultados, loading, error, reintentar } = useArticulosSearch(query)

  function seleccionar(articulo: Articulo) {
    onSeleccionar(articulo)
    setQuery('')
    setAbierto(false)
  }

  return (
    <div className="relative">
      <input
        type="text"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setAbierto(true)
        }}
        onFocus={() => setAbierto(true)}
        onBlur={() => setTimeout(() => setAbierto(false), 150)}
        placeholder="Buscar artículo por código o descripción…"
        className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
      />

      {abierto && query.trim() !== '' && (
        <div className="absolute z-10 mt-1 max-h-64 w-full overflow-auto rounded-md border border-slate-200 bg-white shadow-lg">
          {loading && <div className="px-3 py-2 text-sm text-slate-400">Buscando…</div>}
          {!loading && error && (
            <div className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
              <span className="text-slate-500">{error}</span>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={reintentar}
                className="shrink-0 font-medium text-brand-700 hover:underline"
              >
                Reintentar
              </button>
            </div>
          )}
          {!loading && !error && resultados.length === 0 && (
            <div className="px-3 py-2 text-sm text-slate-400">Sin resultados.</div>
          )}
          {!loading &&
            !error &&
            resultados.map((articulo) => (
              <button
                key={articulo.id}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => seleccionar(articulo)}
                className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-slate-50"
              >
                <span>
                  <span className="font-medium text-slate-800">{articulo.codigo}</span>{' '}
                  <span className="text-slate-500">{articulo.descripcion}</span>
                </span>
                <span className="ml-3 shrink-0 text-slate-500">
                  {formatMoney(articulo.precioUnitario)} · stock {articulo.stockActual}
                </span>
              </button>
            ))}
        </div>
      )}
    </div>
  )
}
