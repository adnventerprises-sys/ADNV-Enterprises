import { useContext } from 'react'
import { JobsContext, type JobsContextValue } from '../context/JobsContext'

export function useJobs(): JobsContextValue {
  const context = useContext(JobsContext)
  if (!context) {
    throw new Error('useJobs must be used within a JobsProvider')
  }
  return context
}
