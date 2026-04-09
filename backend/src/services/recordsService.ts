import { Record } from '../models/Record.js'
import type { MealType, FoodItem, DailyResponse, RecordDocument } from '../types/index.js'

const MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack']

export async function getDailyRecords(date: string): Promise<DailyResponse> {
  const records = await Record.find({ date }).sort({ createdAt: 1 }).lean()

  const meals: Record<MealType, RecordDocument[]> = {
    breakfast: [],
    lunch: [],
    dinner: [],
    snack: [],
  }

  let totalCalories = 0

  for (const r of records) {
    const doc: RecordDocument = {
      _id: String(r._id),
      date: r.date,
      mealType: r.mealType,
      foods: r.foods,
      totalCalories: r.totalCalories,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    }
    meals[r.mealType].push(doc)
    totalCalories += r.totalCalories
  }

  return { date, totalCalories, meals }
}

export async function createRecord(data: {
  date: string
  mealType: MealType
  foods: FoodItem[]
}): Promise<RecordDocument> {
  const totalCalories = data.foods.reduce((sum, f) => sum + f.calories, 0)

  const record = await Record.create({
    date: data.date,
    mealType: data.mealType,
    foods: data.foods,
    totalCalories,
  })

  return {
    _id: String(record._id),
    date: record.date,
    mealType: record.mealType,
    foods: record.foods,
    totalCalories: record.totalCalories,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  }
}

export async function deleteRecord(id: string): Promise<boolean> {
  const result = await Record.findByIdAndDelete(id)
  return result !== null
}
