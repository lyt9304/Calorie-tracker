import 'dotenv/config'

function required(key: string): string {
  const val = process.env[key]
  if (!val) throw new Error(`环境变量 ${key} 未设置，请检查 .env 文件`)
  return val
}

export const config = {
  port: parseInt(process.env.PORT ?? '3001', 10),
  mongoUri: required('MONGODB_URI'),
  zhipuApiKey: required('ZHIPU_API_KEY'),
  cors: {
    origin: process.env.FRONTEND_URL ?? 'http://localhost:3000',
  },
}
