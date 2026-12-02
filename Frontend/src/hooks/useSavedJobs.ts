import { useContext } from 'react'
import {
  SavedJobsContext,
  type SavedJobsContextValue,
} from '../context/SavedJobsContext'

export function useSavedJobs(): SavedJobsContextValue {
  const context = useContext(SavedJobsContext)
  if (!context) {
    throw new Error('useSavedJobs must be used within a SavedJobsProvider')
  }
  return context
}
