export interface PublicJobRecord {
  id: string
  title: string
  companyName: string
  companyLocation: string
  location: string
  industry: string
  category: string
  employmentType: string
  workMode: string
  experience: string
  qualification: string
  openings: number
  salary: string
  description: string
  shortDescription: string
  responsibilities: string[]
  skills: string[]
  benefits: string[]
  applicationDeadline: string
  postedDate: string
  isFeatured: boolean
}

export interface PublicJobListResponse {
  jobs: PublicJobRecord[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface PublicApplicationInput {
  applicantName: string
  applicantEmail: string
  applicantMobile: string
  currentLocation: string
  dateOfBirth?: string | null
  gender?: 'Male' | 'Female' | 'Other' | 'Prefer not to say' | null
  qualification: string
  specialization?: string | null
  institution?: string | null
  graduationYear?: number | null
  experienceLevel: string
  totalExperience?: string | null
  previousEmployer?: string | null
  previousRole?: string | null
  skills: string[]
  coverLetter?: string | null
  resume: {
    fileName: string
    contentType: string
    dataBase64: string
  }
  consentAccepted: true
}
