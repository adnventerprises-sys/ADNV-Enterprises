import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Building2, MapPin, Search } from 'lucide-react'
import { Button } from '../ui'

const INDUSTRY_OPTIONS = [
  'Pharmaceutical',
  'Chemical',
  'Manufacturing',
  'BPO',
  'HR and Non-IT',
  'Other',
] as const

export function JobSearchBar() {
  const navigate = useNavigate()
  const [keyword, setKeyword] = useState('')
  const [industry, setIndustry] = useState('')
  const [location, setLocation] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const params = new URLSearchParams()
    if (keyword.trim()) params.set('q', keyword.trim())
    if (industry) params.set('industry', industry)
    if (location.trim()) params.set('location', location.trim())

    const queryString = params.toString()
    navigate(queryString ? `/jobs?${queryString}` : '/jobs')
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-8 rounded-2xl border border-border bg-surface p-3.5 shadow-lg sm:p-4"
      aria-label="Job search"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
        {/* Keyword Input */}
        <div className="relative lg:col-span-4">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
            aria-hidden="true"
          />
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Job title or keyword"
            aria-label="Job title or keyword"
            className="h-11 w-full rounded-lg border border-border bg-background/50 pl-9 pr-3 text-sm text-text-dark placeholder:text-text-secondary focus:border-secondary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-secondary/20"
          />
        </div>

        {/* Industry Select */}
        <div className="relative lg:col-span-3">
          <Building2
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
            aria-hidden="true"
          />
          <select
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            aria-label="Industry"
            className="h-11 w-full appearance-none rounded-lg border border-border bg-background/50 pl-9 pr-8 text-sm text-text-dark focus:border-secondary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-secondary/20"
          >
            <option value="">All Industries</option>
            {INDUSTRY_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        {/* Location Input */}
        <div className="relative lg:col-span-3">
          <MapPin
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary"
            aria-hidden="true"
          />
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Location (e.g. Hyderabad)"
            aria-label="Location"
            className="h-11 w-full rounded-lg border border-border bg-background/50 pl-9 pr-3 text-sm text-text-dark placeholder:text-text-secondary focus:border-secondary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-secondary/20"
          />
        </div>

        {/* Submit Button */}
        <div className="sm:col-span-2 lg:col-span-2">
          <Button type="submit" variant="primary" size="md" className="h-11 w-full">
            Search Jobs
          </Button>
        </div>
      </div>
    </form>
  )
}
