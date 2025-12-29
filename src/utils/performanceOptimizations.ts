import React, { useCallback, useMemo, useRef, useEffect, useState } from 'react'

interface DebounceOptions {
  leading?: boolean
  trailing?: boolean
  maxWait?: number
}

export function useDebounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number,
  options?: DebounceOptions
): T {
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  const maxWaitTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const lastCallTimeRef = useRef<number | null>(null)
  const lastInvokeTimeRef = useRef<number>(0)

  const { leading = false, trailing = true, maxWait } = options || {}

  const debounced = useCallback(
    (...args: Parameters<T>) => {
      const now = Date.now()
      lastCallTimeRef.current = now

      const invokeFunc = () => {
        lastInvokeTimeRef.current = Date.now()
        func(...args)
      }

      if (leading && !timeoutRef.current) {
        invokeFunc()
      }

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }

      timeoutRef.current = setTimeout(() => {
        if (trailing) {
          invokeFunc()
        }
        timeoutRef.current = null
      }, wait)

      if (maxWait && !maxWaitTimeoutRef.current) {
        maxWaitTimeoutRef.current = setTimeout(() => {
          if (lastCallTimeRef.current && Date.now() - lastCallTimeRef.current >= maxWait) {
            invokeFunc()
            if (timeoutRef.current) {
              clearTimeout(timeoutRef.current)
              timeoutRef.current = null
            }
          }
          maxWaitTimeoutRef.current = null
        }, maxWait)
      }
    },
    [func, wait, leading, trailing, maxWait]
  ) as T

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
      if (maxWaitTimeoutRef.current) {
        clearTimeout(maxWaitTimeoutRef.current)
      }
    }
  }, [])

  return debounced
}

export function useThrottle<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): T {
  const lastRunRef = useRef<number>(0)
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)

  const throttled = useCallback(
    (...args: Parameters<T>) => {
      const now = Date.now()
      const timeSinceLastRun = now - lastRunRef.current

      if (timeSinceLastRun >= wait) {
        lastRunRef.current = now
        func(...args)
      } else {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current)
        }
        timeoutRef.current = setTimeout(() => {
          lastRunRef.current = Date.now()
          func(...args)
        }, wait - timeSinceLastRun)
      }
    },
    [func, wait]
  ) as T

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  return throttled
}

interface VirtualListOptions {
  itemHeight: number
  containerHeight: number
  overscan?: number
}

export function useVirtualList<T>(
  items: T[],
  options: VirtualListOptions
) {
  const { itemHeight, containerHeight, overscan = 3 } = options

  const totalHeight = items.length * itemHeight
  const visibleCount = Math.ceil(containerHeight / itemHeight)
  const startIndex = 0
  const endIndex = Math.min(startIndex + visibleCount + overscan * 2, items.length)

  const visibleItems = useMemo(() => {
    return items.slice(startIndex, endIndex).map((item, index) => ({
      item,
      index: startIndex + index,
      offset: (startIndex + index) * itemHeight
    }))
  }, [items, startIndex, endIndex, itemHeight])

  return {
    visibleItems,
    totalHeight,
    offsetY: startIndex * itemHeight
  }
}

export function useIntersectionObserver(
  callback: IntersectionObserverCallback,
  options?: IntersectionObserverInit
) {
  const targetRef = useRef<Element | null>(null)
  const observerRef = useRef<IntersectionObserver | null>(null)

  useEffect(() => {
    if (!targetRef.current) return

    observerRef.current = new IntersectionObserver(callback, options)
    observerRef.current.observe(targetRef.current)

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect()
      }
    }
  }, [callback, options])

  return targetRef
}

export function useLazyLoad<T>(
  data: T[],
  batchSize: number = 10
) {
  const [loadedCount, setLoadedCount] = useState(batchSize)

  const loadMore = useCallback(() => {
    setLoadedCount(prev => Math.min(prev + batchSize, data.length))
  }, [batchSize, data.length])

  const loadedData = useMemo(() => {
    return data.slice(0, loadedCount)
  }, [data, loadedCount])

  const hasMore = loadedCount < data.length

  return {
    loadedData,
    loadMore,
    hasMore,
    loadedCount
  }
}

