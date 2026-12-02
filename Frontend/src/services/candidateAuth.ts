import { apiRequest, setCandidateToken } from './api'

interface CandidateLoginResponse {
  accessToken: string
  tokenType: 'Bearer'
  expiresIn: number
  user: {
    id: string
    email: string
    role: 'CANDIDATE'
  }
}

export async function loginCandidate(
  email: string,
  password: string,
  rememberMe: boolean,
): Promise<void> {
  const result = await apiRequest<CandidateLoginResponse>(
    '/public/auth/candidate/login',
    {
      method: 'POST',
      body: { email, password },
      authenticated: false,
    },
  )

  setCandidateToken(result.accessToken, rememberMe, result.expiresIn)
}
