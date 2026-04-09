import Koa from 'koa'
import cors from '@koa/cors'
import { koaBody } from 'koa-body'
import { config } from './config/index.js'
import { errorHandler } from './middleware/errorHandler.js'
import { routes } from './routes/index.js'

const app = new Koa()

// 全局错误处理（最外层）
app.use(errorHandler)

// CORS
app.use(
  cors({
    origin: config.cors.origin,
    allowMethods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
  })
)

// 请求体解析（JSON，multipart 由 multer 单独处理）
app.use(koaBody())

// 路由
for (const route of routes) {
  app.use(route)
}

// 404 兜底
app.use((ctx) => {
  ctx.status = 404
  ctx.body = { error: 'NOT_FOUND', message: `路由 ${ctx.path} 不存在` }
})

export default app
