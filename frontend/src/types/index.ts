export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack'

export interface FoodItem {
  name: string
  weight: number   // 克
  calories: number // 千卡
}

export interface RecordDocument {
  _id: string
  date: string
  mealType: MealType
  foods: FoodItem[]
  totalCalories: number
  createdAt: string
}

export interface DailyResponse {
  date: string
  totalCalories: number
  meals: Record<MealType, RecordDocument[]>
}

export interface AnalyzeResult {
  foods: FoodItem[]
}

export const MEAL_LABELS: Record<MealType, string> = {
  breakfast: '早餐',
  lunch:     '午餐',
  dinner:    '晚餐',
  snack:     '加餐',
}

export const MEAL_ICONS: Record<MealType, string> = {
  breakfast: '🌅',
  lunch:     '☀️',
  dinner:    '🌙',
  snack:     '🍎',
}

export const MEAL_ORDER: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack']
