import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { X } from 'lucide-react'
import { useRecentSales } from '@/features/social/useRecentSales'
import { cn } from '@/utils/helpers/cn'

/**
 * SalesProofToast — "prueba social": cada tanto entra desde la izquierda una
 * tarjetita con una VENTA REAL del historial ("Alguien compró <perfume>"),
 * con estilo Chipo. Los datos vienen de /sales/recent-public (anonimizados:
 * no hay nombre de cliente ni monto, solo qué se vendió y cuándo).
 *
 * Posición pensada para no molestar: abajo-izquierda (derecha = WhatsApp +
 * carrito) y por encima de la barra del carrito en mobile.
 */
const VISIBLE_MS = 6000   // cuánto se queda en pantalla
const GAP_MS = 16000      // pausa entre una venta y la siguiente
const FIRST_MS = 4500     // demora inicial al cargar la página

function timeAgo(iso: string): string {
  const then = new Date(iso.endsWith('Z') || iso.includes('+') ? iso : iso + 'Z').getTime()
  const mins = Math.max(0, Math.floor((Date.now() - then) / 60000))
  if (mins < 2) return 'Recién'
  if (mins < 60) return `Hace ${mins} minutos`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return hrs === 1 ? 'Hace 1 hora' : `Hace ${hrs} horas`
  const days = Math.floor(hrs / 24)
  if (days === 1) return 'Ayer'
  if (days < 30) return `Hace ${days} días`
  const months = Math.floor(days / 30)
  return months === 1 ? 'Hace 1 mes' : `Hace ${months} meses`
}

export function SalesProofToast() {
  const { data } = useRecentSales(20)
  const sales = data ?? []

  const [idx, setIdx] = useState(0)
  const [visible, setVisible] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    if (dismissed || sales.length === 0) return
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
  }, [dismissed, sales.length])

  if (dismissed || sales.length === 0) return null

  const s = sales[idx % sales.length]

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
          src={s.imageUrl}
          alt={s.productName}
          loading="lazy"
          className="h-14 w-14 shrink-0 rounded-xl object-cover ring-1 ring-white/10"
        />

        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-[11px] text-neutral-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span className="truncate">{s.buyer} compró</span>
          </p>
          <p className="truncate text-sm font-semibold leading-tight text-white">{s.productName}</p>
          <div className="mt-1 flex items-center justify-between gap-2">
            <span className="text-[11px] text-neutral-500">{timeAgo(s.soldAt)}</span>
            <Link
              to={`/product/${s.productId}`}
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
