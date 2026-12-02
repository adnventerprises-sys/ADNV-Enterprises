import { useEffect, useState } from 'react'
import {
  getPublicIndustries,
  getPublicServices,
  type PublicIndustryRecord,
  type PublicServiceRecord,
} from '../services/publicCatalog'

interface PublicCatalogState<T> {
  items: T[]
  isLoading: boolean
  error?: string
}

function usePublicList<T>(
  load: (signal?: AbortSignal) => Promise<T[]>,
): PublicCatalogState<T> {
  const [items, setItems] = useState<T[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string>()

  useEffect(() => {
    const controller = new AbortController()
    setIsLoading(true)
    setError(undefined)

    void load(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setItems(result)
      })
      .catch((loadError: unknown) => {
        if (controller.signal.aborted) return
        setError(
          loadError instanceof Error
            ? loadError.message
            : 'Unable to load this catalog.',
        )
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [load])

  return { items, isLoading, error }
}

export function usePublicServices(): PublicCatalogState<PublicServiceRecord> {
  return usePublicList(getPublicServices)
}

export function usePublicIndustries(): PublicCatalogState<PublicIndustryRecord> {
  return usePublicList(getPublicIndustries)
}
