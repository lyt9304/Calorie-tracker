import type { Context, Next } from 'koa'
import type { AppError } from '../types/index.js'

export async function errorHandler(ctx: Context, next: Next): Promise<void> {
  try {
    await next()
  } catch (err) {
    const error = err as AppError
    const status = error.status ?? 500
    const message = error.message ?? '服务器内部错误'
    const code = error.code ?? 'INTERNAL_ERROR'

    ctx.status = status
    ctx.body = { error: code, message }

    if (status >= 500) {
      console.error('[ERROR]', error)
    }
  }
}
