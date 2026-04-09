import type { Context, Next } from 'koa'
import type { AppError } from '../types/index.js'

function createError(message: string, status = 400, code = 'VALIDATION_ERROR'): AppError {
  const err = new Error(message) as AppError
  err.status = status
  err.code = code
  return err
}

/** 校验 POST /api/records 请求体 */
export async function validateRecord(ctx: Context, next: Next): Promise<void> {
  const body = ctx.request.body as Record<string, unknown>

  const { date, mealType, foods } = body

  if (!date || typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw createError('date 格式不正确，应为 YYYY-MM-DD')
  }

  const validMealTypes = ['breakfast', 'lunch', 'dinner', 'snack']
  if (!mealType || !validMealTypes.includes(mealType as string)) {
    throw createError(`mealType 必须是 ${validMealTypes.join(' / ')} 之一`)
  }

  if (!Array.isArray(foods) || foods.length === 0) {
    throw createError('foods 必须是非空数组')
  }

  for (const item of foods as Record<string, unknown>[]) {
    if (typeof item.name !== 'string' || !item.name.trim()) {
      throw createError('foods 每项的 name 必须是非空字符串')
    }
    if (typeof item.weight !== 'number' || item.weight < 1) {
      throw createError('foods 每项的 weight 必须是正数（克）')
    }
    if (typeof item.calories !== 'number' || item.calories < 0) {
      throw createError('foods 每项的 calories 必须是非负数（千卡）')
    }
  }

  await next()
}
