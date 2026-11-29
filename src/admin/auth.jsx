import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { api, ApiError } from '../lib/api'

/* Admin session. The token from /api/auth/login is kept in sessionStorage,
   so it ends when the browser tab is closed, and is sent as a Bearer header.
   Any 401 from the API signs the admin out. */
const KEY = 'bkt-admin-session'

const read = () => {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) || 'null')
  } catch {
    return null
  }
}

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(read)
  const [expired, setExpired] = useState(false)

  const signIn = useCallback(async (email, password) => {
    const res = await api('/api/auth/login', { method: 'POST', body: { email, password } })
    const next = { token: res.token, email: res.admin.email }
    try {
      sessionStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      /* private mode: session lasts until reload */
    }
    setExpired(false)
    setSession(next)
  }, [])

  const signOut = useCallback((wasExpired = false) => {
    try {
      sessionStorage.removeItem(KEY)
    } catch {
      /* ignore */
    }
    setExpired(wasExpired)
    setSession(null)
  }, [])

  /* api() with the token attached and 401 handling. */
  const request = useCallback(
    async (path, opts = {}) => {
      try {
        return await api(path, { ...opts, token: session?.token })
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) signOut(true)
        throw err
      }
    },
    [session, signOut],
  )

  const value = useMemo(() => ({ session, expired, signIn, signOut, request }), [session, expired, signIn, signOut, request])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
