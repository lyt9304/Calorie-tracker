import OpenAI from 'openai'
import { config } from '../config/index.js'
import type { FoodItem, AppError } from '../types/index.js'

const client = new OpenAI({
  apiKey: config.zhipuApiKey,
  baseURL: 'https://open.bigmodel.cn/api/paas/v4/',
})

const SYSTEM_PROMPT = `你是一个专业的营养师助手。请分析用户提供的食物照片，识别其中的所有食物，并估算每种食物的重量（克）和热量（千卡/kcal）。

请严格按照以下 JSON 格式返回，不要包含任何其他文字、注释或 markdown 代码块：
{"foods":[{"name":"食物名称（中文）","weight":数字,"calories":数字}]}

规则：
1. 如果图片中没有食物，返回 {"foods":[]}
2. 热量基于常见营养数据库估算
3. 重量根据视觉比例合理估算，以标准碗/盘作为参考
4. 每种食物单独列出，不要合并
5. weight 和 calories 必须是整数`

function parseResponse(text: string): FoodItem[] {
  // 找第一个顶层 JSON 对象（非贪婪逐字符匹配），避免贪婪正则跨越多个对象
  const start = text.indexOf('{')
  if (start === -1) throw new Error('AI 返回格式异常，无法解析 JSON')
  let depth = 0
  let end = -1
  for (let i = start; i < text.length; i++) {
    if (text[i] === '{') depth++
    else if (text[i] === '}') { depth--; if (depth === 0) { end = i; break } }
  }
  if (end === -1) throw new Error('AI 返回格式异常，无法解析 JSON')
  const match = [text.slice(start, end + 1)]

  const parsed = JSON.parse(match[0]) as { foods?: unknown[] }

  if (!Array.isArray(parsed.foods)) {
    throw new Error('AI 返回格式异常，缺少 foods 字段')
  }

  return parsed.foods.map((item, i) => {
    const food = item as Record<string, unknown>
    if (typeof food.name !== 'string') throw new Error(`第 ${i + 1} 项 name 格式错误`)
    if (typeof food.weight !== 'number') throw new Error(`第 ${i + 1} 项 weight 格式错误`)
    if (typeof food.calories !== 'number') throw new Error(`第 ${i + 1} 项 calories 格式错误`)
    return {
      name: food.name,
      weight: Math.round(food.weight),
      calories: Math.round(food.calories),
    }
  })
}

export async function analyzeImage(imageBuffer: Buffer, mimeType: string): Promise<FoodItem[]> {
  const base64 = imageBuffer.toString('base64')

  const response = await client.chat.completions.create({
    model: 'glm-4v-flash',
    max_tokens: 1024,
    messages: [
      {
        role: 'system',
        content: SYSTEM_PROMPT,
      },
      {
        role: 'user',
        content: [
          {
            type: 'image_url',
            image_url: {
              url: `data:${mimeType};base64,${base64}`,
            },
          },
          {
            type: 'text',
            text: '请分析这张食物照片，返回 JSON 格式的识别结果。',
          },
        ],
      },
    ],
  })

  const text = response.choices[0]?.message?.content
  if (!text) {
    const err = new Error('AI 未返回文本内容') as AppError
    err.status = 500
    throw err
  }

  const foods = parseResponse(text)

  if (foods.length === 0) {
    const err = new Error('图片中未检测到食物，请重新上传') as AppError
    err.status = 422
    err.code = 'NO_FOOD_DETECTED'
    throw err
  }

  return foods
}
