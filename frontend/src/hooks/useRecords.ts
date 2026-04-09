'use client'

import { useState, useEffect, useCallback } from 'react'
import { getDailyRecords } from '@/lib/api'
import type { DailyResponse } from '@/types'

export function useRecords(date: string) {
  const [data, setData] = useState<DailyResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetch = useCallback(async (signal?: AbortSignal) => {
    setLoading(true)
    setError(null)
    try {
      const result = await getDailyRecords(date, signal)
      setData(result)
    } catch (e) {
      if (e instanceof Error && e.name === 'AbortError') return
      setError(e instanceof Error ? e.message : '加载失败')
    } finally {
      setLoading(false)
    }
  }, [date])

  useEffect(() => {
    const controller = new AbortController()
    fetch(controller.signal)
    return () => controller.abort()
  }, [fetch])

  return { data, loading, error, refresh: fetch }
}
