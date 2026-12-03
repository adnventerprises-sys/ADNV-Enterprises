import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react'
import { Building2, Check, Loader2, PlusCircle, Search, X } from 'lucide-react'
import type { AdminJobEmployer } from '../../services/adminJobs'

export interface EmployerComboboxProps {
  id: string
  employers: AdminJobEmployer[]
  selectedEmployerId: string
  isLoading: boolean
  searchError?: string
  onSelect: (employer: AdminJobEmployer | null) => void
  onSearchQueryChange: (query: string) => void
  onRequestCreate: (initialCompanyName: string) => void
  hasError?: boolean
}

export function EmployerCombobox({
  id,
  employers,
  selectedEmployerId,
  isLoading,
  searchError,
  onSelect,
  onSearchQueryChange,
  onRequestCreate,
  hasError = false,
}: EmployerComboboxProps) {
  const listboxId = useId()
  const containerRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)

  const selectedEmployer = useMemo(
    () => employers.find((employer) => employer.id === selectedEmployerId) ?? null,
    [employers, selectedEmployerId],
  )

  const [inputValue, setInputValue] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(-1)
  const isUserTypingRef = useRef(false)

  useEffect(() => {
    if (selectedEmployer) {
      setInputValue(selectedEmployer.companyName)
      isUserTypingRef.current = false
    } else if (!selectedEmployerId && !isUserTypingRef.current) {
      setInputValue('')
    }
  }, [selectedEmployer, selectedEmployerId])

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
        setHighlightedIndex(-1)
      }
    }
    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [])

  const filteredEmployers = useMemo(() => {
    const query = inputValue.trim().toLowerCase()
    if (!query || (selectedEmployer && query === selectedEmployer.companyName.toLowerCase())) {
      return employers
    }
    return employers.filter((employer) =>
      employer.companyName.toLowerCase().includes(query),
    )
  }, [employers, inputValue, selectedEmployer])

  const trimmedQuery = inputValue.trim()
  const hasExactMatch = useMemo(
    () =>
      trimmedQuery.length > 0 &&
      employers.some(
        (employer) =>
          employer.companyName.toLowerCase() === trimmedQuery.toLowerCase(),
      ),
    [employers, trimmedQuery],
  )

  // Always allow creating a new employer from the dropdown (especially when no exact match exists).
  const showCreateOption = !isLoading
  const totalOptionsCount = filteredEmployers.length + (showCreateOption ? 1 : 0)

  const selectEmployer = (employer: AdminJobEmployer) => {
    onSelect(employer)
    setInputValue(employer.companyName)
    onSearchQueryChange('')
    setIsOpen(false)
    setHighlightedIndex(-1)
  }

  const clearSelection = () => {
    isUserTypingRef.current = false
    onSelect(null)
    setInputValue('')
    onSearchQueryChange('')
    setIsOpen(true)
    setHighlightedIndex(0)
    inputRef.current?.focus()
  }

  const openCreateModal = () => {
    setIsOpen(false)
    setHighlightedIndex(-1)
    onRequestCreate(trimmedQuery)
  }

  const handleInputChange = (nextValue: string) => {
    isUserTypingRef.current = true
    setInputValue(nextValue)
    setIsOpen(true)
    setHighlightedIndex(0)

    if (
      selectedEmployer &&
      nextValue.trim().toLowerCase() !== selectedEmployer.companyName.toLowerCase()
    ) {
      onSelect(null)
    }
    onSearchQueryChange(nextValue)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      event.preventDefault()
      setIsOpen(true)
      setHighlightedIndex(0)
      return
    }

    if (!isOpen) return

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (totalOptionsCount === 0) return
      setHighlightedIndex((current) => (current + 1) % totalOptionsCount)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (totalOptionsCount === 0) return
      setHighlightedIndex((current) =>
        current <= 0 ? totalOptionsCount - 1 : current - 1,
      )
    } else if (event.key === 'Enter') {
      if (highlightedIndex >= 0 && highlightedIndex < filteredEmployers.length) {
        event.preventDefault()
        selectEmployer(filteredEmployers[highlightedIndex])
      } else if (
        showCreateOption &&
        highlightedIndex === filteredEmployers.length
      ) {
        event.preventDefault()
        openCreateModal()
      }
    } else if (event.key === 'Escape') {
      event.preventDefault()
      setIsOpen(false)
      setHighlightedIndex(-1)
    }
  }

  const activeOptionId =
    isOpen && highlightedIndex >= 0
      ? highlightedIndex < filteredEmployers.length
        ? `${listboxId}-option-${filteredEmployers[highlightedIndex].id}`
        : `${listboxId}-option-create`
      : undefined

  return (
    <div ref={containerRef} className="relative mt-1.5">
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-activedescendant={activeOptionId}
          aria-invalid={hasError}
          autoComplete="off"
          value={inputValue}
          placeholder="Type to search company name..."
          onFocus={() => {
            setIsOpen(true)
            setHighlightedIndex(filteredEmployers.length > 0 ? 0 : -1)
          }}
          onChange={(event) => handleInputChange(event.target.value)}
          onKeyDown={handleKeyDown}
          className={`h-10 w-full rounded-lg border bg-surface pl-9 pr-10 text-sm text-text-dark placeholder:text-text-secondary focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20 ${
            hasError ? 'border-error' : 'border-border'
          }`}
        />
        <div className="absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center gap-1">
          {isLoading && (
            <Loader2
              className="h-4 w-4 animate-spin text-text-secondary"
              aria-label="Searching companies"
            />
          )}
          {(inputValue || selectedEmployer) && !isLoading && (
            <button
              type="button"
              onClick={clearSelection}
              aria-label="Clear selected company"
              className="rounded p-0.5 text-text-secondary hover:bg-background hover:text-text-dark"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {selectedEmployer && (
        <div className="mt-1.5 flex items-center justify-between gap-2 rounded-md border border-secondary/30 bg-secondary/5 px-2.5 py-1.5 text-xs text-primary">
          <span className="flex items-center gap-1.5 font-medium">
            <Building2 className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
            Selected company: <strong>{selectedEmployer.companyName}</strong>
            {selectedEmployer.companyLocation ? ` (${selectedEmployer.companyLocation})` : ''}
          </span>
          <button
            type="button"
            onClick={clearSelection}
            className="font-semibold text-secondary hover:underline"
          >
            Change
          </button>
        </div>
      )}

      {isOpen && (
        <div
          id={listboxId}
          role="listbox"
          aria-label="Active employer companies"
          className="absolute z-30 mt-1 max-h-64 w-full overflow-y-auto rounded-lg border border-border bg-surface py-1 shadow-lg"
        >
          {isLoading && (
            <div className="flex items-center gap-2 px-3 py-2.5 text-xs text-text-secondary">
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              <span>Searching active companies…</span>
            </div>
          )}

          {!isLoading && searchError && (
            <div className="px-3 py-2 text-xs text-error">{searchError}</div>
          )}

          {!isLoading && !searchError && filteredEmployers.length === 0 && (
            <div className="px-3 py-2 text-xs text-text-secondary">
              {trimmedQuery
                ? `No active companies found matching "${trimmedQuery}".`
                : 'No active employer companies found.'}
            </div>
          )}

          {!isLoading &&
            filteredEmployers.map((employer, index) => {
              const isSelected = employer.id === selectedEmployerId
              const isHighlighted = index === highlightedIndex
              return (
                <button
                  key={employer.id}
                  id={`${listboxId}-option-${employer.id}`}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  onMouseDown={(event) => {
                    event.preventDefault()
                    selectEmployer(employer)
                  }}
                  className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm transition-colors ${
                    isHighlighted
                      ? 'bg-secondary/10 text-primary'
                      : 'text-text-dark hover:bg-background'
                  }`}
                >
                  <div>
                    <p className="font-medium">{employer.companyName}</p>
                    {(employer.companyLocation || employer.industry) && (
                      <p className="text-xs text-text-secondary">
                        {[employer.companyLocation, employer.industry]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    )}
                  </div>
                  {isSelected && (
                    <Check className="h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
                  )}
                </button>
              )
            })}

          {showCreateOption && (
            <div className="border-t border-border pt-1">
              <button
                id={`${listboxId}-option-create`}
                type="button"
                role="option"
                aria-selected={false}
                onMouseEnter={() => setHighlightedIndex(filteredEmployers.length)}
                onMouseDown={(event) => {
                  event.preventDefault()
                  openCreateModal()
                }}
                className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm font-semibold text-secondary transition-colors ${
                  highlightedIndex === filteredEmployers.length
                    ? 'bg-secondary/10'
                    : 'hover:bg-background'
                }`}
              >
                <PlusCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {trimmedQuery && !hasExactMatch
                    ? `Create Company Profile "${trimmedQuery}"`
                    : 'Add New Employer'}
                </span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
