import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Heart, Package, Plus, Check } from 'lucide-react'
import { toast } from 'sonner'
import { useFavoritesStore } from '@/store/favoritesStore'
import { useCartStore } from '@/store/cartStore'
import { cn } from '@/utils/helpers/cn'
import { formatMoney } from '@/utils/helpers/formatMoney'
import { track } from '@/features/analytics/analyticsService'
import type { ProductListItem } from '@/types/catalog.types'

/**
 * FemeninaProductCard — versión en tema CLARO (blanco/negro) de la card de
 * producto, para el apartado /femeninos. Misma lógica (quick-add, favorito,
 * modal de detalle) que ProductCard, con estilos invertidos.
 */
export function FemeninaProductCard({ product }: { product: ProductListItem }) {
  const [params, setParams] = useSearchParams()
  const toggleFavorite = useFavoritesStore(s => s.toggle)
  const isFavorite = useFavoritesStore(s => s.items.some(i => i.productId === product.id))
  const addItem = useCartStore(s => s.addItem)
  const [justAdded, setJustAdded] = useState(false)

  function openModal(id: string) {
    track('view', { productId: id })
    const next = new URLSearchParams(params)
    next.set('p', id)
    setParams(next)
  }
  function handleCardClick(e: React.MouseEvent) {
    if (e.metaKey || e.ctrlKey || e.button === 1) return
    e.preventDefault()
    openModal(product.id)
  }

  const desc = product.description?.trim()
  const hasDiscount = product.compareAtPrice && product.compareAtPrice > product.basePrice
  const discountPct = hasDiscount ? Math.round((1 - product.basePrice / product.compareAtPrice!) * 100) : 0
  const soldOut = product.totalStock === 0
  const canQuickAdd = !soldOut && !!product.defaultVariantId

  function handleAdd(e: React.MouseEvent) {
    e.preventDefault(); e.stopPropagation()
    if (soldOut) return
    if (!product.defaultVariantId) { openModal(product.id); return }
    addItem({
      productId: product.id, variantId: product.defaultVariantId,
      productName: product.name, variantName: 'Único', imageUrl: product.mainImageUrl,
      unitPrice: product.basePrice, currency: product.currency, quantity: 1,
      maxStock: product.defaultVariantStock,
    })
    setJustAdded(true)
    toast.success(`${product.name} agregado`, { duration: 1500 })
    setTimeout(() => setJustAdded(false), 1400)
  }

  return (
    <Link
      to={`/product/${product.id}`}
      onClick={handleCardClick}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-black/10 shadow-[0_8px_30px_-16px_rgba(0,0,0,0.25)] transition-all duration-500 hover:-translate-y-1 hover:ring-black/25 hover:shadow-[0_20px_50px_-24px_rgba(0,0,0,0.35)]"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-neutral-100">
        {product.mainImageUrl ? (
          <img src={product.mainImageUrl} alt={product.name} loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Package className="h-8 w-8 text-neutral-400" />
          </div>
        )}

        {(hasDiscount) && !soldOut && (
          <span className="absolute left-3 top-3 rounded-full bg-neutral-900 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
            {discountPct > 0 ? `-${discountPct}%` : 'Oferta'}
          </span>
        )}

        <button
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleFavorite({
            productId: product.id, name: product.name, categoryName: product.categoryName,
            basePrice: product.basePrice, compareAtPrice: product.compareAtPrice,
            currency: product.currency, imageUrl: product.mainImageUrl }) }}
          aria-label={isFavorite ? 'Quitar de favoritos' : 'Guardar en favoritos'}
          className={cn(
            'absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition-all duration-300',
            isFavorite ? 'bg-neutral-900 text-white opacity-100'
              : 'bg-white/80 text-neutral-700 opacity-0 ring-1 ring-black/10 hover:text-black group-hover:opacity-100',
          )}
        >
          <Heart className={cn('h-3.5 w-3.5', isFavorite && 'fill-current')} />
        </button>

        {soldOut && (
          <span className="absolute right-3 top-12 rounded-full bg-neutral-900/70 px-3 py-1 text-[10px] font-medium uppercase tracking-widest text-white backdrop-blur-md">
            Agotado
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div>
          {product.categoryName && (
            <p className="mb-0.5 text-[10px] uppercase tracking-[0.2em] text-neutral-400">{product.categoryName}</p>
          )}
          <h3 className="font-display text-base font-medium leading-snug text-neutral-900">{product.name}</h3>
        </div>
        {desc && <p className="line-clamp-2 text-xs leading-relaxed text-neutral-500">{desc}</p>}

        <div className="mt-auto flex flex-col gap-2 pt-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-sm font-semibold text-neutral-900">${formatMoney(product.basePrice)}</span>
            {hasDiscount && (
              <span className="text-xs text-neutral-400 line-through">${formatMoney(product.compareAtPrice!)}</span>
            )}
          </div>
          <button
            onClick={handleAdd}
            disabled={soldOut}
            aria-label={canQuickAdd ? 'Agregar al carrito' : 'Ver opciones'}
            className={cn(
              'flex w-full shrink-0 items-center justify-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition-all duration-300 sm:w-auto',
              soldOut ? 'cursor-not-allowed bg-neutral-100 text-neutral-400'
                : justAdded ? 'bg-emerald-600 text-white'
                  : 'bg-neutral-900 text-white hover:bg-neutral-700',
            )}
          >
            {soldOut ? 'Agotado' : justAdded ? (<><Check className="h-3.5 w-3.5" /> Listo</>)
              : canQuickAdd ? (<><Plus className="h-3.5 w-3.5" /> Agregar</>) : 'Ver opciones'}
          </button>
        </div>
      </div>
    </Link>
  )
}
