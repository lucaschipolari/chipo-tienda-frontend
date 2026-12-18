import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/utils/helpers/cn'

/**
 * NewArrivalsHero — banner de "Nuevos ingresos" al tope de la tienda. Muestra
 * de forma destacada los perfumes que acaban de entrar, sin que la gente los
 * tenga que buscar. Estilo editorial: imagen a sangre + scrim + texto encima.
 *
 * Los ingresos se curan a mano en ARRIVALS. Si hay más de uno, rota solo.
 */
type Arrival = {
  image: string
  brand: string
  name: string
  variant?: string
  blurb: string
  eta?: string   // fecha de ingreso (ej "22/12"); si está, el banner lo muestra como "Llega el …"
  to: string
}

// 👉 Nuevos ingresos (curados). Agregá o sacá items de esta lista.
const ARRIVALS: Arrival[] = [
  {
    image: '/ingresos/myslf.jpg',
    brand: 'Yves Saint Laurent',
    name: 'MYSLF',
    variant: 'Eau de Toilette Intense',
    blurb: 'Azahar, bergamota y un fondo amaderado intenso. La nueva firma masculina de YSL.',
    eta: '22/12',
    to: '/?p=53b83ad7-ddf6-48d8-8168-37eb6263cfa9',
  },
  {
    image: '/ingresos/capri.jpg',
    brand: 'Dolce & Gabbana',
    name: 'Light Blue',
    variant: 'Capri in Love',
    blurb: 'Limón de Capri, bergamota y un fondo almizclado. El Mediterráneo en un frasco, ideal para el verano.',
    eta: '22/12',
    to: '/?p=d1dd2004-571e-49f7-a209-0ad870e1f169',
  },
]

const ROTATE_MS = 6500

export function NewArrivalsHero() {
  const [idx, setIdx] = useState(0)
  const paused = useRef(false)
  const multi = ARRIVALS.length > 1

  useEffect(() => {
    if (!multi) return
    const t = setInterval(() => { if (!paused.current) setIdx(i => (i + 1) % ARRIVALS.length) }, ROTATE_MS)
    return () => clearInterval(t)
  }, [multi])

  const go = (delta: number) => setIdx(i => (i + delta + ARRIVALS.length) % ARRIVALS.length)

  if (ARRIVALS.length === 0) return null
  const a = ARRIVALS[idx]

  return (
    <section
      className="relative w-full"
      onMouseEnter={() => { paused.current = true }}
      onMouseLeave={() => { paused.current = false }}
    >
      <Link to={a.to} className="group relative block overflow-hidden">
        {/* Imagen de fondo a sangre (crossfade al rotar) */}
        {ARRIVALS.map((item, i) => (
          <img
            key={item.image}
            src={item.image}
            alt={`${item.brand} ${item.name}`}
            loading={i === 0 ? 'eager' : 'lazy'}
            className={cn(
              'absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ease-out',
              'motion-safe:group-hover:scale-[1.03] motion-safe:transition-transform',
              i === idx ? 'opacity-100' : 'opacity-0',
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

          <p className="text-xs uppercase tracking-[0.3em] text-neutral-300 sm:text-sm">{a.brand}</p>
          <h2 className="mt-1 font-display text-4xl font-medium leading-[0.95] text-white sm:text-6xl">
            {a.name}
          </h2>
          {a.variant && (
            <p className="mt-2 text-sm font-light tracking-wide text-neutral-300 sm:text-base">{a.variant}</p>
          )}

          <p className="mt-4 max-w-md text-sm leading-relaxed text-neutral-300">{a.blurb}</p>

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
            <button
              type="button"
              aria-label="Anterior"
              onClick={(e) => { e.preventDefault(); go(-1) }}
              className="absolute left-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/35 text-white ring-1 ring-white/20 backdrop-blur transition-colors hover:bg-black/60 sm:left-5"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="Siguiente"
              onClick={(e) => { e.preventDefault(); go(1) }}
              className="absolute right-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/35 text-white ring-1 ring-white/20 backdrop-blur transition-colors hover:bg-black/60 sm:right-5"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 gap-1.5 sm:left-auto sm:right-8 sm:translate-x-0">
              {ARRIVALS.map((item, i) => (
                <button
                  key={item.image}
                  type="button"
                  aria-label={`Ir al ingreso ${i + 1}`}
                  onClick={(e) => { e.preventDefault(); setIdx(i) }}
                  className={cn(
                    'h-1.5 rounded-full transition-all',
                    i === idx ? 'w-6 bg-white' : 'w-1.5 bg-white/40 hover:bg-white/70',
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
