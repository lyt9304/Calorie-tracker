/** 返回本地日期字符串 YYYY-MM-DD（避免 UTC 时区偏移） */
export function toDateString(d: Date = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** YYYY-MM-DD → Date 对象（本地零点） */
export function fromDateString(s: string): Date {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** 格式化显示：4月8日（今天） */
export function formatDisplay(dateStr: string): string {
  const d = fromDateString(dateStr)
  const today = toDateString()
  const yesterday = toDateString(new Date(Date.now() - 86400000))
  const tomorrow = toDateString(new Date(Date.now() + 86400000))

  const md = `${d.getMonth() + 1}月${d.getDate()}日`

  if (dateStr === today) return `${md}（今天）`
  if (dateStr === yesterday) return `${md}（昨天）`
  if (dateStr === tomorrow) return `${md}（明天）`
  return md
}

/** 偏移天数 */
export function offsetDate(dateStr: string, days: number): string {
  const d = fromDateString(dateStr)
  d.setDate(d.getDate() + days)
  return toDateString(d)
}
