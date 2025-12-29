import React, { useState, useEffect } from 'react'

interface DashboardProps {}

interface DashboardState {
  metrics: Record<string, number>
  isLoading: boolean
  error: string | null
}

const Dashboard: React.FC<DashboardProps> = () => {
  const [state, setState] = useState<DashboardState>({
    metrics: {},
    isLoading: false,
    error: null
  })

  useEffect(() => {
    loadMetrics()
  }, [])

  const loadMetrics = async () => {
    setState(prev => ({ ...prev, isLoading: true, error: null }))
    try {
      const response = await fetch('/api/metrics')
      const data = await response.json()
      setState(prev => ({ ...prev, metrics: data, isLoading: false }))
    } catch (err) {
      setState(prev => ({ 
        ...prev, 
        error: err instanceof Error ? err.message : 'Unknown error',
        isLoading: false 
      }))
    }
  }

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      {state.isLoading && <p>Loading...</p>}
      {state.error && <p>Error: {state.error}</p>}
      <div className="metrics">
        {Object.entries(state.metrics).map(([key, value]) => (
          <div key={key} className="metric-card">
            <h3>{key}</h3>
            <p>{value}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Dashboard

