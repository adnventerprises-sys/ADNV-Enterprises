import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { getCandidateToken } from '../../services/api'

export function RequireCandidate({ children }: { children: ReactNode }) {
  const location = useLocation()

  if (!getCandidateToken()) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return children
}
