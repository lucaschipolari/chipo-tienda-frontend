import { useState } from 'react'
import { X, Sparkles, Gift, Droplet, Truck } from 'lucide-react'
import { cn } from '@/utils/helpers/cn'

/**
 * FloatingAdvisor — burbuja flotante tipo "asesor en línea" que abre WhatsApp
 * con el mensaje ya escrito. Para que la gente escriba directo al equipo.
 *
 * Personalizá: WHATSAPP (número), ADVISOR (nombre) y poné una foto en
 * public/asesor.jpg (si no hay, muestra el ícono).
 */
const WHATSAPP = '543813462606'
const ADVISOR = 'Chipo'

const OPTIONS: { icon: React.ComponentType<{ className?: string }>; label: string; msg: string }[] = [
  { icon: Sparkles, label: 'Elegir un perfume', msg: 'Hola! Quiero que me ayuden a elegir un perfume.' },
  { icon: Gift,     label: 'Es para regalar',   msg: 'Hola! Busco un perfume para regalar.' },
  { icon: Droplet,  label: 'Probar con decants', msg: 'Hola! Quiero probar con decants antes de comprar.' },
  { icon: Truck,    label: 'Envío y entrega',   msg: 'Hola! Quería consultar por envío y entrega.' },
]

function Avatar({ size = 'h-10 w-10' }: { size?: string }) {
  return (
    <span className={cn('relative shrink-0 overflow-hidden rounded-full bg-neutral-800 ring-1 ring-white/10', size)}>
      <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-white">C</span>
      <img
        src="/asesor.jpg"
        alt={ADVISOR}
        className="absolute inset-0 h-full w-full object-cover"
        onError={(e) => { e.currentTarget.style.display = 'none' }}
      />
    </span>
  )
}

export function FloatingAdvisor() {
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('Hola! Quiero que me ayuden a elegir un perfume.')

  const waUrl = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message.trim() || 'Hola!')}`

  return (
    <>
      {/* ── Burbuja colapsada ── */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="group fixed bottom-4 right-4 z-40 flex items-center gap-2.5 rounded-full border border-white/10 bg-neutral-900/95 py-2 pl-2 pr-4 text-left shadow-[0_10px_30px_-10px_rgba(0,0,0,0.8)] backdrop-blur transition-transform hover:-translate-y-0.5"
          aria-label="Abrir chat de ayuda"
        >
          <span className="relative">
            <Avatar size="h-9 w-9" />
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-neutral-900 bg-emerald-500" />
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-semibold text-white">¿Te ayudo a elegir?</span>
            <span className="block text-[11px] text-neutral-400">{ADVISOR} · en línea</span>
          </span>
        </button>
      )}

      {/* ── Panel ── */}
      {open && (
        <div className="fixed bottom-4 right-4 z-50 w-[min(92vw,360px)] overflow-hidden rounded-2xl border border-white/10 bg-neutral-900 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.9)]">
          {/* Header */}
          <div className="flex items-center gap-3 border-b border-white/5 bg-gradient-to-b from-white/[0.06] to-transparent p-4">
            <span className="relative">
              <Avatar />
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-neutral-900 bg-emerald-500" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold uppercase tracking-wide text-white">{ADVISOR}</p>
              <p className="text-xs text-neutral-400">Atención · <span className="text-emerald-400">En línea</span></p>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-white/5 hover:text-white"
              aria-label="Cerrar"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-4 p-4">
            <div className="rounded-2xl rounded-tl-sm bg-white/[0.04] p-3 text-sm leading-relaxed text-neutral-300">
              ¡Hola! 👋 Contame qué buscás y te ayudo a elegir, sin que tengas que explicar nada.
            </div>

            {/* Opciones rápidas */}
            <div>
              <p className="mb-2 text-xs text-neutral-500">¿En qué te ayudo?</p>
              <div className="grid grid-cols-2 gap-2">
                {OPTIONS.map((o) => {
                  const active = message === o.msg
                  return (
                    <button
                      key={o.label}
                      onClick={() => setMessage(o.msg)}
                      className={cn(
                        'flex items-center gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-medium ring-1 transition-all',
                        active ? 'bg-white text-black ring-white' : 'text-neutral-300 ring-white/15 hover:text-white hover:ring-white/40',
                      )}
                    >
                      <o.icon className="h-4 w-4 shrink-0" />
                      <span className="leading-tight">{o.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Mensaje editable */}
            <div>
              <p className="mb-1.5 text-xs text-neutral-500">Tu mensaje <span className="text-neutral-600">(podés editarlo)</span></p>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={2}
                className="w-full resize-none rounded-xl bg-white/[0.04] p-3 text-sm text-white ring-1 ring-white/10 placeholder:text-neutral-500 focus:outline-none focus:ring-white/30"
              />
            </div>

            {/* WhatsApp */}
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-semibold text-black transition-transform hover:-translate-y-0.5"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.372-.025-.521-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.002-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              Seguir por WhatsApp
            </a>
            <p className="text-center text-[11px] text-neutral-500">Te responde una persona del equipo</p>
          </div>
        </div>
      )}
    </>
  )
}
