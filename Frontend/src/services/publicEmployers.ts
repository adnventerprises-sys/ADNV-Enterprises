import { apiRequest } from './api'

export interface EmployerRegistrationInput {
  companyName: string
  contactPerson: string
  email: string
  mobile: string
  password: string
  location: string
  termsAccepted: true
}

export interface EmployerRegistrationResult {
  companyName: string
  status: 'PENDING_VERIFICATION'
}

export function registerEmployer(
  input: EmployerRegistrationInput,
): Promise<EmployerRegistrationResult> {
  return apiRequest<EmployerRegistrationResult>('/public/employers/register', {
    method: 'POST',
    body: input,
    authenticated: false,
  })
}
