import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Strip parenthetical markers like "(Phase 0 Validation)" from SA name */
export function cleanSaName(name: string): string {
  return name.replace(/\s*\(.*?\)\s*$/, "").trim();
}
