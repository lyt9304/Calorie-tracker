import type { DailyResponse, AnalyzeResult, FoodItem, MealType, RecordDocument } from '@/types'

const BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:3001'

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, init)
  const data = await res.json() as T & { error?: string; message?: string }

  if (!res.ok) {
    const msg = (data as { message?: string }).message ?? `请求失败 (${res.status})`
    const err = new Error(msg) as Error & { code?: string; status?: number }
    err.code = (data as { error?: string }).error
    err.status = res.status
    throw err
  }

  return data
}

/** 上传图片，调用 AI 识别 */
export async function analyzeImage(file: File): Promise<AnalyzeResult> {
  const form = new FormData()
  form.append('image', file)
  return request<AnalyzeResult>('/api/analyze', { method: 'POST', body: form })
}

/** 获取某天的记录 */
export async function getDailyRecords(date: string, signal?: AbortSignal): Promise<DailyResponse> {
  return request<DailyResponse>(`/api/records?date=${date}`, { signal })
}

/** 保存一条记录 */
export async function createRecord(data: {
  date: string
  mealType: MealType
  foods: FoodItem[]
}): Promise<RecordDocument> {
  return request<RecordDocument>('/api/records', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
}

/** 删除一条记录 */
export async function deleteRecord(id: string): Promise<void> {
  await request(`/api/records/${id}`, { method: 'DELETE' })
}
