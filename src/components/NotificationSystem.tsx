import React, { useState, useCallback, useEffect } from 'react'

type NotificationType = 'success' | 'error' | 'warning' | 'info'

interface Notification {
  id: string
  type: NotificationType
  message: string
  duration?: number
  timestamp: number
}

interface NotificationSystemProps {
  maxNotifications?: number
  defaultDuration?: number
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left'
}

const NotificationSystem: React.FC<NotificationSystemProps> = ({
  maxNotifications = 5,
  defaultDuration = 5000,
  position = 'top-right'
}) => {
  const [notifications, setNotifications] = useState<Notification[]>([])

  const addNotification = useCallback((
    type: NotificationType,
    message: string,
    duration?: number
  ) => {
    const id = `notification-${Date.now()}-${Math.random()}`
    const notification: Notification = {
      id,
      type,
      message,
      duration: duration ?? defaultDuration,
      timestamp: Date.now()
    }

    setNotifications(prev => {
      const updated = [notification, ...prev]
      return updated.slice(0, maxNotifications)
    })

    if (notification.duration && notification.duration > 0) {
      setTimeout(() => {
        removeNotification(id)
      }, notification.duration)
    }
  }, [defaultDuration, maxNotifications])

  const removeNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }, [])

  const clearAll = useCallback(() => {
    setNotifications([])
  }, [])

  useEffect(() => {
    const handleGlobalError = (event: ErrorEvent) => {
      addNotification('error', event.message || 'An unexpected error occurred')
    }

    window.addEventListener('error', handleGlobalError)
    return () => window.removeEventListener('error', handleGlobalError)
  }, [addNotification])

  return (
    <div className="notification-system">
      <div className="notification-controls">
        <button onClick={() => addNotification('success', 'Operation completed successfully')}>
          Show Success
        </button>
        <button onClick={() => addNotification('error', 'Something went wrong')}>
          Show Error
        </button>
        <button onClick={() => addNotification('warning', 'Please review this action')}>
          Show Warning
        </button>
        <button onClick={() => addNotification('info', 'Here is some information')}>
          Show Info
        </button>
        <button onClick={clearAll}>Clear All</button>
      </div>

      <div className={`notification-container ${position}`}>
        {notifications.map(notification => (
          <div
            key={notification.id}
            className={`notification notification-${notification.type}`}
          >
            <div className="notification-content">
              <span className="notification-message">{notification.message}</span>
              <button
                className="notification-close"
                onClick={() => removeNotification(notification.id)}
              >
                ×
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default NotificationSystem

