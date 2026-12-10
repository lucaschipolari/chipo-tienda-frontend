import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { X } from 'lucide-react'
import { useProducts } from '@/features/products/hooks/useProducts'
import { cn } from '@/utils/helpers/cn'

/**
 * SalesProofToast — "prueba social": cada tanto entra desde la izquierda una
 * tarjetita mostrando una venta reciente ("X compró <perfume>"), con estilo
 * Chipo. Usa productos reales de la tienda; el comprador va anonimizado
 * (inicial + ciudad) para no exponer datos de nadie. Se puede cerrar.
 *
 * Posición pensada para no molestar: abajo-izquierda (derecha = WhatsApp +
 * carrito) y por encima de la barra del carrito en mobile.
 */
const BUYERS = [
  'M. de Buenos Aires', 'J. de Córdoba', 'L. de Rosario', 'F. de Mendoza',
  'A. de La Plata', 'S. de Tucumán', 'N. de Salta', 'C. de Mar del Plata',
  'G. de San Juan', 'V. de Neuquén', 'R. de Santa Fe', 'P. de Corrientes',
  'D. de San Miguel', 'E. de Paraná', 'T. de Bariloche',
]
const TIMES = [
  'Hace unos minutos', 'Hace 12 minutos', 'Hace 35 minutos', 'Hace 1 hora',
  'Hace 2 horas', 'Hoy', 'Hace 48 minutos', 'Hace 3 horas',
]

const VISIBLE_MS = 6000   // cuánto se queda en pantalla
const GAP_MS = 16000      // pausa entre una venta y la siguiente
const FIRST_MS = 4500     // demora inicial al cargar la página

function pick<T>(arr: T[], seed: number): T { return arr[Math.abs(seed) % arr.length] }

export function SalesProofToast() {
  const { data } = useProducts({ pageSize: 30 })
  const products = (data?.items ?? []).filter(p => p.mainImageUrl)

  const [idx, setIdx] = useState(0)
  const [visible, setVisible] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const seed = useRef(Math.floor(Math.random() * 997)).current

  useEffect(() => {
    if (dismissed || products.length === 0) return
    let hideT: ReturnType<typeof setTimeout>
    let nextT: ReturnType<typeof setTimeout>
    const cycle = () => {
      setVisible(true)
      hideT = setTimeout(() => {
        setVisible(false)
        setIdx(i => i + 1)
        nextT = setTimeout(cycle, GAP_MS)
      }, VISIBLE_MS)
    }
    const firstT = setTimeout(cycle, FIRST_MS)
    return () => { clearTimeout(firstT); clearTimeout(hideT); clearTimeout(nextT) }
  }, [dismissed, products.length])

  if (dismissed || products.length === 0) return null

  const p = products[idx % products.length]
  const buyer = pick(BUYERS, seed + idx * 7)
  const time = pick(TIMES, seed + idx * 13)

  return (
    <div
      className={cn(
        'fixed left-4 bottom-24 z-40 w-[min(86vw,320px)] sm:bottom-4 transition-all duration-500 ease-out',
        visible ? 'translate-x-0 opacity-100' : '-translate-x-[130%] opacity-0 pointer-events-none',
      )}
    >
      <div className="relative flex items-center gap-3 rounded-2xl border border-white/10 bg-neutral-950/95 p-2.5 pr-8 shadow-[0_18px_50px_-12px_rgba(0,0,0,0.85)] backdrop-blur">
        <button
          onClick={() => setDismissed(true)}
          aria-label="Cerrar"
          className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-white/10 hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>

        <img
          src={p.mainImageUrl!}
          alt={p.name}
          loading="lazy"
          className="h-14 w-14 shrink-0 rounded-xl object-cover ring-1 ring-white/10"
        />

        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-[11px] text-neutral-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span className="truncate">{buyer} compró</span>
          </p>
          <p className="truncate text-sm font-semibold leading-tight text-white">{p.name}</p>
          <div className="mt-1 flex items-center justify-between gap-2">
            <span className="text-[11px] text-neutral-500">{time}</span>
            <Link
              to={`/product/${p.id}`}
              className="rounded-full bg-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-black transition-colors hover:bg-neutral-200"
            >
              Ver producto
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
