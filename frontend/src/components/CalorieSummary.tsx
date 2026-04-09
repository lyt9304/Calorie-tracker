interface Props {
  total: number
}

export function CalorieSummary({ total }: Props) {
  return (
    <div className="rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 px-6 py-4 text-white shadow-sm">
      <p className="text-sm font-medium opacity-80">今日总摄入</p>
      <div className="mt-1 flex items-baseline gap-1">
        <span className="text-4xl font-bold tracking-tight">
          {total.toLocaleString()}
        </span>
        <span className="text-base opacity-70">kcal</span>
      </div>
      <p className="mt-1 text-xs opacity-60">数据由 AI 估算，仅供参考</p>
    </div>
  )
}
