import { useState, useEffect, useCallback, useRef } from 'react'

interface FetchOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
  headers?: Record<string, string>
  body?: any
  cache?: RequestCache
  credentials?: RequestCredentials
}

interface FetchState<T> {
  data: T | null
  loading: boolean
  error: Error | null
}

interface UseDataFetchingOptions extends FetchOptions {
  enabled?: boolean
  refetchInterval?: number
  onSuccess?: (data: T) => void
  onError?: (error: Error) => void
  retry?: number
  retryDelay?: number
}

export function useDataFetching<T = any>(
  url: string | null,
  options: UseDataFetchingOptions = {}
) {
  const {
    method = 'GET',
    headers = {},
    body,
    enabled = true,
    refetchInterval,
    onSuccess,
    onError,
    retry = 0,
    retryDelay = 1000
  } = options

  const [state, setState] = useState<FetchState<T>>({
    data: null,
    loading: false,
    error: null
  })

  const retryCountRef = useRef(0)
  const abortControllerRef = useRef<AbortController | null>(null)

  const fetchData = useCallback(async () => {
    if (!url || !enabled) return

    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }

    abortControllerRef.current = new AbortController()

    setState(prev => ({ ...prev, loading: true, error: null }))

    try {
      const fetchOptions: RequestInit = {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...headers
        },
        signal: abortControllerRef.current.signal
      }

      if (body && method !== 'GET') {
        fetchOptions.body = JSON.stringify(body)
      }

      const response = await fetch(url, fetchOptions)

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      
      setState({
        data,
        loading: false,
        error: null
      })

      retryCountRef.current = 0
      onSuccess?.(data)
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        return
      }

      const err = error instanceof Error ? error : new Error('Unknown error')
      
      if (retryCountRef.current < retry) {
        retryCountRef.current++
        setTimeout(() => {
          fetchData()
        }, retryDelay * retryCountRef.current)
        return
      }

      setState({
        data: null,
        loading: false,
        error: err
      })

      onError?.(err)
    }
  }, [url, method, headers, body, enabled, retry, retryDelay, onSuccess, onError])

  useEffect(() => {
    fetchData()

    let intervalId: NodeJS.Timeout | null = null
    if (refetchInterval && refetchInterval > 0) {
      intervalId = setInterval(fetchData, refetchInterval)
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId)
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
    }
  }, [fetchData, refetchInterval])

  const refetch = useCallback(() => {
    retryCountRef.current = 0
    fetchData()
  }, [fetchData])

  return {
    ...state,
    refetch
  }
}

interface UseMutationOptions<TData, TVariables> {
  onSuccess?: (data: TData) => void
  onError?: (error: Error) => void
  onSettled?: () => void
}

export function useMutation<TData = any, TVariables = any>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  options: UseMutationOptions<TData, TVariables> = {}
) {
  const [state, setState] = useState<FetchState<TData>>({
    data: null,
    loading: false,
    error: null
  })

  const mutate = useCallback(
    async (variables: TVariables) => {
      setState(prev => ({ ...prev, loading: true, error: null }))

      try {
        const data = await mutationFn(variables)
        setState({
          data,
          loading: false,
          error: null
        })
        options.onSuccess?.(data)
        return data
      } catch (error) {
        const err = error instanceof Error ? error : new Error('Unknown error')
        setState({
          data: null,
          loading: false,
          error: err
        })
        options.onError?.(err)
        throw err
      } finally {
        options.onSettled?.()
      }
    },
    [mutationFn, options]
  )

  return {
    ...state,
    mutate,
    mutateAsync: mutate
  }
}

