import type { Context } from 'koa'
import { analyzeImage } from '../services/zhipuService.js'
import type { AppError } from '../types/index.js'

export async function analyze(ctx: Context): Promise<void> {
  const file = ctx.file as Express.Multer.File | undefined

  if (!file) {
    const err = new Error('请上传图片文件') as AppError
    err.status = 400
    err.code = 'MISSING_IMAGE'
    throw err
  }

  const foods = await analyzeImage(file.buffer, file.mimetype)

  ctx.status = 200
  ctx.body = { foods }
}
