
// 16px text on phones prevents iOS Safari from zooming in when a field is focused.
const BASE_FIELD_CLASS =
  'w-full rounded-lg border bg-white px-3 py-2 text-base text-slate-900 focus:outline-none focus:ring-2 sm:text-sm'

export const NORMAL_FIELD_CLASS = `${BASE_FIELD_CLASS} border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20`

export const ERROR_FIELD_CLASS = `${BASE_FIELD_CLASS} border-rose-500 focus:border-rose-600 focus:ring-rose-500/20`
