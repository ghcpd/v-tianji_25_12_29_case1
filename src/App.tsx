import React from 'react'
import Dashboard from './components/Dashboard'
import DataFetchingExample from './components/DataFetchingExample'
import FormHandlingExample from './components/FormHandlingExample'
import NotificationSystem from './components/NotificationSystem'

function App() {
  return (
    <div className="app">
      <Dashboard />
      <DataFetchingExample />
      <FormHandlingExample />
      <NotificationSystem />
    </div>
  )
}

export default App

