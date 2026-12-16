import { Bell, Car, CreditCard, MessageSquareWarning, Star, Ticket, Users } from 'lucide-react'
import type { ReactNode } from 'react'
import type { ResourceKey } from '@/lib/types'
import type { Hue } from './ui'

export const RESOURCE_LOOK: Record<ResourceKey, { icon: ReactNode; color: Hue }> = {
  users: { icon: <Users />, color: 'indigo' },
  rides: { icon: <Car />, color: 'sky' },
  bookings: { icon: <Ticket />, color: 'violet' },
  payments: { icon: <CreditCard />, color: 'emerald' },
  notifications: { icon: <Bell />, color: 'fuchsia' },
  reviews: { icon: <Star />, color: 'amber' },
  complaints: { icon: <MessageSquareWarning />, color: 'rose' },
}
