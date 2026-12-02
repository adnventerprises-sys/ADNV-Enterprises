import type { Job } from '../types/job'

/**
 * Illustrative sample job listings for frontend development only.
 * These are demo opportunities and do not represent verified live vacancies.
 */
export const SAMPLE_JOBS: Job[] = [
  {
    id: 'job-1',
    title: 'Production Operator',
    companyLabel: 'Sample Employer (Demo Listing)',
    industry: 'Pharmaceutical',
    location: 'Hyderabad',
    salary: '₹15,000 – ₹21,000/month',
    qualification: 'Intermediate / Diploma',
    experience: 'Fresher',
    jobType: 'Full-time',
    postedDate: 'Sample Listing',
    isFeatured: true,
    shortDescription:
      'Support pharmaceutical production line operations, equipment monitoring, and standard operating procedures.',
  },
  {
    id: 'job-2',
    title: 'Apprentice Trainee',
    companyLabel: 'Sample Employer (Demo Listing)',
    industry: 'Manufacturing',
    location: 'Hyderabad',
    salary: '₹15,000 – ₹18,000/month',
    qualification: 'ITI / Diploma',
    experience: 'Fresher',
    jobType: 'Apprenticeship',
    postedDate: 'Sample Listing',
    isFeatured: true,
    shortDescription:
      'Hands-on apprenticeship training across manufacturing floor operations, assembly, and quality checks.',
  },
  {
    id: 'job-3',
    title: 'Chemical Plant Operator',
    companyLabel: 'Sample Employer (Demo Listing)',
    industry: 'Chemical',
    location: 'Hyderabad',
    salary: '₹16,000 – ₹21,000/month',
    qualification: 'Diploma / Degree',
    experience: '0–2 Years',
    jobType: 'Full-time',
    postedDate: 'Sample Listing',
    isFeatured: true,
    shortDescription:
      'Assist in chemical processing unit operations, safety compliance, and routine plant monitoring.',
  },
  {
    id: 'job-4',
    title: 'BPO Customer Support Executive',
    companyLabel: 'Sample Employer (Demo Listing)',
    industry: 'BPO',
    location: 'Hyderabad',
    salary: '₹15,000 – ₹20,000/month',
    qualification: 'Any Degree',
    experience: 'Fresher',
    jobType: 'Full-time',
    postedDate: 'Sample Listing',
    isFeatured: false,
    shortDescription:
      'Handle customer queries, provide process support, and maintain accurate service records.',
  },
  {
    id: 'job-5',
    title: 'HR Recruiter',
    companyLabel: 'Sample Employer (Demo Listing)',
    industry: 'HR and Non-IT',
    location: 'Hyderabad',
    salary: '₹15,000 – ₹20,000/month',
    qualification: 'Any Degree',
    experience: '0–1 Year',
    jobType: 'Full-time',
    postedDate: 'Sample Listing',
    isFeatured: false,
    shortDescription:
      'Coordinate candidate sourcing, initial screening, and interview scheduling for non-IT roles.',
  },
]
