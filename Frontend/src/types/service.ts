import type { LucideIcon } from 'lucide-react'

export interface Service {
  id: string
  title: string
  description: string
  icon: LucideIcon
  to: string
  useAccent?: boolean
  image: string
  imageAlt: string
}
