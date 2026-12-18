import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { newArrivalsService } from '@/features/newArrivals/newArrivalsService'
import { cn } from '@/utils/helpers/cn'

/**
 * NewArrivalsHero — carrusel de "Nuevos ingresos" al tope de la tienda. Los
 * ingresos se cargan desde el panel (/admin/new-arrivals) y se leen de la API,
 * así el dueño sube foto, frase y fecha de llegada sin tocar código.
 * Estilo editorial: imagen a sangre + scrim + texto encima, con difuminado
 * arriba y abajo para fundirse con la página.
 */
const ROTATE_MS = 6500

export function NewArrivalsHero() {
  const { data } = useQuery({
    queryKey: ['new-arrivals', 'active'],
    queryFn: () => newArrivalsService.getActive(),
    staleTime: 5 * 60_000,
  })
  const arrivals = data ?? []
  const multi = arrivals.length > 1

  const [idx, setIdx] = useState(0)
  const paused = useRef(false)

  useEffect(() => {
    if (!multi) return
    const t = setInterval(() => { if (!paused.current) setIdx(i => (i + 1) % arrivals.length) }, ROTATE_MS)
    return () => clearInterval(t)
  }, [multi, arrivals.length])

  // Si cambia la cantidad de ingresos, mantener el índice en rango
  useEffect(() => { setIdx(i => (arrivals.length ? i % arrivals.length : 0)) }, [arrivals.length])

  const go = (delta: number) => setIdx(i => (i + delta + arrivals.length) % arrivals.length)

  if (arrivals.length === 0) return null
  const a = arrivals[idx % arrivals.length]
  const to = a.productId ? `/?p=${a.productId}` : '/'

  return (
    <section
      className="relative w-full"
      onMouseEnter={() => { paused.current = true }}
      onMouseLeave={() => { paused.current = false }}
    >
      <Link to={to} className="group relative block overflow-hidden">
        {/* Imagen de fondo a sangre (crossfade al rotar) */}
        {arrivals.map((item, i) => (
          <img
            key={item.id}
            src={item.imageUrl}
            alt={`${item.brand ?? ''} ${item.name}`.trim()}
            loading={i === 0 ? 'eager' : 'lazy'}
            className={cn(
              'absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ease-out',
              'motion-safe:group-hover:scale-[1.03] motion-safe:transition-transform',
              i === (idx % arrivals.length) ? 'opacity-100' : 'opacity-0',
            )}
          />
        ))}

        {/* Scrim para la legibilidad del texto (abajo en mobile, izquierda en desktop) */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-transparent sm:bg-gradient-to-r sm:from-black sm:via-black/55 sm:to-transparent" />
        {/* Difuminado que funde el banner con el negro de la página, arriba y abajo */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black to-transparent sm:h-28" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black to-transparent sm:h-28" />

        {/* Contenido (alineado al ancho del resto de la tienda) */}
        <div className="relative mx-auto flex min-h-[380px] max-w-7xl flex-col justify-end px-6 py-14 sm:min-h-[480px] sm:max-w-7xl sm:justify-center sm:px-10 sm:py-20 lg:px-14">
          <div className="max-w-xl">
          <span className="mb-4 inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.28em] text-white ring-1 ring-white/20 backdrop-blur">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
            </span>
            {a.eta ? 'Próximo ingreso' : 'Nuevo ingreso'}
          </span>

          {a.brand && <p className="text-xs uppercase tracking-[0.3em] text-neutral-300 sm:text-sm">{a.brand}</p>}
          <h2 className="mt-1 font-display text-4xl font-medium leading-[0.95] text-white sm:text-6xl">
            {a.name}
          </h2>
          {a.variant && (
            <p className="mt-2 text-sm font-light tracking-wide text-neutral-300 sm:text-base">{a.variant}</p>
          )}

          {a.blurb && <p className="mt-4 max-w-md text-sm leading-relaxed text-neutral-300">{a.blurb}</p>}

          {a.eta && (
            <p className="mt-4 inline-flex w-fit items-center gap-2 rounded-full bg-emerald-500/15 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/30">
              Llega el {a.eta}
            </p>
          )}

          <span className="mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition-transform duration-300 group-hover:translate-x-0.5">
            Ver producto
            <ArrowRight className="h-4 w-4" />
          </span>
          </div>
        </div>

        {/* Controles del carrusel (solo con más de un ingreso) */}
        {multi && (
          <>
            {/* Zona táctil amplia (h-24 w-14) para tolerar toques imprecisos en
                mobile; el chevron queda chico y pegado al borde para no tapar el
                texto. En desktop vuelve al botón circular compacto. */}
            <button
              type="button"
              aria-label="Anterior"
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); go(-1) }}
              className="absolute left-0 top-1/2 z-10 flex h-24 w-14 -translate-y-1/2 items-center justify-start pl-1 text-white/90 drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)] transition-colors hover:text-white sm:left-5 sm:h-10 sm:w-10 sm:justify-center sm:pl-0 sm:rounded-full sm:bg-black/35 sm:text-white sm:ring-1 sm:ring-white/20 sm:backdrop-blur sm:drop-shadow-none sm:hover:bg-black/60"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="Siguiente"
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); go(1) }}
              className="absolute right-0 top-1/2 z-10 flex h-24 w-14 -translate-y-1/2 items-center justify-end pr-1 text-white/90 drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)] transition-colors hover:text-white sm:right-5 sm:h-10 sm:w-10 sm:justify-center sm:pr-0 sm:rounded-full sm:bg-black/35 sm:text-white sm:ring-1 sm:ring-white/20 sm:backdrop-blur sm:drop-shadow-none sm:hover:bg-black/60"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 gap-1.5 sm:left-auto sm:right-8 sm:translate-x-0">
              {arrivals.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Ir al ingreso ${i + 1}`}
                  onClick={(e) => { e.preventDefault(); setIdx(i) }}
                  className={cn(
                    'h-1.5 rounded-full transition-all',
                    i === (idx % arrivals.length) ? 'w-6 bg-white' : 'w-1.5 bg-white/40 hover:bg-white/70',
                  )}
                />
              ))}
            </div>
          </>
        )}
      </Link>
    </section>
  )
}
