import { Card } from '../ui'

export interface CatalogStateProps {
  isLoading: boolean
  error?: string
  emptyMessage: string
}

export function CatalogState({ isLoading, error, emptyMessage }: CatalogStateProps) {
  if (!isLoading && !error) {
    return (
      <Card className="p-8 text-center">
        <p className="text-sm text-text-secondary">{emptyMessage}</p>
      </Card>
    )
  }

  return (
    <Card
      role={error ? 'alert' : 'status'}
      className={`p-8 text-center text-sm ${error ? 'text-error' : 'text-text-secondary'}`}
    >
      {error ?? 'Loading catalog...'}
    </Card>
  )
}
