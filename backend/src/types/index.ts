export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack'

export interface FoodItem {
  name: string
  weight: number   // 克
  calories: number // 千卡
}

export interface RecordDocument {
  _id: string
  date: string       // "YYYY-MM-DD"
  mealType: MealType
  foods: FoodItem[]
  totalCalories: number
  imageUrl?: string
  createdAt: Date
  updatedAt?: Date
}

export interface AnalyzeResult {
  foods: FoodItem[]
}

export interface DailyResponse {
  date: string
  totalCalories: number
  meals: Record<MealType, RecordDocument[]>
}

export interface AppError extends Error {
  status?: number
  code?: string
}
