import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { X, Sparkles, Gift, Droplet, Truck, ChevronRight, MessageCircle } from 'lucide-react'
import { cn } from '@/utils/helpers/cn'
import { useCartStore, selectCartItemCount } from '@/store/cartStore'
import { useUiStore } from '@/store/uiStore'

/**
 * FloatingAdvisor — botón flotante de contacto directo por WhatsApp,
 * con identidad propia de Chipo. Abre un panel con accesos rápidos y
 * un mensaje editable, y manda todo a WhatsApp ya escrito.
 *
 * Personalizá: WHATSAPP (número).
 */
const WHATSAPP = '543813462606'

const OPTIONS: { icon: React.ComponentType<{ className?: string }>; label: string; hint: string; msg: string }[] = [
  { icon: Sparkles, label: 'Elegir un perfume', hint: 'Te recomiendo según lo que te gusta', msg: 'Hola Chipo! Quiero que me ayuden a elegir un perfume.' },
  { icon: Gift,     label: 'Es para regalar',   hint: 'Ideas según a quién y presupuesto',   msg: 'Hola Chipo! Busco un perfume para regalar.' },
  { icon: Droplet,  label: 'Probar con decants', hint: 'Probá antes de la compra grande',     msg: 'Hola Chipo! Quiero probar con decants antes de comprar.' },
  { icon: Truck,    label: 'Envío y entrega',   hint: 'Costos, zonas y tiempos',             msg: 'Hola Chipo! Quería consultar por envío y entrega.' },
]

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.372-.025-.521-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.002-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  )
}

export function FloatingAdvisor() {
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('')

  // Sube el botón cuando la barra "Ver pedido" está visible (mismo criterio que FloatingCartBar)
  const count = useCartStore(selectCartItemCount)
  const cartDrawerOpen = useUiStore(s => s.cartDrawerOpen)
  const { pathname } = useLocation()
  const cartBarVisible = count > 0 && !cartDrawerOpen && !pathname.startsWith('/checkout')
  const bottomCls = cartBarVisible ? 'bottom-24' : 'bottom-4'

  const waUrl = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent((message || 'Hola Chipo! Tengo una consulta.').trim())}`

  return (
    <>
      {/* ── Botón flotante ── */}
      {!open && (
        <div className={cn('fixed right-4 z-40 flex items-center gap-2.5 transition-all', bottomCls)}>
          <span className="hidden select-none rounded-full border border-black/10 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 shadow-md sm:block">
            ¿Te ayudo a elegir?
          </span>
          <button
            onClick={() => setOpen(true)}
            className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-black shadow-[0_10px_30px_-6px_rgba(37,211,102,0.6)] transition-transform hover:scale-105"
            aria-label="Chatear por WhatsApp"
          >
            <span className="absolute inset-0 animate-ping rounded-full bg-[#25D366] opacity-20" />
            <WhatsAppIcon className="relative h-7 w-7" />
          </button>
        </div>
      )}

      {/* ── Panel ── */}
      {open && (
        <div className={cn('fixed right-4 z-50 w-[min(92vw,350px)] overflow-hidden rounded-3xl bg-white shadow-[0_25px_70px_-15px_rgba(0,0,0,0.45)] ring-1 ring-black/5', bottomCls)}>
          {/* Header negro, marca Chipo */}
          <div className="relative bg-neutral-950 px-5 pb-5 pt-4 text-white">
            <button
              onClick={() => setOpen(false)}
              className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="Cerrar"
            >
              <X className="h-4 w-4" />
            </button>
            <img src="/chipo-logo.svg" alt="Chipo" className="h-7 w-auto" onError={(e) => { e.currentTarget.style.display = 'none' }} />
            <div className="mt-3 flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              <p className="text-sm text-neutral-300">Atención por WhatsApp · respondemos rápido</p>
            </div>
          </div>

          {/* Accesos rápidos en lista */}
          <div className="p-2">
            {OPTIONS.map((o) => {
              const active = message === o.msg
              return (
                <button
                  key={o.label}
                  onClick={() => setMessage(o.msg)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors',
                    active ? 'bg-neutral-100' : 'hover:bg-neutral-50',
                  )}
                >
                  <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-full', active ? 'bg-neutral-950 text-white' : 'bg-neutral-100 text-neutral-900')}>
                    <o.icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-neutral-900">{o.label}</span>
                    <span className="block truncate text-xs text-neutral-500">{o.hint}</span>
                  </span>
                  <ChevronRight className={cn('h-4 w-4 shrink-0', active ? 'text-neutral-900' : 'text-neutral-300')} />
                </button>
              )
            })}
          </div>

          {/* Mensaje + CTA */}
          <div className="space-y-3 border-t border-neutral-100 p-4">
            <div className="flex items-start gap-2 rounded-2xl bg-neutral-50 p-2.5 ring-1 ring-neutral-100">
              <MessageCircle className="mt-1.5 h-4 w-4 shrink-0 text-neutral-400" />
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={2}
                placeholder="Escribí tu consulta o elegí una opción…"
                className="w-full resize-none bg-transparent text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none"
              />
            </div>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-semibold text-black transition-transform hover:-translate-y-0.5"
            >
              <WhatsAppIcon className="h-5 w-5" />
              Abrir WhatsApp
            </a>
          </div>
        </div>
      )}
    </>
  )
}
