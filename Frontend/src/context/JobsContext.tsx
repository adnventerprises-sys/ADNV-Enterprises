import {
  createContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { listPublicJobs } from '../services/publicJobs'
import type { Job } from '../types/job'

export interface JobsContextValue {
  jobs: Job[]
  isLoading: boolean
  error: string | null
}

export const JobsContext = createContext<JobsContextValue | undefined>(undefined)

export function JobsProvider({ children }: { children: ReactNode }) {
  const [jobs, setJobs] = useState<Job[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isActive = true
    listPublicJobs({ page: 1, pageSize: 50, sortBy: 'featured' })
      .then((response) => {
        if (isActive) setJobs(response.jobs)
      })
      .catch((requestError: unknown) => {
        if (isActive) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : 'Job opportunities could not be loaded.',
          )
        }
      })
      .finally(() => {
        if (isActive) setIsLoading(false)
      })

    return () => {
      isActive = false
    }
  }, [])

  return (
    <JobsContext.Provider value={{ jobs, isLoading, error }}>
      {children}
    </JobsContext.Provider>
  )
}
