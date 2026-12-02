import { apiRequest, setAdminToken } from './api'

export interface AdminLoginResponse {
  accessToken: string
  tokenType: 'Bearer'
  expiresIn: number
  user: {
    id: string
    email: string
    role: 'ADMIN'
  }
}

export async function loginAdmin(email: string, password: string): Promise<void> {
  const result = await apiRequest<AdminLoginResponse>('/admin/auth/login', {
    method: 'POST',
    body: { email, password },
    authenticated: false,
  })

  setAdminToken(result.accessToken)
}
