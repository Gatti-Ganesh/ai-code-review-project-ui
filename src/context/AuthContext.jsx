import { createContext, useContext, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authService } from '../services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('auth_token'))
  const [user] = useState(null)
  const navigate = useNavigate()

  const isAuthenticated = token !== null

  async function login(email, password) {
    try {
      const data = await authService.login(email, password)
      localStorage.setItem('auth_token', data.token)
      setToken(data.token)
      return { success: true }
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'Login failed'
      return { success: false, error: message }
    }
  }

  function logout() {
    localStorage.removeItem('auth_token')
    setToken(null)
    navigate('/login')
  }

  return (
    <AuthContext.Provider value={{ token, user, isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}
