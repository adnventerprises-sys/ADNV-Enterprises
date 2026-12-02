import type { UserRole } from '../generated/prisma/enums.js'

export interface AuthenticatedUser {
  id: string
  email: string
  role: UserRole
}

export interface LoginResponse {
  accessToken: string
  tokenType: 'Bearer'
  expiresIn: number
  user: AuthenticatedUser
}

export type AdminLoginResponse = LoginResponse
export type CandidateLoginResponse = LoginResponse