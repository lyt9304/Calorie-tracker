'use client'

import { useState } from 'react'
import { deleteRecord } from '@/lib/api'
import type { RecordDocument } from '@/types'

interface Props {
  record: RecordDocument
  onDeleted: () => void
}

export function FoodRecord({ record, onDeleted }: Props) {
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    if (!confirm('确认删除这条记录？')) return
    setDeleting(true)
    try {
      await deleteRecord(record._id)
      onDeleted()
    } catch {
      alert('删除失败，请重试')
      setDeleting(false)
    }
  }

  return (
    <div className="group animate-fade-in rounded-xl border border-stone-100 bg-white px-4 py-3 shadow-sm transition hover:border-stone-200">
      {/* 食物列表 */}
      <div className="space-y-1">
        {record.foods.map((food, i) => (
          <div key={i} className="flex items-center justify-between text-sm">
            <span className="text-stone-700">{food.name}</span>
            <div className="flex items-center gap-3 text-stone-500">
              <span>{food.weight}g</span>
              <span className="w-16 text-right font-medium text-stone-700">
                {food.calories} kcal
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* 小计 + 删除 */}
      <div className="mt-2 flex items-center justify-between border-t border-stone-100 pt-2">
        <span className="text-xs text-stone-400">
          {new Date(record.createdAt).toLocaleTimeString('zh-CN', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </span>
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-brand-600">
            {record.totalCalories} kcal
          </span>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="text-xs text-stone-300 opacity-0 transition group-hover:opacity-100 hover:text-red-400 disabled:cursor-not-allowed"
            aria-label="删除"
          >
            {deleting ? '…' : '删除'}
          </button>
        </div>
      </div>
    </div>
  )
}
