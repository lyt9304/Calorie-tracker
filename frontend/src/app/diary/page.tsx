import { redirect } from 'next/navigation'
import { toDateString } from '@/lib/date'

export default function DiaryPage() {
  redirect(`/diary/${toDateString()}`)
}
