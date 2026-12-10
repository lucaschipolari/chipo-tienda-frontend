import { Outlet, useLocation } from 'react-router-dom'
import { StoreHeader } from './StoreHeader'
import { Marquee } from '@/components/store/Marquee'
import { StoreFooter } from './StoreFooter'
import { CartDrawer } from '@/features/cart/CartDrawer'
import { FloatingCartBar } from '@/features/cart/FloatingCartBar'
import { ProductQuickView } from '@/components/store/ProductQuickView'
import { FloatingAdvisor } from '@/components/store/FloatingAdvisor'
import { SalesProofToast } from '@/components/store/SalesProofToast'

/**
 * StoreLayout — Shell de la tienda online pública.
 *
 * Estructura: [Header sticky] [<Outlet />] [Footer] + CartDrawer (portal)
 */
export function StoreLayout() {
  const light = useLocation().pathname === '/femeninos'
  return (
    <div className={light ? 'flex flex-col min-h-screen bg-white text-neutral-900' : 'flex flex-col min-h-screen bg-black text-white'}>
      <StoreHeader />
      {!light && <Marquee />}
      <main className="flex-1">
        <Outlet />
      </main>
      <StoreFooter />

      {/* Cart Drawer — montado aquí para estar disponible en toda la tienda */}
      <CartDrawer />

      {/* Barra de carrito flotante (estilo Pency) */}
      <FloatingCartBar />

      {/* Modal de detalle de producto (quick-view) */}
      <ProductQuickView />

      {/* Asesor flotante → WhatsApp */}
      <FloatingAdvisor />

      {/* Prueba social: ventas recientes */}
      <SalesProofToast />
    </div>
  )
}
