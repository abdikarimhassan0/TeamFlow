interface WelcomeBannerProps {
  total: number
  pending: number
  overdue: number
}

function taskWord(count: number): string {
  return count === 1 ? 'task' : 'tasks'
}

function buildMessage({ total, pending, overdue }: WelcomeBannerProps): string {
  if (total === 0) return 'You have no tasks yet. Create one to get started.'
  if (pending === 0) return 'You are all caught up. Every task is complete.'
  if (overdue > 0) {
    return `You have ${pending} pending ${taskWord(pending)}, and ${overdue} ${
      overdue === 1 ? 'is' : 'are'
    } overdue.`
  }
  return `You have ${pending} pending ${taskWord(pending)} and nothing overdue.`
}

export default function WelcomeBanner(props: WelcomeBannerProps) {
  return (
    <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 to-indigo-700 p-6 text-white shadow-sm sm:p-8">
      <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/10" />
      <div className="pointer-events-none absolute -bottom-16 right-24 h-40 w-40 rounded-full bg-white/5" />
      <div className="relative">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Welcome back</h2>
        <p className="mt-2 max-w-xl text-sm text-indigo-100 sm:text-base">
          {buildMessage(props)}
        </p>
      </div>
    </section>
  )
}