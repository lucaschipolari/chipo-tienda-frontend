import { formatCurrency } from '@/utils/formatters/currency'
import type { CartItem, CartTotals } from '@/store/cartStore'

/**
 * Arma el pedido como texto plano para que el cliente lo copie y lo pegue
 * en otro lado (ej. un chat de WhatsApp), sin pasar por el checkout.
 */
export function formatCartAsText(
  items: CartItem[],
  totals: CartTotals,
  couponCode?: string | null,
): string {
  const lines: string[] = []
  lines.push('🛒 Mi pedido en Chipo')
  lines.push('')

  for (const item of items) {
    const name = item.comboName
      ? `${item.comboName} (combo)`
      : [item.productName, item.variantName].filter(Boolean).join(' · ')
    const lineTotal = formatCurrency(item.unitPrice * item.quantity, item.currency)
    lines.push(`• ${item.quantity}x ${name} — ${lineTotal}`)
  }

  lines.push('')
  lines.push(`Subtotal: ${formatCurrency(totals.subtotal, totals.currency)}`)
  if (totals.discountAmount > 0) {
    const cup = couponCode ? ` (${couponCode})` : ''
    lines.push(`Descuento${cup}: -${formatCurrency(totals.discountAmount, totals.currency)}`)
  }
  lines.push(`Total: ${formatCurrency(totals.total, totals.currency)}`)
  lines.push('')
  lines.push('El envío se calcula aparte. ¡Gracias!')

  return lines.join('\n')
}
