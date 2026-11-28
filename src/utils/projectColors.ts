import type { ProjectColor } from '../types'

/** Colors offered in the project form, in display order. */
export const PROJECT_COLOR_OPTIONS: { value: ProjectColor; label: string }[] = [
  { value: 'indigo', label: 'Indigo' },
  { value: 'violet', label: 'Violet' },
  { value: 'sky', label: 'Sky' },
  { value: 'teal', label: 'Teal' },
  { value: 'emerald', label: 'Emerald' },
  { value: 'amber', label: 'Amber' },
  { value: 'orange', label: 'Orange' },
  { value: 'rose', label: 'Rose' },
]

/** Tailwind background classes for each project color (full class names so Tailwind can detect them). */
export const PROJECT_COLOR_CLASSES: Record<ProjectColor, string> = {
  indigo: 'bg-indigo-500',
  violet: 'bg-violet-500',
  sky: 'bg-sky-500',
  teal: 'bg-teal-500',
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  orange: 'bg-orange-500',
  rose: 'bg-rose-500',
}