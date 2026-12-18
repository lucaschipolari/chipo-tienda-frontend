import { useState, useMemo, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Search, Loader2, Package, ShieldCheck, Users, Truck, ImageIcon, SlidersHorizontal, ChevronDown, Flower2, ArrowLeft } from 'lucide-react'
import { useProducts } from '@/features/products/hooks/useProducts'
import { useCategories, flattenCategories } from '@/features/categories/hooks/useCategories'
import { useDebounce } from '@/hooks/useDebounce'
import { cn } from '@/utils/helpers/cn'
import { ProductCard } from '@/components/store/ProductCard'
import { Reveal } from '@/components/store/Reveal'
import { ComboSection } from '@/components/store/ComboSection'
import { NewArrivalsHero } from '@/components/store/NewArrivalsHero'
import { track, analyticsService } from '@/features/analytics/analyticsService'
import { useQuery } from '@tanstack/react-query'

// Estaciones y ocasiones (coinciden con los valores del admin)
const SEASONS = [
  { value: 'Primavera', icon: '🌸' },
  { value: 'Verano',    icon: '☀️' },
  { value: 'Otoño',     icon: '🍂' },
  { value: 'Invierno',  icon: '❄️' },
]
const OCCASIONS = ['Día', 'Noche', 'Formal', 'Casual']

// ─── Sección de confianza / originalidad ───────────────────────────────────────

function TrustSection() {
  return (
    <section className="border-t border-white/5 bg-black">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          {/* Foto (reemplazable) */}
          <Reveal>
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-[#141414] ring-1 ring-white/10">
              {/* Placeholder de fondo — visible hasta que subas la foto real */}
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-neutral-600">
                <ImageIcon className="h-10 w-10" />
                <span className="px-6 text-center text-xs leading-relaxed">
                  Acá va la foto de ustedes trabajando<br />
                  <span className="text-neutral-700">(subila como public/nosotros.jpg)</span>
                </span>
              </div>
              {/* Foto real: si existe /nosotros.jpg la muestra encima del placeholder */}
              <img
                src="/nosotros.jpg"
                alt="El equipo de Chipo"
                className="absolute inset-0 h-full w-full object-cover"
                onError={(e) => { e.currentTarget.style.display = 'none' }}
              />
            </div>
          </Reveal>

          {/* Texto */}
          <div>
            <Reveal>
              <p className="mb-3 text-[11px] uppercase tracking-[0.35em] text-neutral-500">Nuestra promesa</p>
              <h2 className="font-display text-3xl font-medium leading-tight text-white sm:text-4xl">
                Perfumes 100% originales
              </h2>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-neutral-400">
                Somos dos hermanos apasionados por las fragancias. Elegimos cada perfume a mano
                y te garantizamos que todo lo que vendemos es original, sin excepciones.
                Comprás con la tranquilidad de que atrás hay personas reales que responden.
              </p>
            </Reveal>

            {/* Garantías */}
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                { icon: ShieldCheck, title: '100% Originales', desc: 'Cada fragancia, garantizada.' },
                { icon: Users, title: 'Atención personal', desc: 'Te asesoramos por WhatsApp.' },
                { icon: Truck, title: 'Envíos a todo el país', desc: 'Coordinamos con vos.' },
              ].map((b, i) => (
                <Reveal key={b.title} delay={i * 90}>
                  <div className="flex flex-col gap-2 rounded-2xl bg-white/[0.03] p-4 ring-1 ring-white/5">
                    <b.icon className="h-5 w-5 text-white" />
                    <p className="text-sm font-medium text-white">{b.title}</p>
                    <p className="text-xs leading-relaxed text-neutral-500">{b.desc}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/**
 * HomePage — híbrida estilo Pency: franja de marca corta + buscador central +
 * chips de categorías reales + catálogo comprable, todo en la misma pantalla.
 */

export default function HomePage({ tag }: { tag?: string } = {}) {
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [season, setSeason] = useState('')
  const [occasion, setOccasion] = useState('')
  const [inStock, setInStock] = useState(false)
  const [sortBy, setSortBy] = useState('relevant')
  const [visible, setVisible] = useState(24)   // cuántos productos se muestran (botón "Ver más")
  const debounced = useDebounce(search, 300)

  const { data: categories } = useCategories()
  // "Empaque" es una categoría interna (accesorios) — no se muestra en la tienda.
  const chips = categories
    ? flattenCategories(categories).filter(c => c.name.trim().toLowerCase() !== 'empaque')
    : []

  const { data, isLoading } = useProducts({
    page: 1,
    pageSize: 500,   // traemos todo el catálogo publicado y paginamos en cliente con "Ver más"
    categoryId: categoryId || undefined,
    search: debounced.trim() || undefined,
    season: season || undefined,
    occasion: occasion || undefined,
    tag: tag || undefined,
    // En la vista Masculinos (sin tag) excluimos los femeninos; en Femeninos ya filtra por tag.
    excludeTag: tag ? undefined : 'femenino',
    status: 'Published',
  })

  // Reiniciar la cantidad visible cuando cambian los filtros/orden
  useEffect(() => { setVisible(24) }, [debounced, categoryId, season, occasion, inStock, sortBy])

  // Registrar búsquedas (una vez por término, cuando llegan resultados)
  const lastTracked = useRef<string>('')
  useEffect(() => {
    const term = debounced.trim()
    if (!term || isLoading || !data) return
    if (lastTracked.current === term.toLowerCase()) return
    lastTracked.current = term.toLowerCase()
    track('search', { searchTerm: term, resultCount: data.totalCount ?? data.items.length ?? 0 })
  }, [debounced, data, isLoading])

  // Ranking de más vistos (para ordenar "Destacados")
  const { data: popular } = useQuery({
    queryKey: ['popular-products'],
    queryFn: () => analyticsService.getPopular(30),
    staleTime: 5 * 60 * 1000,
  })
  const popMap = useMemo(() => new Map((popular ?? []).map(p => [p.productId, p.views])), [popular])

  const products = useMemo(() => {
    let arr = [...(data?.items ?? [])]
    if (inStock) arr = arr.filter(p => p.totalStock > 0)
    if (sortBy === 'name')       arr.sort((a, b) => a.name.localeCompare(b.name, 'es'))
    else if (sortBy === 'price_asc')  arr.sort((a, b) => a.basePrice - b.basePrice)
    else if (sortBy === 'price_desc') arr.sort((a, b) => b.basePrice - a.basePrice)
    else /* relevant */ arr.sort((a, b) => (popMap.get(b.id) ?? 0) - (popMap.get(a.id) ?? 0))
    return arr
  }, [data, sortBy, popMap, inStock])

  // Filtros (categorías/estación/ocasión/orden) cerrados por defecto para no
  // tapar el catálogo; se abren con el botón "Filtros".
  const [filtersOpen, setFiltersOpen] = useState(false)
  const activeFilters = (categoryId ? 1 : 0) + (season ? 1 : 0) + (occasion ? 1 : 0) + (inStock ? 1 : 0) + (sortBy !== 'relevant' ? 1 : 0)

  return (
    <div className="min-h-screen">
      {/* ── Franja de marca (logo) + acceso a Femeninos ── */}
      <section className="border-b border-white/5 bg-black">
        <div className="mx-auto max-w-3xl px-4 py-5 text-center sm:px-6 sm:py-6">
          <Reveal>
            <img src="/chipo-logo.svg" alt="Chipo · Fragancias" className="mx-auto h-10 w-auto sm:h-12" />
          </Reveal>
          <Reveal delay={80}>
            {tag ? (
              <Link
                to="/"
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-sm font-semibold text-black transition-transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <ArrowLeft className="h-4 w-4" />
                Masculinos
              </Link>
            ) : (
              <Link
                to="/femeninos"
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-sm font-semibold text-black transition-transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <Flower2 className="h-4 w-4" />
                Femeninos
              </Link>
            )}
          </Reveal>
        </div>
      </section>

      {/* ── Nuevos ingresos (banner destacado) ── */}
      {!tag && <NewArrivalsHero />}

      {/* ── Buscador + categorías — barra fija bajo el header ── */}
      <div className="sticky top-16 z-20 border-b border-white/5 bg-black/95 backdrop-blur">
        <div className="mx-auto max-w-5xl px-4 py-2.5 sm:px-6">
          {/* Buscador + botón Filtros (aparece al scrollear) */}
          <div className="mx-auto flex max-w-md items-center gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Buscar tu perfume…"
                className="w-full rounded-full bg-white/[0.06] py-2.5 pl-11 pr-4 text-sm text-white ring-1 ring-white/15 placeholder:text-neutral-500 transition-all focus:outline-none focus:ring-white/35"
              />
            </div>
            <button
              onClick={() => setFiltersOpen(v => !v)}
              aria-expanded={filtersOpen}
              className={cn(
                'flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2.5 text-xs font-medium ring-1 transition-all',
                filtersOpen || activeFilters > 0 ? 'bg-white text-black ring-white' : 'text-neutral-300 ring-white/15 hover:text-white hover:ring-white/40',
              )}
            >
              <SlidersHorizontal className="h-4 w-4" />
              {activeFilters > 0 && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-black px-1 text-[10px] font-bold text-white">{activeFilters}</span>
              )}
              <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', filtersOpen && 'rotate-180')} />
            </button>
          </div>

          {/* Filtros colapsables (categorías, estación, ocasión, orden) */}
          <div className={cn('grid transition-all duration-300 ease-out', filtersOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0')}>
            <div className="min-h-0 overflow-hidden">

          {/* Categorías — scroll horizontal en mobile, centradas en desktop */}
          <div className="mt-3 flex gap-2 overflow-x-auto py-1 sm:flex-wrap sm:justify-center sm:overflow-visible">
            <button
              onClick={() => setCategoryId('')}
              className={cn(
                'shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-medium uppercase tracking-wide ring-1 transition-all duration-300',
                !categoryId ? 'bg-white text-black ring-white' : 'text-neutral-300 ring-white/15 hover:text-white hover:ring-white/40',
              )}
            >
              Todo
            </button>
            {chips.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setCategoryId(cat.id === categoryId ? '' : cat.id)}
                className={cn(
                  'shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-medium uppercase tracking-wide ring-1 transition-all duration-300',
                  cat.id === categoryId ? 'bg-white text-black ring-white' : 'text-neutral-300 ring-white/15 hover:text-white hover:ring-white/40',
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Estación y Ocasión */}
          <div className="mt-2 flex flex-col gap-1.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center sm:gap-x-4">
            <div className="flex items-center gap-1.5 overflow-x-auto py-1 sm:overflow-visible">
              <span className="shrink-0 text-[10px] uppercase tracking-[0.2em] text-neutral-600">Estación</span>
              {SEASONS.map(sObj => (
                <button
                  key={sObj.value}
                  onClick={() => setSeason(season === sObj.value ? '' : sObj.value)}
                  className={cn(
                    'shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-medium ring-1 transition-all',
                    season === sObj.value ? 'bg-gold-500 text-black ring-gold-500' : 'text-neutral-400 ring-white/15 hover:text-white hover:ring-white/40',
                  )}
                >
                  {sObj.icon} {sObj.value}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto py-1 sm:overflow-visible">
              <span className="shrink-0 text-[10px] uppercase tracking-[0.2em] text-neutral-600">Ocasión</span>
              {OCCASIONS.map(o => (
                <button
                  key={o}
                  onClick={() => setOccasion(occasion === o ? '' : o)}
                  className={cn(
                    'shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-medium ring-1 transition-all',
                    occasion === o ? 'bg-gold-500 text-black ring-gold-500' : 'text-neutral-400 ring-white/15 hover:text-white hover:ring-white/40',
                  )}
                >
                  {o}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5 py-1">
              <span className="shrink-0 text-[10px] uppercase tracking-[0.2em] text-neutral-600">Stock</span>
              <button
                onClick={() => setInStock(v => !v)}
                aria-pressed={inStock}
                className={cn(
                  'shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-medium ring-1 transition-all',
                  inStock ? 'bg-emerald-500 text-black ring-emerald-500' : 'text-neutral-400 ring-white/15 hover:text-white hover:ring-white/40',
                )}
              >
                ✓ En stock
              </button>
            </div>
          </div>

          {/* Ordenar */}
          <div className="mt-2 flex items-center justify-end gap-2">
            <span className="text-[11px] text-neutral-500">Ordenar:</span>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              className="rounded-full bg-white/[0.06] px-3 py-1.5 text-xs text-white ring-1 ring-white/15 focus:outline-none focus:ring-white/35 [&>option]:bg-neutral-900"
            >
              <option value="relevant">Más vistos</option>
              <option value="name">Nombre (A-Z)</option>
              <option value="price_asc">Precio: menor a mayor</option>
              <option value="price_desc">Precio: mayor a menor</option>
            </select>
          </div>

            </div>
          </div>
        </div>
      </div>

      {/* ── Combos ── */}
      {!tag && !search && !categoryId && !season && !occasion && !inStock && <ComboSection />}

      {/* ── Catálogo comprable ── */}
      <section className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {/* Marca de agua del logo — sutil, de fondo */}
        <img
          src="/chipo-logo.svg"
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-24 w-[min(85%,760px)] -translate-x-1/2 opacity-[0.035]"
        />
        <div className="relative">
        {isLoading ? (
          <div className="flex justify-center py-24">
            <Loader2 className="h-7 w-7 animate-spin text-neutral-600" />
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <Package className="mb-4 h-12 w-12 text-neutral-700" />
            <p className="text-lg font-medium text-white">No encontramos esa fragancia</p>
            <p className="mt-1 text-sm text-neutral-500">Probá con otra búsqueda o mirá toda la colección.</p>
            {(search || categoryId || season || occasion || inStock) && (
              <button
                onClick={() => { setSearch(''); setCategoryId(''); setSeason(''); setOccasion(''); setInStock(false) }}
                className="mt-6 rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-neutral-200"
              >
                Ver todo
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
              {products.slice(0, visible).map((p, i) => (
                <Reveal key={p.id} delay={(i % 4) * 60} className="h-full">
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>

            {/* Ver más / contador */}
            {products.length > visible ? (
              <div className="mt-10 flex flex-col items-center gap-3">
                <p className="text-xs text-neutral-500">
                  Mostrando {Math.min(visible, products.length)} de {products.length} perfumes
                </p>
                <button
                  onClick={() => setVisible(v => v + 24)}
                  className="rounded-full bg-white px-8 py-3 text-sm font-semibold text-black transition-colors hover:bg-neutral-200"
                >
                  Ver más perfumes
                </button>
              </div>
            ) : products.length > 24 ? (
              <p className="mt-10 text-center text-xs text-neutral-500">
                Estás viendo los {products.length} perfumes {categoryId ? 'de esta categoría' : 'del catálogo'}.
              </p>
            ) : null}
          </>
        )}
        </div>
      </section>

      {/* ── Confianza / originalidad ── */}
      <TrustSection />
    </div>
  )
}
