'use client'

import { useState, useEffect, useCallback } from 'react'
import { getDailyRecords } from '@/lib/api'
import type { DailyResponse } from '@/types'

export function useRecords(date: string) {
  const [data, setData] = useState<DailyResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetch = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await getDailyRecords(date)
      setData(result)
    } catch (e) {
      setError(e instanceof Error ? e.message : '加载失败')
    } finally {
      setLoading(false)
    }
  }, [date])

  useEffect(() => { fetch() }, [fetch])

  return { data, loading, error, refresh: fetch }
}
