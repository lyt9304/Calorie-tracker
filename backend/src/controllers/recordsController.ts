import type { Context } from 'koa'
import * as recordsService from '../services/recordsService.js'
import type { MealType, FoodItem, AppError } from '../types/index.js'

export async function getRecords(ctx: Context): Promise<void> {
  const date = ctx.query.date as string | undefined

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    const err = new Error('请提供有效的 date 参数（格式 YYYY-MM-DD）') as AppError
    err.status = 400
    err.code = 'INVALID_DATE'
    throw err
  }

  const data = await recordsService.getDailyRecords(date)
  ctx.body = data
}

export async function createRecord(ctx: Context): Promise<void> {
  const body = ctx.request.body as { date: string; mealType: MealType; foods: FoodItem[] }
  const record = await recordsService.createRecord(body)
  ctx.status = 201
  ctx.body = record
}

export async function deleteRecord(ctx: Context): Promise<void> {
  const { id } = ctx.params as { id: string }

  if (!id) {
    const err = new Error('缺少记录 ID') as AppError
    err.status = 400
    err.code = 'MISSING_ID'
    throw err
  }

  const deleted = await recordsService.deleteRecord(id)

  if (!deleted) {
    const err = new Error('记录不存在') as AppError
    err.status = 404
    err.code = 'NOT_FOUND'
    throw err
  }

  ctx.body = { success: true }
}
