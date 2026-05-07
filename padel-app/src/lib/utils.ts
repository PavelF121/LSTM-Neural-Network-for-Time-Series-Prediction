import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, formatDistanceToNow, isToday, isTomorrow } from 'date-fns'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatGameDate(date: Date | string | null | undefined): string {
  if (!date) return 'Date TBC'
  const d = new Date(date)
  if (isToday(d)) return `Today ${format(d, 'h:mm a')}`
  if (isTomorrow(d)) return `Tomorrow ${format(d, 'h:mm a')}`
  return format(d, 'EEE d MMM, h:mm a')
}

export function formatDeadline(date: Date | string | null | undefined): string {
  if (!date) return 'No deadline'
  return formatDistanceToNow(new Date(date), { addSuffix: true })
}

export function formatPrice(amount: number | null | undefined, currency = 'SGD'): string {
  if (amount == null) return 'Price unknown'
  return `${currency} ${amount.toFixed(2)}`
}
