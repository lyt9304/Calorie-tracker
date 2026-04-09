'use client'

import { useState } from 'react'
import { analyzeImage } from '@/lib/api'
import type { FoodItem } from '@/types'

type Status = 'idle' | 'analyzing' | 'done' | 'error'

export function useAnalyze() {
  const [status, setStatus] = useState<Status>('idle')
  const [foods, setFoods] = useState<FoodItem[]>([])
  const [error, setError] = useState<string | null>(null)

  async function analyze(file: File) {
    setStatus('analyzing')
    setError(null)
    setFoods([])
    try {
      const result = await analyzeImage(file)
      setFoods(result.foods)
      setStatus('done')
    } catch (e) {
      setError(e instanceof Error ? e.message : '识别失败，请重试')
      setStatus('error')
    }
  }

  function reset() {
    setStatus('idle')
    setFoods([])
    setError(null)
  }

  return { status, foods, error, analyze, reset, setFoods }
}
