'use client'

import { useState } from 'react'
import { useParams } from 'next/navigation'
import { useRecords } from '@/hooks/useRecords'
import { DateNav } from '@/components/DateNav'
import { CalorieSummary } from '@/components/CalorieSummary'
import { MealSection } from '@/components/MealSection'
import { AnalyzeModal } from '@/components/AnalyzeModal'
import { Toast } from '@/components/Toast'
import { MEAL_ORDER } from '@/types'

export default function DiaryDatePage() {
  const params = useParams()
  const date = params.date as string

  const { data, loading, error, refresh } = useRecords(date)
  const [showModal, setShowModal] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  function handleSaved() {
    refresh()
    setToast('✅ 记录已保存')
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* 顶部导航栏 */}
      <header className="sticky top-0 z-10 border-b border-stone-100 bg-white/90 px-5 py-3 backdrop-blur">
        <DateNav date={date} />
      </header>

      <main className="flex-1 space-y-5 px-5 py-5">
        {/* 热量汇总卡片 */}
        <CalorieSummary total={data?.totalCalories ?? 0} />

        {/* 加载状态 */}
        {loading && (
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-2">
                <div className="h-4 w-16 animate-pulse rounded bg-stone-100" />
                <div className="h-16 animate-pulse rounded-xl bg-stone-100" />
              </div>
            ))}
          </div>
        )}

        {/* 错误状态 */}
        {!loading && error && (
          <div className="rounded-xl bg-red-50 px-5 py-4 text-sm text-red-600">
            <p className="font-medium">加载失败</p>
            <p className="mt-1 text-red-400">{error}</p>
            <button
              onClick={refresh}
              className="mt-2 text-red-500 underline hover:no-underline"
            >
              重试
            </button>
          </div>
        )}

        {/* 餐次列表 */}
        {!loading && data && (
          <div className="space-y-6">
            {MEAL_ORDER.map((mealType) => (
              <MealSection
                key={mealType}
                mealType={mealType}
                records={data.meals[mealType]}
                onRecordDeleted={refresh}
              />
            ))}
          </div>
        )}
      </main>

      {/* 底部固定按钮 */}
      <div className="sticky bottom-0 border-t border-stone-100 bg-white/90 px-5 py-4 backdrop-blur">
        <button
          onClick={() => setShowModal(true)}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-400 py-3.5 text-base font-semibold text-white shadow-sm transition hover:bg-brand-600 active:scale-[0.98]"
        >
          <span className="text-lg">+</span>
          <span>拍照记录饮食</span>
        </button>
      </div>

      {/* 分析弹窗 */}
      {showModal && (
        <AnalyzeModal
          defaultDate={date}
          onClose={() => setShowModal(false)}
          onSaved={handleSaved}
        />
      )}

      {/* Toast 提示 */}
      {toast && (
        <Toast message={toast} onDone={() => setToast(null)} />
      )}
    </div>
  )
}
