import { httpClient } from '@/services/http/httpClient'

export interface NewArrival {
  id: string
  name: string
  brand?: string | null
  variant?: string | null
  blurb?: string | null
  imageUrl: string
  eta?: string | null
  productId?: string | null
  displayOrder: number
  isActive: boolean
  createdAt: string
}

export interface NewArrivalInput {
  name: string
  brand?: string | null
  variant?: string | null
  blurb?: string | null
  imageUrl: string
  eta?: string | null
  productId?: string | null
  displayOrder: number
  isActive: boolean
}

const BASE = '/new-arrivals'

export const newArrivalsService = {
  getActive: () => httpClient.get<NewArrival[]>(BASE),
  getAll: () => httpClient.get<NewArrival[]>(`${BASE}/all`),
  create: (data: NewArrivalInput) => httpClient.post<{ id: string }>(BASE, data),
  update: (id: string, data: NewArrivalInput) => httpClient.put<void>(`${BASE}/${id}`, { ...data, id }),
  toggle: (id: string, isActive: boolean) => httpClient.patch<void>(`${BASE}/${id}/status`, { isActive }),
  remove: (id: string) => httpClient.delete<void>(`${BASE}/${id}`),
  getEnabled: () => httpClient.get<{ enabled: boolean }>(`${BASE}/enabled`),
  setEnabled: (enabled: boolean) => httpClient.put<void>(`${BASE}/enabled`, { isActive: enabled }),
}
