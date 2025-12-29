import React, { useState, useEffect, useCallback, useMemo } from 'react'

interface User {
  id: number
  name: string
  email: string
  role: string
}

interface DataFetchingExampleProps {
  userId?: number
  enableCache?: boolean
  refreshInterval?: number
}

const DataFetchingExample: React.FC<DataFetchingExampleProps> = ({
  userId,
  enableCache = false,
  refreshInterval
}) => {
  const [users, setUsers] = useState<User[]>([])
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [cache, setCache] = useState<Map<string, User[]>>(new Map())

  const fetchUsers = useCallback(async () => {
    const cacheKey = `users-${userId || 'all'}`
    
    if (enableCache && cache.has(cacheKey)) {
      setUsers(cache.get(cacheKey)!)
      return
    }

    setLoading(true)
    setError(null)
    
    try {
      const endpoint = userId ? `/api/users/${userId}` : '/api/users'
      const response = await fetch(endpoint)
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const data = await response.json()
      const userList = Array.isArray(data) ? data : [data]
      
      setUsers(userList)
      
      if (enableCache) {
        setCache(prev => new Map(prev).set(cacheKey, userList))
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch users')
    } finally {
      setLoading(false)
    }
  }, [userId, enableCache, cache])

  useEffect(() => {
    fetchUsers()
    
    if (refreshInterval) {
      const interval = setInterval(fetchUsers, refreshInterval)
      return () => clearInterval(interval)
    }
  }, [fetchUsers, refreshInterval])

  const filteredUsers = useMemo(() => {
    return users.filter(user => user.role === 'admin')
  }, [users])

  const handleUserSelect = (user: User) => {
    setSelectedUser(user)
  }

  if (loading) return <div>Loading users...</div>
  if (error) return <div>Error: {error}</div>

  return (
    <div className="data-fetching-example">
      <h2>User Management</h2>
      <div className="user-list">
        {filteredUsers.map(user => (
          <div 
            key={user.id} 
            className="user-item"
            onClick={() => handleUserSelect(user)}
          >
            <h3>{user.name}</h3>
            <p>{user.email}</p>
            <span className="role-badge">{user.role}</span>
          </div>
        ))}
      </div>
      {selectedUser && (
        <div className="user-details">
          <h3>Selected User</h3>
          <pre>{JSON.stringify(selectedUser, null, 2)}</pre>
        </div>
      )}
    </div>
  )
}

export default DataFetchingExample

