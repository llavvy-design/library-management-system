import {
  useCallback,
  useMemo,
  useState,
} from 'react'
import AuthContext from './auth-context'

const TOKEN_KEY = 'library-access-token'
const USER_KEY = 'library-user'

function getStoredUser() {
  try {
    const storedUser = localStorage.getItem(USER_KEY)
    return storedUser ? JSON.parse(storedUser) : null
  } catch {
    return null
  }
}

function AuthProvider({ children }) {
  const [token, setToken] = useState(
    () => localStorage.getItem(TOKEN_KEY),
  )

  const [user, setUser] = useState(getStoredUser)

  const login = useCallback((authData) => {
    if (!authData?.accessToken) {
      throw new Error(
        'The authentication response did not contain an access token.',
      )
    }

    localStorage.setItem(TOKEN_KEY, authData.accessToken)

    if (authData.user) {
      localStorage.setItem(
        USER_KEY,
        JSON.stringify(authData.user),
      )
    } else {
      localStorage.removeItem(USER_KEY)
    }

    setToken(authData.accessToken)
    setUser(authData.user ?? null)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)

    setToken(null)
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token),
      login,
      logout,
    }),
    [token, user, login, logout],
  )

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export { AuthProvider }