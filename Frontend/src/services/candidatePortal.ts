import { apiRequest } from './api'

export interface CandidateProfileData {
  id: string
  fullName: string
  email: string
  mobile: string
  dateOfBirth: string
  gender: string
  currentLocation: string
  preferredLocation: string
  careerObjective: string
  experienceType: 'Fresher' | 'Experienced'
  skills: string[]
  resumeFileName: string | null
  educations: Array<{
    id: string
    qualification: string
    specialization: string | null
    institution: string | null
    university: string | null
    graduationYear: string | null
    score: string | null
  }>
  experiences: Array<{
    id: string
    companyName: string
    jobTitle: string
    employmentType: string
    startDate: string | null
    endDate: string | null
    responsibilities: string | null
  }>
}

export interface CandidateProfileUpdate {
  fullName: string
  mobile: string
  dateOfBirth: string | null
  gender: string | null
  currentLocation: string
  preferredLocation: string | null
  careerObjective: string | null
  experienceType: 'FRESHER' | 'EXPERIENCED'
  skills: string[]
  educations: Array<{
    qualification: string
    specialization: string | null
    institution: string | null
    university: string | null
    graduationYear: string | null
    score: string | null
  }>
  experiences: Array<{
    companyName: string
    jobTitle: string
    employmentType: string
    startDate: string | null
    endDate: string | null
    responsibilities: string | null
  }>
  resume?: {
    fileName: string
    contentType: string
    dataBase64: string
  }
  removeResume: boolean
}

export interface CandidateSettingsData {
  emailNotifications: boolean
  smsNotifications: boolean
  phoneContact: boolean
  interviewUpdates: boolean
  applicationStatusUpdates: boolean
  preferredIndustries: string[]
  preferredLocations: string[]
  employmentTypes: string[]
  experienceLevels: string[]
  jobAlertsEnabled: boolean
  profileVisible: boolean
  allowEmployerView: boolean
}

export interface CandidateApplication {
  id: string
  jobId: string
  jobTitle: string
  companyName: string
  industry: string
  location: string
  appliedDate: string
  status:
    | 'New'
    | 'Under Review'
    | 'Shortlisted'
    | 'Interview Scheduled'
    | 'Selected'
    | 'Rejected'
    | 'Withdrawn'
  message: string | null
  resumeFileName: string
}

export function getCandidateProfile(
  signal?: AbortSignal,
): Promise<CandidateProfileData> {
  return apiRequest('/candidate/profile', {
    authAs: 'candidate',
    ...(signal ? { signal } : {}),
  })
}

export function updateCandidateProfile(
  input: CandidateProfileUpdate,
): Promise<CandidateProfileData> {
  return apiRequest('/candidate/profile', {
    method: 'PUT',
    body: input,
    authAs: 'candidate',
  })
}

export function getCandidateSettings(
  signal?: AbortSignal,
): Promise<CandidateSettingsData> {
  return apiRequest('/candidate/settings', {
    authAs: 'candidate',
    ...(signal ? { signal } : {}),
  })
}

export function updateCandidateSettings(
  input: CandidateSettingsData,
): Promise<CandidateSettingsData> {
  return apiRequest('/candidate/settings', {
    method: 'PUT',
    body: input,
    authAs: 'candidate',
  })
}

export function getCandidateApplications(
  sort: 'newest' | 'oldest',
  signal?: AbortSignal,
): Promise<CandidateApplication[]> {
  return apiRequest(`/candidate/applications?sort=${sort}`, {
    authAs: 'candidate',
    ...(signal ? { signal } : {}),
  })
}
