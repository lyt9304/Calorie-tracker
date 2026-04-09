'use client'

import { useState, useEffect } from 'react'
import { useAnalyze } from '@/hooks/useAnalyze'
import { createRecord } from '@/lib/api'
import { toDateString } from '@/lib/date'
import { ImageUploader } from './ImageUploader'
import { EditableTable } from './EditableTable'
import type { MealType } from '@/types'
import { MEAL_LABELS } from '@/types'

interface Props {
  defaultDate: string
  onClose: () => void
  onSaved: () => void
}

const MEAL_OPTIONS: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack']

export function AnalyzeModal({ defaultDate, onClose, onSaved }: Props) {
  const { status, foods, error, analyze, reset, setFoods } = useAnalyze()
  const [mealType, setMealType] = useState<MealType>('lunch')
  const [date, setDate] = useState(defaultDate)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  // 根据当前时间自动推荐餐次
  useEffect(() => {
    const h = new Date().getHours()
    if (h < 10) setMealType('breakfast')
    else if (h < 14) setMealType('lunch')
    else if (h < 20) setMealType('dinner')
    else setMealType('snack')
  }, [])

  async function handleSave() {
    const validFoods = foods.filter((f) => f.name.trim() && f.calories > 0)
    if (validFoods.length === 0) {
      setSaveError('请至少填写一条有效的食物记录')
      return
    }
    setSaving(true)
    setSaveError(null)
    try {
      await createRecord({ date, mealType, foods: validFoods })
      onSaved()
      onClose()
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : '保存失败，请重试')
      setSaving(false)
    }
  }

  return (
    // 遮罩层
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="animate-slide-up w-full max-w-lg rounded-t-3xl bg-white shadow-xl sm:rounded-3xl">
        {/* 顶部把手（移动端） */}
        <div className="mx-auto mt-3 h-1 w-10 rounded-full bg-stone-200 sm:hidden" />

        {/* 标题栏 */}
        <div className="flex items-center justify-between px-6 pb-2 pt-5">
          <h2 className="text-lg font-semibold text-stone-800">记录饮食</h2>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-stone-400 hover:bg-stone-100"
          >
            ×
          </button>
        </div>

        <div className="max-h-[80vh] overflow-y-auto px-6 pb-6">
          {/* ── 步骤 1：上传图片 ── */}
          {(status === 'idle' || status === 'error') && (
            <div className="space-y-4">
              <ImageUploader onFile={analyze} />
              {error && (
                <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
                  {error}
                  <button
                    onClick={reset}
                    className="ml-2 underline hover:no-underline"
                  >
                    重新上传
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ── 步骤 2：分析中骨架屏 ── */}
          {status === 'analyzing' && (
            <div className="space-y-3 py-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-200 border-t-brand-500" />
                <div>
                  <p className="font-medium text-stone-700">AI 识别中…</p>
                  <p className="text-sm text-stone-400">AI 正在分析食物成分与热量</p>
                </div>
              </div>
              {[80, 60, 70].map((w, i) => (
                <div key={i} className="h-10 animate-pulse rounded-xl bg-stone-100" style={{ width: `${w}%` }} />
              ))}
            </div>
          )}

          {/* ── 步骤 3：编辑确认 ── */}
          {status === 'done' && (
            <div className="space-y-5">
              <div className="rounded-xl bg-green-50 px-4 py-2.5 text-sm text-green-700">
                识别完成，请核对并修改后保存
              </div>

              <EditableTable foods={foods} onChange={setFoods} />

              {/* 餐次 & 日期 */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-stone-500">餐次</label>
                  <select
                    value={mealType}
                    onChange={(e) => setMealType(e.target.value as MealType)}
                    className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-800 outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
                  >
                    {MEAL_OPTIONS.map((m) => (
                      <option key={m} value={m}>{MEAL_LABELS[m]}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-stone-500">日期</label>
                  <input
                    type="date"
                    value={date}
                    max={toDateString()}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-800 outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
                  />
                </div>
              </div>

              {saveError && (
                <p className="text-sm text-red-500">{saveError}</p>
              )}

              {/* 操作按钮 */}
              <div className="flex gap-3">
                <button
                  onClick={reset}
                  className="flex-1 rounded-xl border border-stone-200 py-2.5 text-sm font-medium text-stone-600 transition hover:bg-stone-50 active:scale-95"
                >
                  重新上传
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 rounded-xl bg-brand-400 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600 active:scale-95 disabled:opacity-60"
                >
                  {saving ? '保存中…' : '保存记录'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
