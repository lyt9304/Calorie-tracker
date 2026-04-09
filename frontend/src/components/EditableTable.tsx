'use client'

import type { FoodItem } from '@/types'

interface Props {
  foods: FoodItem[]
  onChange: (foods: FoodItem[]) => void
}

export function EditableTable({ foods, onChange }: Props) {
  function update(index: number, field: keyof FoodItem, raw: string) {
    const next = foods.map((f, i) => {
      if (i !== index) return f
      if (field === 'name') return { ...f, name: raw }
      const num = parseInt(raw, 10)
      return { ...f, [field]: isNaN(num) ? 0 : Math.max(0, num) }
    })
    onChange(next)
  }

  function addRow() {
    onChange([...foods, { name: '', weight: 100, calories: 0 }])
  }

  function removeRow(index: number) {
    onChange(foods.filter((_, i) => i !== index))
  }

  const total = foods.reduce((s, f) => s + (f.calories || 0), 0)

  return (
    <div>
      {/* 表头 */}
      <div className="mb-1 grid grid-cols-[1fr_72px_80px_28px] gap-2 px-1 text-xs font-medium text-stone-400">
        <span>食物名称</span>
        <span className="text-right">克数</span>
        <span className="text-right">热量(kcal)</span>
        <span />
      </div>

      {/* 数据行 */}
      <div className="space-y-1.5">
        {foods.map((food, i) => (
          <div key={i} className="grid grid-cols-[1fr_72px_80px_28px] items-center gap-2">
            <input
              type="text"
              value={food.name}
              onChange={(e) => update(i, 'name', e.target.value)}
              placeholder="食物名称"
              className="w-full rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-sm text-stone-800 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
            />
            <input
              type="number"
              value={food.weight || ''}
              onChange={(e) => update(i, 'weight', e.target.value)}
              min={1}
              placeholder="g"
              className="w-full rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-right text-sm text-stone-800 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
            />
            <input
              type="number"
              value={food.calories || ''}
              onChange={(e) => update(i, 'calories', e.target.value)}
              min={0}
              placeholder="kcal"
              className="w-full rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-right text-sm text-stone-800 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
            />
            <button
              onClick={() => removeRow(i)}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-stone-300 transition hover:bg-red-50 hover:text-red-400"
              aria-label="删除行"
            >
              ×
            </button>
          </div>
        ))}
      </div>

      {/* 添加行 */}
      <button
        onClick={addRow}
        className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-stone-200 py-2 text-sm text-stone-400 transition hover:border-brand-300 hover:text-brand-500"
      >
        <span>+</span>
        <span>添加食物</span>
      </button>

      {/* 合计 */}
      <div className="mt-3 flex justify-end border-t border-stone-100 pt-3">
        <span className="text-sm text-stone-500">
          合计：
          <span className="ml-1 text-base font-bold text-brand-600">{total}</span>
          <span className="ml-0.5 text-xs">kcal</span>
        </span>
      </div>
    </div>
  )
}
