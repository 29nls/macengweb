import { Navigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { api } from "../api";

export default function ProtectedRoute({ children }) {
  const [allowed, setAllowed] = useState(null)

  useEffect(() => {
    const check = async () => {
      if (!localStorage.getItem('maceng_token')) return setAllowed(false)
      try {
        const { user } = await api.get('/api/me')
        setAllowed(user?.role === 'admin')
      } catch {
        setAllowed(false)
      }
    }
    check()
  }, [])

  if (allowed === null) return null
  if (!allowed) return <Navigate to="/login" />

  return children
}
