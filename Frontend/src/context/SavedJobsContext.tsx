import {
  createContext,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { ApiError, getCandidateToken } from '../services/api'
import {
  addCandidateSavedJob,
  deleteCandidateSavedJob,
  getCandidateSavedJobs,
} from '../services/publicJobs'

const STORAGE_KEY = 'adnv_saved_job_ids'
const AUTH_CHANGE_EVENT = 'adnv:candidate-auth-change'

export interface SavedJobsContextValue {
  savedIds: string[]
  isSaved: (jobId: string) => boolean
  toggleSaveJob: (jobId: string) => Promise<void>
  removeSavedJob: (jobId: string) => Promise<void>
  isLoading: boolean
  error: string | null
  clearError: () => void
}

export const SavedJobsContext = createContext<SavedJobsContextValue | undefined>(
  undefined,
)

function loadSavedIds(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return Array.from(
      new Set(parsed.filter((item): item is string => typeof item === 'string')),
    )
  } catch {
    return []
  }
}

function messageFromError(error: unknown): string {
  return error instanceof ApiError || error instanceof Error
    ? error.message
    : 'Saved jobs could not be updated.'
}

export function SavedJobsProvider({ children }: { children: ReactNode }) {
  const [savedIds, setSavedIds] = useState<string[]>(() => loadSavedIds())
  const [isLoading, setIsLoading] = useState(() => Boolean(getCandidateToken()))
  const [error, setError] = useState<string | null>(null)

  const syncSavedJobs = useCallback(async () => {
    const token = getCandidateToken()
    if (!token) {
      setSavedIds(loadSavedIds())
      setError(null)
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError(null)
    try {
      setSavedIds(await getCandidateSavedJobs())
    } catch (requestError) {
      setError(messageFromError(requestError))
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void syncSavedJobs()
    window.addEventListener(AUTH_CHANGE_EVENT, syncSavedJobs)
    return () => window.removeEventListener(AUTH_CHANGE_EVENT, syncSavedJobs)
  }, [syncSavedJobs])

  useEffect(() => {
    if (!getCandidateToken()) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedIds))
      } catch {
        setError('Saved jobs could not be stored in this browser.')
      }
    }
  }, [savedIds])

  const isSaved = useCallback(
    (jobId: string) => savedIds.includes(jobId),
    [savedIds],
  )

  const toggleSaveJob = useCallback(
    async (jobId: string) => {
      setError(null)
      if (!getCandidateToken()) {
        setSavedIds((current) =>
          current.includes(jobId)
            ? current.filter((id) => id !== jobId)
            : [...current, jobId],
        )
        return
      }

      try {
        if (savedIds.includes(jobId)) {
          await deleteCandidateSavedJob(jobId)
          setSavedIds((current) => current.filter((id) => id !== jobId))
        } else {
          await addCandidateSavedJob(jobId)
          setSavedIds((current) => [...new Set([...current, jobId])])
        }
      } catch (requestError) {
        setError(messageFromError(requestError))
        throw requestError
      }
    },
    [savedIds],
  )

  const removeSavedJob = useCallback(
    async (jobId: string) => {
      setError(null)
      if (getCandidateToken()) {
        try {
          await deleteCandidateSavedJob(jobId)
        } catch (requestError) {
          setError(messageFromError(requestError))
          throw requestError
        }
      }
      setSavedIds((current) => current.filter((id) => id !== jobId))
    },
    [],
  )

  return (
    <SavedJobsContext.Provider
      value={{
        savedIds,
        isSaved,
        toggleSaveJob,
        removeSavedJob,
        isLoading,
        error,
        clearError: () => setError(null),
      }}
    >
      {children}
    </SavedJobsContext.Provider>
  )
}
