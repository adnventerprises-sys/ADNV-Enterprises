import { apiRequest } from './api'

export interface CandidateRegistrationResult {
  fullName: string
  status: 'PENDING_VERIFICATION'
}

export interface CandidateRegistrationInput {
  fullName: string
  qualification: string
  experienceType: 'FRESHER' | 'EXPERIENCED'
  email: string
  mobile: string
  password: string
  currentLocation: string
  termsAccepted: true
}

export function registerCandidate(
  input: CandidateRegistrationInput,
): Promise<CandidateRegistrationResult> {
  return apiRequest<CandidateRegistrationResult>('/public/candidates/register', {
    method: 'POST',
    body: input,
    authenticated: false,
  })
}
