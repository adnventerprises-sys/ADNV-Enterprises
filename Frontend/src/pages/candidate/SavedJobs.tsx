import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, Bookmark, Briefcase, Trash2 } from 'lucide-react'
import { JobCard } from '../../components/jobs/JobCard'
import { Badge, Button, Card } from '../../components/ui'
import { useSavedJobs } from '../../hooks/useSavedJobs'
import { getPublicJob } from '../../services/publicJobs'
import type { Job } from '../../types/job'

export function SavedJobs() {
  const {
    savedIds,
    removeSavedJob,
    isLoading: isLoadingSavedIds,
    error: savedError,
  } = useSavedJobs()
  const [availableJobs, setAvailableJobs] = useState<Job[]>([])
  const [unavailableIds, setUnavailableIds] = useState<string[]>([])
  const [isLoadingJobs, setIsLoadingJobs] = useState(false)
  const [jobsError, setJobsError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    if (savedIds.length === 0) {
      setAvailableJobs([])
      setUnavailableIds([])
      setIsLoadingJobs(false)
      setJobsError(null)
      return
    }

    setIsLoadingJobs(true)
    setJobsError(null)
    Promise.all(
      savedIds.map(async (id) => {
        try {
          return { id, job: await getPublicJob(id) }
        } catch (requestError) {
          if (
            requestError instanceof Error &&
            'status' in requestError &&
            requestError.status === 404
          ) {
            return { id, job: null }
          }
          throw requestError
        }
      }),
    )
      .then((results) => {
        if (!active) return
        setAvailableJobs(results.flatMap((result) => (result.job ? [result.job] : [])))
        setUnavailableIds(
          results.filter((result) => !result.job).map((result) => result.id),
        )
      })
      .catch((requestError: unknown) => {
        if (active) {
          setJobsError(
            requestError instanceof Error
              ? requestError.message
              : 'Saved job details could not be loaded.',
          )
        }
      })
      .finally(() => {
        if (active) setIsLoadingJobs(false)
      })

    return () => {
      active = false
    }
  }, [savedIds])

  const handleRemove = (id: string) => {
    void removeSavedJob(id).catch(() => undefined)
  }

  const summaryCards = [
    { label: 'Total Saved Jobs', value: savedIds.length, icon: Bookmark },
    {
      label: 'Available Saved Jobs',
      value: isLoadingSavedIds || isLoadingJobs ? '—' : availableJobs.length,
      icon: Briefcase,
    },
    {
      label: 'Removed / Unavailable Jobs',
      value: isLoadingSavedIds || isLoadingJobs ? '—' : unavailableIds.length,
      icon: AlertCircle,
    },
  ] as const

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Card hoverable={false}>
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-primary">My Saved Jobs</h1>
            <p className="mt-1 text-sm text-text-secondary">
              Revisit opportunities saved to your candidate account.
            </p>
          </div>
          <Badge variant="neutral" className="shrink-0">
            Saved to your candidate account
          </Badge>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {summaryCards.map(({ label, value, icon: Icon }) => (
          <Card key={label} hoverable={false} className="flex items-center gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                {label}
              </p>
              <p className="mt-1 text-xl font-bold text-primary">{value}</p>
            </div>
          </Card>
        ))}
      </div>

      {(savedError || jobsError) && (
        <Card hoverable={false}>
          <p role="alert" className="text-sm text-error">
            {savedError ?? jobsError}
          </p>
        </Card>
      )}

      {isLoadingSavedIds || isLoadingJobs ? (
        <Card hoverable={false} className="py-12 text-center">
          <p role="status" className="text-sm text-text-secondary">
            Loading saved jobs…
          </p>
        </Card>
      ) : savedIds.length === 0 ? (
        <Card hoverable={false} className="py-14 text-center">
          <Bookmark
            className="mx-auto h-12 w-12 text-text-secondary"
            aria-hidden="true"
          />
          <h2 className="mt-4 text-xl font-bold text-primary">No Saved Jobs Yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-text-secondary">
            You haven&apos;t bookmarked any opportunities. Explore current jobs and save
            positions that match your interests.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/jobs">
              <Button variant="primary" size="md">
                Explore Jobs
              </Button>
            </Link>
            <Link to="/candidate/dashboard">
              <Button variant="outline" size="md">
                Go to Dashboard
              </Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="space-y-6">
          {availableJobs.length > 0 && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {availableJobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          )}

          {unavailableIds.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-base font-bold text-primary">
                Unavailable Saved Entries
              </h2>
              {unavailableIds.map((id) => (
                <Card
                  key={id}
                  hoverable={false}
                  className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center"
                >
                  <p className="text-sm font-semibold text-text-dark">
                    This saved job is no longer available.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleRemove(id)}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    <span>Remove</span>
                  </Button>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
