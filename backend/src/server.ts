import mongoose from 'mongoose'
import { config } from './config/index.js'
import app from './app.js'

async function start(): Promise<void> {
  // 连接 MongoDB
  try {
    await mongoose.connect(config.mongoUri)
    console.log('✅  MongoDB 连接成功')
  } catch (err) {
    console.error('❌  MongoDB 连接失败，请确认 MongoDB 已启动：', err)
    process.exit(1)
  }

  // 启动 HTTP 服务
  app.listen(config.port, () => {
    console.log(`🚀  后端服务启动：http://localhost:${config.port}`)
  })
}

start()

async function shutdown(signal: string): Promise<void> {
  console.log(`\n${signal} received, shutting down…`)
  await mongoose.disconnect()
  process.exit(0)
}

process.once('SIGTERM', () => shutdown('SIGTERM'))
process.once('SIGINT', () => shutdown('SIGINT'))
