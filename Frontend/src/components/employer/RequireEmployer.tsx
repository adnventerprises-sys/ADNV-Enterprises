import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { getEmployerToken } from '../../services/api'

export function RequireEmployer({ children }: { children: ReactNode }) {
  const location = useLocation()
  if (!getEmployerToken()) {
    return (
      <Navigate
        to="/login?account=employer"
        replace
        state={{ from: location.pathname }}
      />
    )
  }
  return children
}
