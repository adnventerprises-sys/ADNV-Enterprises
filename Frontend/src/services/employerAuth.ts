import { apiRequest, setEmployerToken } from './api'

interface EmployerLoginResponse {
  accessToken: string
  tokenType: 'Bearer'
  expiresIn: number
  user: {
    id: string
    email: string
    role: 'EMPLOYER'
  }
}

export async function loginEmployer(
  email: string,
  password: string,
  rememberMe: boolean,
): Promise<void> {
  const result = await apiRequest<EmployerLoginResponse>(
    '/public/auth/employer/login',
    {
      method: 'POST',
      body: { email, password },
      authenticated: false,
    },
  )
  setEmployerToken(result.accessToken, rememberMe, result.expiresIn)
}
