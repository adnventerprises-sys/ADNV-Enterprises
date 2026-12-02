export interface Job {
  id: string
  title: string
  companyLabel: string
  industry: string
  location: string
  salary: string
  qualification: string
  experience: string
  jobType: string
  postedDate: string
  isFeatured?: boolean
  shortDescription?: string
  skills?: string[]
  description?: string
  responsibilities?: string[]
  benefits?: string[]
  workMode?: string
  applicationDeadline?: string
  openings?: number
}
