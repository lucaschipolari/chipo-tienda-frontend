import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Search, Loader2, Package, ArrowLeft } from 'lucide-react'
import { useProducts } from '@/features/products/hooks/useProducts'
import { useDebounce } from '@/hooks/useDebounce'
import { FemeninaProductCard } from '@/components/store/FemeninaProductCard'
import { Reveal } from '@/components/store/Reveal'

/**
 * FemeninosPage — apartado en tema CLARO (blanco/negro), invertido respecto de
 * la tienda. Muestra los perfumes etiquetados "femenino" (publicados).
 */
export default function FemeninosPage() {
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('relevant')
  const debounced = useDebounce(search, 300)

  const { data, isLoading } = useProducts({
    page: 1, pageSize: 200, tag: 'femenino', status: 'Published',
    search: debounced.trim() || undefined,
  })

  const products = useMemo(() => {
    const arr = [...(data?.items ?? [])]
    if (sortBy === 'name') arr.sort((a, b) => a.name.localeCompare(b.name, 'es'))
    else if (sortBy === 'price_asc') arr.sort((a, b) => a.basePrice - b.basePrice)
    else if (sortBy === 'price_desc') arr.sort((a, b) => b.basePrice - a.basePrice)
    return arr
  }, [data, sortBy])

  return (
    <div className="min-h-screen bg-white text-neutral-900">
      {/* ── Hero claro ── */}
      <section className="relative overflow-hidden border-b border-black/10 bg-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(60% 60% at 80% -10%, rgba(0,0,0,0.05), transparent 60%)' }}
        />
        <div className="relative mx-auto max-w-7xl px-4 pt-10 pb-8 sm:px-6 sm:pt-14 sm:pb-10">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 transition-colors hover:text-neutral-900">
            <ArrowLeft className="h-3.5 w-3.5" /> Volver a la tienda
          </Link>
          <Reveal>
            <p className="mt-6 text-[11px] uppercase tracking-[0.35em] text-neutral-400">Perfumería · Femeninos</p>
          </Reveal>
          <Reveal delay={80}>
            <h1 className="mt-2 font-display text-4xl font-medium leading-[1.04] text-neutral-900 sm:text-6xl">
              Femeninos.
            </h1>
          </Reveal>
          <Reveal delay={150}>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-neutral-500 sm:text-base">
              Una selección de fragancias femeninas — árabes y de diseñador, 100% originales.
            </p>
          </Reveal>

          {/* Buscador + orden (claro) */}
          <Reveal delay={220}>
            <div className="mt-7 flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative w-full sm:max-w-sm">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Buscar fragancia…"
                  className="w-full rounded-full bg-black/[0.04] py-2.5 pl-11 pr-4 text-sm text-neutral-900 ring-1 ring-black/10 placeholder:text-neutral-400 transition-all focus:outline-none focus:ring-black/30"
                />
              </div>
              <div className="flex items-center gap-2 sm:ml-auto">
                <span className="text-[11px] text-neutral-400">Ordenar:</span>
                <select
                  value={sortBy}
                  onChange={e => setSortBy(e.target.value)}
                  className="rounded-full bg-black/[0.04] px-3 py-1.5 text-xs text-neutral-900 ring-1 ring-black/10 focus:outline-none focus:ring-black/30"
                >
                  <option value="relevant">Relevancia</option>
                  <option value="name">Nombre (A-Z)</option>
                  <option value="price_asc">Precio: menor a mayor</option>
                  <option value="price_desc">Precio: mayor a menor</option>
                </select>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── Grilla ── */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {isLoading ? (
          <div className="flex justify-center py-24"><Loader2 className="h-7 w-7 animate-spin text-neutral-400" /></div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <Package className="mb-4 h-12 w-12 text-neutral-300" />
            <p className="text-lg font-medium text-neutral-900">No hay fragancias femeninas todavía</p>
            <p className="mt-1 text-sm text-neutral-500">Volvé a mirar pronto.</p>
          </div>
        ) : (
          <>
            <p className="mb-5 text-xs text-neutral-400">{products.length} fragancias</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
              {products.map((p, i) => (
                <Reveal key={p.id} delay={(i % 4) * 60} className="h-full">
                  <FemeninaProductCard product={p} />
                </Reveal>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  )
}
