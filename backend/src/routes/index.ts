import type { Middleware } from 'koa'
import analyzeRouter from './analyze.js'
import recordsRouter from './records.js'

export const routes: Middleware[] = [
  analyzeRouter.routes(),
  analyzeRouter.allowedMethods(),
  recordsRouter.routes(),
  recordsRouter.allowedMethods(),
]
