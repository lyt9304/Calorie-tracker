import { FoodRecord } from './FoodItem'
import type { MealType, RecordDocument } from '@/types'
import { MEAL_ICONS, MEAL_LABELS } from '@/types'

interface Props {
  mealType: MealType
  records: RecordDocument[]
  onRecordDeleted: () => void
}

export function MealSection({ mealType, records, onRecordDeleted }: Props) {
  const totalCal = records.reduce((s, r) => s + r.totalCalories, 0)
  const isEmpty = records.length === 0

  return (
    <section>
      {/* 餐次标题行 */}
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-base">{MEAL_ICONS[mealType]}</span>
          <h2 className="text-sm font-semibold text-stone-600">{MEAL_LABELS[mealType]}</h2>
        </div>
        {!isEmpty && (
          <span className="text-sm font-medium text-stone-500">{totalCal} kcal</span>
        )}
      </div>

      {/* 记录列表 */}
      {isEmpty ? (
        <div className="rounded-xl border border-dashed border-stone-200 px-4 py-3 text-center text-sm text-stone-300">
          暂无记录
        </div>
      ) : (
        <div className="space-y-2">
          {records.map((r) => (
            <FoodRecord key={r._id} record={r} onDeleted={onRecordDeleted} />
          ))}
        </div>
      )}
    </section>
  )
}
