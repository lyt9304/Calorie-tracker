import { redirect } from 'next/navigation'
import { toDateString } from '@/lib/date'

export default function Home() {
  redirect(`/diary/${toDateString()}`)
}
