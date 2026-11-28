
// Shared button classes so every button has the same hover, active, and disabled states.
// The keyboard focus ring comes from the global :focus-visible rule in index.css.

const BASE_BUTTON =
  'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50'

export const PRIMARY_BUTTON_CLASS = `${BASE_BUTTON} bg-indigo-600 text-white shadow-sm hover:bg-indigo-700 active:bg-indigo-800 disabled:hover:bg-indigo-600`

export const SECONDARY_BUTTON_CLASS = `${BASE_BUTTON} border border-slate-300 bg-white text-slate-700 shadow-sm hover:bg-slate-50 active:bg-slate-100 disabled:hover:bg-white`

export const DANGER_BUTTON_CLASS = `${BASE_BUTTON} bg-rose-600 text-white shadow-sm hover:bg-rose-700 active:bg-rose-800 disabled:hover:bg-rose-600`

// Icon-only buttons: 40px on phones, 32px from the sm breakpoint up.
const BASE_ICON_BUTTON =
  'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors disabled:cursor-not-allowed disabled:opacity-50 sm:h-8 sm:w-8'

export const ICON_BUTTON_CLASS = `${BASE_ICON_BUTTON} hover:bg-slate-100 hover:text-slate-800 active:bg-slate-200`

export const ICON_BUTTON_DANGER_CLASS = `${BASE_ICON_BUTTON} hover:bg-rose-50 hover:text-rose-700 active:bg-rose-100`
