'use client'

import { useRouter } from 'next/navigation'
import { formatDisplay, offsetDate } from '@/lib/date'
import { toDateString } from '@/lib/date'

interface Props {
  date: string
}

export function DateNav({ date }: Props) {
  const router = useRouter()
  const today = toDateString()
  const isToday = date === today
  const isFuture = date > today

  function go(days: number) {
    const next = offsetDate(date, days)
    router.push(`/diary/${next}`)
  }

  return (
    <div className="flex items-center justify-between">
      <button
        onClick={() => go(-1)}
        className="flex h-9 w-9 items-center justify-center rounded-full text-stone-400 transition hover:bg-stone-100 hover:text-stone-700 active:scale-95"
        aria-label="前一天"
      >
        ←
      </button>

      <div className="text-center">
        <p className="text-lg font-semibold text-stone-800">{formatDisplay(date)}</p>
        {!isToday && (
          <button
            onClick={() => router.push('/diary')}
            className="mt-0.5 text-xs text-brand-600 hover:underline"
          >
            回到今天
          </button>
        )}
      </div>

      <button
        onClick={() => go(1)}
        disabled={isFuture}
        className="flex h-9 w-9 items-center justify-center rounded-full text-stone-400 transition hover:bg-stone-100 hover:text-stone-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-30"
        aria-label="后一天"
      >
        →
      </button>
    </div>
  )
}
