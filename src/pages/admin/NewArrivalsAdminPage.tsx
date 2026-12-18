import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Pencil, Trash2, X, Loader2, Power, ImagePlus, Search, Sparkles, ChevronUp, ChevronDown } from 'lucide-react'
import { toast } from 'sonner'
import { newArrivalsService, type NewArrival, type NewArrivalInput } from '@/features/newArrivals/newArrivalsService'
import { useProducts, useProduct } from '@/features/products/hooks/useProducts'
import { useDebounce } from '@/hooks/useDebounce'
import { uploadToCloudinary } from '@/utils/cloudinary'
import { cn } from '@/utils/helpers/cn'

const EMPTY: NewArrivalInput = {
  name: '', brand: '', variant: '', blurb: '', imageUrl: '', eta: '',
  productId: null, displayOrder: 0, isActive: true,
}

const inputCls = 'w-full px-3 py-2.5 bg-obsidian-900 border border-neutral-800 rounded-xl text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:ring-1 focus:ring-gold-500'
const labelCls = 'block text-xs font-medium text-neutral-400 mb-1.5'

// ─── Buscador de producto vinculado (opcional) ───────────────────────────────
function ProductLink({ value, onChange }: { value?: string | null; onChange: (id: string | null) => void }) {
  const [q, setQ] = useState('')
  const debounced = useDebounce(q, 300)
  const { data } = useProducts({ page: 1, pageSize: 8, search: debounced || undefined })
  const { data: selected } = useProduct(value ?? undefined)

  if (value && selected) {
    return (
      <div className="flex items-center justify-between gap-2 rounded-xl border border-neutral-800 bg-obsidian-900 px-3 py-2.5">
        <span className="truncate text-sm text-white">{selected.name}</span>
        <button type="button" onClick={() => onChange(null)} className="text-neutral-500 hover:text-white">
          <X className="h-4 w-4" />
        </button>
      </div>
    )
  }
  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar producto para vincular…"
          className={cn(inputCls, 'pl-9')} />
      </div>
      {q && data && data.items.length > 0 && (
        <div className="max-h-44 divide-y divide-neutral-800/60 overflow-y-auto rounded-xl border border-neutral-800">
          {data.items.map(p => (
            <button key={p.id} type="button" onClick={() => { onChange(p.id); setQ('') }}
              className="block w-full px-3 py-2 text-left text-sm text-white hover:bg-obsidian-800">
              {p.name}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default function NewArrivalsAdminPage() {
  const qc = useQueryClient()
  const { data: items, isLoading } = useQuery({
    queryKey: ['admin-new-arrivals'],
    queryFn: () => newArrivalsService.getAll(),
  })
  const { data: enabledData } = useQuery({
    queryKey: ['new-arrivals', 'enabled'],
    queryFn: () => newArrivalsService.getEnabled(),
  })
  const enabled = enabledData?.enabled ?? true

  const [editing, setEditing] = useState<NewArrival | null>(null)
  const [draft, setDraft] = useState<NewArrivalInput | null>(null)
  const [uploading, setUploading] = useState(false)

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['admin-new-arrivals'] })
    qc.invalidateQueries({ queryKey: ['new-arrivals', 'active'] })
  }

  const saveMut = useMutation({
    mutationFn: (d: NewArrivalInput) =>
      editing ? newArrivalsService.update(editing.id, d) : newArrivalsService.create(d),
    onSuccess: () => { invalidate(); toast.success(editing ? 'Ingreso actualizado' : 'Ingreso creado'); closeForm() },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'No se pudo guardar'),
  })
  const toggleMut = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) => newArrivalsService.toggle(id, isActive),
    onSuccess: invalidate,
  })
  const delMut = useMutation({
    mutationFn: (id: string) => newArrivalsService.remove(id),
    onSuccess: () => { invalidate(); toast.success('Ingreso eliminado') },
  })
  const enabledMut = useMutation({
    mutationFn: (v: boolean) => newArrivalsService.setEnabled(v),
    onSuccess: (_d, v) => {
      qc.invalidateQueries({ queryKey: ['new-arrivals', 'enabled'] })
      qc.invalidateQueries({ queryKey: ['new-arrivals', 'active'] })
      toast.success(v ? 'Anuncio activado' : 'Anuncio ocultado')
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'No se pudo cambiar'),
  })

  const toInput = (it: NewArrival): NewArrivalInput => ({
    name: it.name, brand: it.brand ?? null, variant: it.variant ?? null, blurb: it.blurb ?? null,
    imageUrl: it.imageUrl, eta: it.eta ?? null, productId: it.productId ?? null,
    displayOrder: it.displayOrder, isActive: it.isActive,
  })
  const reorderMut = useMutation({
    mutationFn: async ({ index, dir }: { index: number; dir: -1 | 1 }) => {
      if (!items) return
      const target = index + dir
      if (target < 0 || target >= items.length) return
      const a = items[index], b = items[target]
      // Intercambia el orden de los dos vecinos
      await newArrivalsService.update(a.id, { ...toInput(a), displayOrder: b.displayOrder })
      await newArrivalsService.update(b.id, { ...toInput(b), displayOrder: a.displayOrder })
    },
    onSuccess: invalidate,
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'No se pudo reordenar'),
  })

  const openNew = () => { setEditing(null); setDraft({ ...EMPTY, displayOrder: (items?.length ?? 0) }) }
  const openEdit = (it: NewArrival) => {
    setEditing(it)
    setDraft({
      name: it.name, brand: it.brand ?? '', variant: it.variant ?? '', blurb: it.blurb ?? '',
      imageUrl: it.imageUrl, eta: it.eta ?? '', productId: it.productId ?? null,
      displayOrder: it.displayOrder, isActive: it.isActive,
    })
  }
  const closeForm = () => { setDraft(null); setEditing(null) }

  const onFile = async (file?: File) => {
    if (!file) return
    setUploading(true)
    try {
      const url = await uploadToCloudinary(file)
      setDraft(d => d ? { ...d, imageUrl: url } : d)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'No se pudo subir la imagen')
    } finally {
      setUploading(false)
    }
  }

  const submit = () => {
    if (!draft) return
    if (!draft.name.trim()) return toast.error('Poné un nombre (ej. MYSLF).')
    if (!draft.imageUrl) return toast.error('Subí una foto.')
    saveMut.mutate({
      ...draft,
      brand: draft.brand?.trim() || null,
      variant: draft.variant?.trim() || null,
      blurb: draft.blurb?.trim() || null,
      eta: draft.eta?.trim() || null,
    })
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-semibold text-white">
            <Sparkles className="h-5 w-5 text-gold-500" /> Nuevos ingresos
          </h1>
          <p className="mt-1 text-sm text-neutral-400">
            Carrusel del tope de la tienda. Subí foto, frase y fecha de llegada; se publican al instante.
          </p>
        </div>
        <button onClick={openNew}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-gold-500 px-4 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-gold-400">
          <Plus className="h-4 w-4" /> Nuevo ingreso
        </button>
      </div>

      {/* Interruptor global del anuncio */}
      <div className={cn('mb-5 flex items-center justify-between gap-4 rounded-2xl border p-4 transition-colors',
        enabled ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-neutral-800 bg-obsidian-900')}>
        <div>
          <p className="text-sm font-medium text-white">Mostrar el anuncio en la tienda</p>
          <p className="mt-0.5 text-xs text-neutral-500">
            {enabled ? 'El carrusel está visible en el inicio.' : 'El carrusel está oculto para los clientes.'}
          </p>
        </div>
        <button type="button" role="switch" aria-checked={enabled}
          disabled={enabledMut.isPending}
          onClick={() => enabledMut.mutate(!enabled)}
          className={cn('relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-60',
            enabled ? 'bg-emerald-500' : 'bg-neutral-700')}>
          <span className={cn('absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform',
            enabled ? 'translate-x-[22px]' : 'translate-x-0.5')} />
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-neutral-600" /></div>
      ) : !items || items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-800 py-16 text-center">
          <Sparkles className="mx-auto mb-3 h-10 w-10 text-neutral-700" />
          <p className="text-white">Todavía no cargaste ningún ingreso</p>
          <p className="mt-1 text-sm text-neutral-500">Tocá "Nuevo ingreso" para sumar el primero al carrusel.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((it, i) => (
            <div key={it.id}
              className={cn('flex items-center gap-4 rounded-2xl border border-neutral-800 bg-obsidian-900 p-3',
                !it.isActive && 'opacity-60')}>
              <div className="flex shrink-0 flex-col">
                <button type="button" title="Subir" disabled={i === 0 || reorderMut.isPending}
                  onClick={() => reorderMut.mutate({ index: i, dir: -1 })}
                  className="text-neutral-600 transition-colors hover:text-white disabled:opacity-30">
                  <ChevronUp className="h-4 w-4" />
                </button>
                <button type="button" title="Bajar" disabled={i === items.length - 1 || reorderMut.isPending}
                  onClick={() => reorderMut.mutate({ index: i, dir: 1 })}
                  className="text-neutral-600 transition-colors hover:text-white disabled:opacity-30">
                  <ChevronDown className="h-4 w-4" />
                </button>
              </div>
              <img src={it.imageUrl} alt={it.name} className="h-16 w-16 shrink-0 rounded-xl object-cover ring-1 ring-white/10" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  {it.brand && <span className="text-[11px] uppercase tracking-wide text-neutral-500">{it.brand}</span>}
                  {it.eta && <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">Llega el {it.eta}</span>}
                  {!it.isActive && <span className="rounded-full bg-neutral-800 px-2 py-0.5 text-[10px] text-neutral-400">Oculto</span>}
                </div>
                <p className="truncate text-sm font-semibold text-white">{it.name}{it.variant ? ` · ${it.variant}` : ''}</p>
                {it.blurb && <p className="truncate text-xs text-neutral-500">{it.blurb}</p>}
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button onClick={() => toggleMut.mutate({ id: it.id, isActive: !it.isActive })}
                  title={it.isActive ? 'Ocultar' : 'Mostrar'}
                  className={cn('rounded-lg p-2 transition-colors hover:bg-obsidian-800', it.isActive ? 'text-emerald-400' : 'text-neutral-500')}>
                  <Power className="h-4 w-4" />
                </button>
                <button onClick={() => openEdit(it)} title="Editar"
                  className="rounded-lg p-2 text-neutral-400 transition-colors hover:bg-obsidian-800 hover:text-white">
                  <Pencil className="h-4 w-4" />
                </button>
                <button onClick={() => { if (confirm(`¿Eliminar "${it.name}" del carrusel?`)) delMut.mutate(it.id) }}
                  title="Eliminar"
                  className="rounded-lg p-2 text-neutral-400 transition-colors hover:bg-obsidian-800 hover:text-red-400">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Modal de formulario ── */}
      {draft && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm" onClick={closeForm}>
          <div className="my-8 w-full max-w-lg rounded-2xl border border-neutral-800 bg-obsidian-950 p-5 shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">{editing ? 'Editar ingreso' : 'Nuevo ingreso'}</h2>
              <button onClick={closeForm} className="text-neutral-500 hover:text-white"><X className="h-5 w-5" /></button>
            </div>

            <div className="space-y-4">
              {/* Foto */}
              <div>
                <label className={labelCls}>Foto *</label>
                <div className="flex items-center gap-3">
                  <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-neutral-800 bg-obsidian-900">
                    {draft.imageUrl
                      ? <img src={draft.imageUrl} alt="" className="h-full w-full object-cover" />
                      : <div className="flex h-full items-center justify-center text-neutral-700"><ImagePlus className="h-6 w-6" /></div>}
                    {uploading && <div className="absolute inset-0 flex items-center justify-center bg-black/60"><Loader2 className="h-5 w-5 animate-spin text-white" /></div>}
                  </div>
                  <div className="flex-1">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-neutral-700 px-3 py-2 text-sm text-white hover:bg-obsidian-800">
                      <ImagePlus className="h-4 w-4" /> Subir foto
                      <input type="file" accept="image/*" className="hidden" onChange={e => onFile(e.target.files?.[0])} />
                    </label>
                    <p className="mt-1.5 text-[11px] text-neutral-600">Vertical queda mejor. Se sube a Cloudinary.</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Nombre *</label>
                  <input value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} placeholder="MYSLF" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Marca</label>
                  <input value={draft.brand ?? ''} onChange={e => setDraft({ ...draft, brand: e.target.value })} placeholder="Yves Saint Laurent" className={inputCls} />
                </div>
              </div>

              <div>
                <label className={labelCls}>Variante</label>
                <input value={draft.variant ?? ''} onChange={e => setDraft({ ...draft, variant: e.target.value })} placeholder="Eau de Toilette Intense" className={inputCls} />
              </div>

              <div>
                <label className={labelCls}>Frase</label>
                <textarea value={draft.blurb ?? ''} onChange={e => setDraft({ ...draft, blurb: e.target.value })} rows={2}
                  placeholder="Azahar, bergamota y un fondo amaderado intenso…" className={cn(inputCls, 'resize-none')} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Fecha de llegada</label>
                  <input value={draft.eta ?? ''} onChange={e => setDraft({ ...draft, eta: e.target.value })} placeholder="22/12" className={inputCls} />
                  <p className="mt-1 text-[11px] text-neutral-600">Vacío = ya disponible.</p>
                </div>
                <div>
                  <label className={labelCls}>Orden</label>
                  <input type="number" value={draft.displayOrder} onChange={e => setDraft({ ...draft, displayOrder: Number(e.target.value) })} className={inputCls} />
                  <p className="mt-1 text-[11px] text-neutral-600">Menor = primero.</p>
                </div>
              </div>

              <div>
                <label className={labelCls}>Producto vinculado (opcional)</label>
                <ProductLink value={draft.productId} onChange={id => setDraft({ ...draft, productId: id })} />
              </div>

              <label className="flex items-center gap-2 text-sm text-neutral-300">
                <input type="checkbox" checked={draft.isActive} onChange={e => setDraft({ ...draft, isActive: e.target.checked })}
                  className="h-4 w-4 rounded border-neutral-700 bg-obsidian-900 text-gold-500 focus:ring-gold-500" />
                Mostrar en la tienda
              </label>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button onClick={closeForm} className="rounded-xl px-4 py-2.5 text-sm text-neutral-300 hover:text-white">Cancelar</button>
              <button onClick={submit} disabled={saveMut.isPending || uploading}
                className="inline-flex items-center gap-2 rounded-xl bg-gold-500 px-4 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-gold-400 disabled:opacity-60">
                {saveMut.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                {editing ? 'Guardar cambios' : 'Crear ingreso'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
