import React, { createContext, useContext, useState, useEffect } from 'react'
import { AdminUser } from '../types/index'

interface AuthContextType {
  isAuthenticated: boolean
  admin: AdminUser | null
  token: string | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  loading: boolean
  error: string | null
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [admin, setAdmin] = useState<AdminUser | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Initialize from localStorage on mount
  useEffect(() => {
    const initializeAuth = () => {
      try {
        const savedToken = localStorage.getItem('admin_token')
        const savedAdmin = localStorage.getItem('admin_user')

        console.log('[AuthContext] Initializing from localStorage...')
        console.log('[AuthContext] Token exists:', !!savedToken)
        console.log('[AuthContext] Admin data exists:', !!savedAdmin)

        if (savedToken && savedAdmin) {
          setToken(savedToken)
          setAdmin(JSON.parse(savedAdmin))
          setIsAuthenticated(true)
          console.log('[AuthContext] ✅ Auth restored from localStorage')
        } else {
          console.log('[AuthContext] ℹ️ No saved auth found')
        }
      } catch (err) {
        console.error('[AuthContext] Error restoring auth:', err)
        localStorage.removeItem('admin_token')
        localStorage.removeItem('admin_user')
        setIsAuthenticated(false)
      } finally {
        setLoading(false)
      }
    }

    initializeAuth()
  }, [])

  const login = async (email: string, password: string) => {
    setLoading(true)
    setError(null)
    try {
      console.log('[AuthContext] Logging in with email:', email)
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:4242/api'}/admin/login`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email, password }),
        }
      )

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message || 'Login failed')
      }

      const data = await response.json()
      console.log('[AuthContext] Login response received:', { token: !!data.token, user: !!data.user })
      
      const { token: newToken, user: userData } = data

      setToken(newToken)
      setAdmin(userData)
      setIsAuthenticated(true)

      // Save to localStorage
      localStorage.setItem('admin_token', newToken)
      localStorage.setItem('admin_user', JSON.stringify(userData))
      
      console.log('[AuthContext] ✅ Login successful, session saved to localStorage')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An error occurred'
      console.error('[AuthContext] ❌ Login failed:', message)
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    console.log('[AuthContext] Logging out...')
    setToken(null)
    setAdmin(null)
    setIsAuthenticated(false)
    localStorage.removeItem('admin_token')
    localStorage.removeItem('admin_user')
    console.log('[AuthContext] ✅ Logout complete, session cleared')
  }

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        admin,
        token,
        login,
        logout,
        loading,
        error,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
