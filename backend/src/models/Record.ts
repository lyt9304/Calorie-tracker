import { Schema, model, Document } from 'mongoose'
import type { MealType, FoodItem } from '../types/index.js'

export interface IRecord extends Document {
  date: string
  mealType: MealType
  foods: FoodItem[]
  totalCalories: number
  imageUrl?: string
  createdAt: Date
  updatedAt: Date
}

const FoodItemSchema = new Schema<FoodItem>(
  {
    name: { type: String, required: true, trim: true },
    weight: { type: Number, required: true, min: 1 },
    calories: { type: Number, required: true, min: 0 },
  },
  { _id: false }
)

const RecordSchema = new Schema<IRecord>(
  {
    date: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
      index: true,
    },
    mealType: {
      type: String,
      required: true,
      enum: ['breakfast', 'lunch', 'dinner', 'snack'],
    },
    foods: {
      type: [FoodItemSchema],
      required: true,
      validate: {
        validator: (arr: FoodItem[]) => arr.length > 0,
        message: 'foods 至少包含一项',
      },
    },
    totalCalories: { type: Number, required: true, min: 0 },
    imageUrl: { type: String },
  },
  {
    timestamps: true,
  }
)

RecordSchema.index({ date: 1, mealType: 1 })
RecordSchema.index({ createdAt: -1 })

export const Record = model<IRecord>('Record', RecordSchema)
