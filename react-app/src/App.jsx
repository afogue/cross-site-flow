import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [todoList, setTodoList] = useState([]) // Store multiple todos
  const [isAngularWindowOpen, setIsAngularWindowOpen] = useState(false)
  const [status, setStatus] = useState('')
  const [windowCheckInterval, setWindowCheckInterval] = useState(null)
  const [lastHeartbeat, setLastHeartbeat] = useState(null)
  const [editingTodoId, setEditingTodoId] = useState(null) // Track which todo is being edited

  const addTodo = (todoData) => {
    const newTodo = {
      ...todoData,
      id: Date.now() + Math.random(), // Simple unique ID
      createdAt: new Date().toISOString()
    }
    setTodoList(prev => [...prev, newTodo])
  }

  const updateTodo = (todoId, updatedData) => {
    setTodoList(prev => prev.map(todo => 
      todo.id === todoId 
        ? { ...todo, ...updatedData, updatedAt: new Date().toISOString() }
        : todo
    ))
  }

  const deleteTodo = (todoId) => {
    setTodoList(prev => prev.filter(todo => todo.id !== todoId))
  }

  useEffect(() => {
    // Listen for messages from Angular app
    const handleMessage = (event) => {
      // Verify the origin for security (will be set to Angular app URL)
      if (event.origin !== 'http://localhost:4200') {
        return
      }

      if (event.data.type === 'TODO_FORM_DATA') {
        const receivedTodo = event.data.payload
        
        if (editingTodoId) {
          // Update existing todo
          updateTodo(editingTodoId, receivedTodo)
          setStatus(`Todo "${receivedTodo.title}" updated successfully!`)
        } else {
          // Add new todo
          addTodo(receivedTodo)
          setStatus(`Todo "${receivedTodo.title}" created successfully!`)
        }
        
        setIsAngularWindowOpen(false)
        setEditingTodoId(null)
        setLastHeartbeat(null)
        // Clear the window checking interval since we got data
        if (windowCheckInterval) {
          clearInterval(windowCheckInterval)
          setWindowCheckInterval(null)
        }
      } else if (event.data.type === 'ANGULAR_WINDOW_CLOSED') {
        const action = editingTodoId ? 'editing' : 'creating'
        setStatus(`Angular window was closed without ${action} todo`)
        setIsAngularWindowOpen(false)
        setEditingTodoId(null)
        setLastHeartbeat(null)
        // Clear the window checking interval
        if (windowCheckInterval) {
          clearInterval(windowCheckInterval)
          setWindowCheckInterval(null)
        }
      } else if (event.data.type === 'ANGULAR_WINDOW_HEARTBEAT') {
        setLastHeartbeat(Date.now())
      }
    }

    window.addEventListener('message', handleMessage)
    
    return () => {
      window.removeEventListener('message', handleMessage)
      // Clean up interval on unmount
      if (windowCheckInterval) {
        clearInterval(windowCheckInterval)
      }
    }
  }, [windowCheckInterval])

  // Monitor heartbeat to detect if Angular window is unresponsive
  useEffect(() => {
    if (!isAngularWindowOpen || !lastHeartbeat) return

    const heartbeatTimeout = setTimeout(() => {
      // If we haven't received a heartbeat in 3 seconds and window is supposed to be open
      if (isAngularWindowOpen) {
        setStatus('Angular window appears to have been closed without saving')
        setIsAngularWindowOpen(false)
        setLastHeartbeat(null)
        if (windowCheckInterval) {
          clearInterval(windowCheckInterval)
          setWindowCheckInterval(null)
        }
      }
    }, 3000) // 3 second timeout for heartbeat

    return () => clearTimeout(heartbeatTimeout)
  }, [lastHeartbeat, isAngularWindowOpen, windowCheckInterval])

  const openAngularAppForNew = () => {
    setEditingTodoId(null)
    openAngularApp(null)
  }

  const openAngularAppForEdit = (todo) => {
    setEditingTodoId(todo.id)
    openAngularApp(todo)
  }

  const openAngularApp = (todoData) => {
    const angularWindow = window.open(
      'http://localhost:4200', 
      'angular-app', 
      'width=600,height=700,scrollbars=yes,resizable=yes'
    )
    
    setIsAngularWindowOpen(true)
    
    if (todoData) {
      setStatus(`Angular window opened. Editing todo: "${todoData.title}"`)
      
      // Send todo data for editing
      setTimeout(() => {
        if (angularWindow && !angularWindow.closed) {
          angularWindow.postMessage(
            {
              type: 'AUTO_FILL_TODO_FORM',
              payload: {
                title: todoData.title,
                description: todoData.description || '',
                priority: todoData.priority
              }
            },
            'http://localhost:4200'
          )
        }
      }, 1000) // Wait 1 second for Angular to load
    } else {
      setStatus('Angular window opened. Creating new todo.')
    }
    
    // Check if window was closed without sending data
    const intervalId = setInterval(() => {
      if (angularWindow.closed) {
        clearInterval(intervalId)
        setWindowCheckInterval(null)
        // Only update status if window is still marked as open (no message was received)
        setIsAngularWindowOpen(prevState => {
          if (prevState) {
            const action = editingTodoId ? 'editing' : 'creating'
            setStatus(`Angular window was closed without ${action} todo`)
            setEditingTodoId(null)
            return false
          }
          return prevState
        })
      }
    }, 250)
    
    setWindowCheckInterval(intervalId)
  }

  return (
    <div className="app">
      <h1>React Cross-Site Flow App</h1>
      
      <div className="card">
        <h2>Todo Management</h2>
        <button 
          onClick={openAngularAppForNew} 
          disabled={isAngularWindowOpen}
          className="open-angular-btn"
        >
          {isAngularWindowOpen ? 'Angular App is Open...' : 'Create New Todo (Angular)'}
        </button>
        
        {status && (
          <div className={`status ${todoList.length > 0 ? 'success' : 'info'}`}>
            {status}
          </div>
        )}
      </div>

      {todoList.length > 0 && (
        <div className="todo-list">
          <h3>Your Todos (Click to Edit)</h3>
          {todoList.map((todo) => (
            <div 
              key={todo.id} 
              className="todo-item clickable"
              onClick={() => !isAngularWindowOpen && openAngularAppForEdit(todo)}
            >
              <div className="todo-content">
                <h4>{todo.title}</h4>
                <p><strong>Description:</strong> {todo.description || 'No description'}</p>
                <p><strong>Priority:</strong> <span className={`priority priority-${todo.priority}`}>{todo.priority}</span></p>
                <p><strong>Created:</strong> {new Date(todo.createdAt).toLocaleString()}</p>
                {todo.updatedAt && (
                  <p><strong>Updated:</strong> {new Date(todo.updatedAt).toLocaleString()}</p>
                )}
              </div>
              <div className="todo-actions">
                <button 
                  onClick={(e) => {
                    e.stopPropagation()
                    deleteTodo(todo.id)
                  }}
                  className="delete-btn"
                  disabled={isAngularWindowOpen}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      
      <div className="instructions">
        <h3>How to use:</h3>
        <ul>
          <li><strong>Add:</strong> Click "Create New Todo" to open the Angular form</li>
          <li><strong>Edit:</strong> Click on any existing todo to edit it in the Angular form</li>
          <li><strong>Delete:</strong> Click the "Delete" button on any todo</li>
        </ul>
        <p><em>The Angular form opens in a popup window for creating/editing todos.</em></p>
      </div>
    </div>
  )
}

export default App
