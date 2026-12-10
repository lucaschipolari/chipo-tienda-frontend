import { useQuery } from '@tanstack/react-query'
import { httpClient } from '@/services/http/httpClient'

/** Venta reciente anonimizada (prueba social). No trae datos del cliente. */
export interface RecentSale {
  productId: string
  productName: string
  imageUrl: string
  soldAt: string // ISO UTC
  buyer: string // inicial anonimizada, ej. "M."
}

export function useRecentSales(take = 20) {
  return useQuery({
    queryKey: ['recent-public-sales', take],
    queryFn: () => httpClient.get<RecentSale[]>('/sales/recent-public', { take }),
    staleTime: 5 * 60_000,
  })
}
