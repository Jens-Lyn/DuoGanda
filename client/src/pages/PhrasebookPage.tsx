import { useCallback, useEffect, useRef, useState } from 'react'

import { useNavigate } from 'react-router-dom'

import type {
  PhrasebookResponse,
  UnitFilter,
} from '@shared/index'

import { fetchApi } from '../lib/api'

import { WordCard } from '../components/WordCard'

const STRENGTH_FILTERS = [
  { value: '', label: 'All levels' },
  { value: 'low', label: 'Learning (0-2)' },
  { value: 'medium', label: 'Strong (3-4)' },
  { value: 'high', label: 'Mastered (5)' },
]

export default function PhrasebookPage() {
  const navigate = useNavigate()
  const [data, setData] = useState<PhrasebookResponse | null>(null)
  const [units, setUnits] = useState<UnitFilter[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [unitFilter, setUnitFilter] = useState('')
  const [strengthFilter, setStrengthFilter] = useState('')
  const [page, setPage] = useState(1)

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Debounce search input
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      setDebouncedSearch(search)
      setPage(1)
    }, 300)
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [search])

  // Fetch units for filter dropdown
  useEffect(() => {
    fetchApi<UnitFilter[]>('/words/filters')
      .then(setUnits)
      .catch(() => {})
  }, [])

  // Fetch words
  const fetchWords = useCallback(() => {
    setLoading(true)
    const params = new URLSearchParams()
    if (debouncedSearch) params.set('search', debouncedSearch)
    if (unitFilter) params.set('unit', unitFilter)
    if (strengthFilter) params.set('strength', strengthFilter)
    params.set('page', String(page))
    params.set('limit', '20')

    fetchApi<PhrasebookResponse>(`/words?${params.toString()}`)
      .then(setData)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [debouncedSearch, unitFilter, strengthFilter, page])

  useEffect(fetchWords, [fetchWords])

  const hasFilters = debouncedSearch || unitFilter || strengthFilter

  return (
    <div className="min-h-screen bg-uganda-white">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b-2 border-uganda-black bg-uganda-white px-4 py-3">
        <div className="mx-auto flex max-w-2xl items-center gap-3">
          <button onClick={() => navigate('/')} className="text-2xl text-uganda-grey">
            ←
          </button>
          <h1 className="text-xl font-bold text-uganda-black">Phrasebook</h1>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-4">
        {/* Search bar */}
        <div className="relative mb-3">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-uganda-grey">🔍</span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Luganda or English..."
            className="w-full rounded-xl border-2 border-uganda-light-grey bg-uganda-white py-3 pl-10 pr-10 text-uganda-black outline-none focus:border-uganda-yellow"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-uganda-grey"
            >
              ✕
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="mb-4 flex gap-2">
          <select
            value={unitFilter}
            onChange={(e) => {
              setUnitFilter(e.target.value)
              setPage(1)
            }}
            className="flex-1 rounded-lg border-2 border-uganda-light-grey bg-uganda-white px-3 py-2 text-sm text-uganda-black outline-none focus:border-uganda-yellow"
          >
            <option value="">All Units</option>
            {units.map((u) => (
              <option key={u.slug} value={u.slug}>
                {u.title}
              </option>
            ))}
          </select>
          <select
            value={strengthFilter}
            onChange={(e) => {
              setStrengthFilter(e.target.value)
              setPage(1)
            }}
            className="flex-1 rounded-lg border-2 border-uganda-light-grey bg-uganda-white px-3 py-2 text-sm text-uganda-black outline-none focus:border-uganda-yellow"
          >
            {STRENGTH_FILTERS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
        </div>

        {/* Results count */}
        {data && (
          <p className="mb-3 text-sm text-uganda-grey">
            {data.total === 0
              ? hasFilters
                ? 'No words match your filters'
                : 'No words learned yet'
              : `${data.total} ${data.total === 1 ? 'word' : 'words'}${
                  debouncedSearch ? ` for "${debouncedSearch}"` : ''
                }`}
          </p>
        )}

        {/* Word list */}
        {loading ? (
          <div className="py-8 text-center">
            <p className="text-uganda-grey">Loading...</p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border-2 border-uganda-red p-6 text-center">
            <p className="mb-2 font-bold text-uganda-red">Error</p>
            <p className="text-sm text-uganda-grey">{error}</p>
          </div>
        ) : data && data.words.length > 0 ? (
          <div className="flex flex-col gap-2">
            {data.words.map((word) => (
              <WordCard key={word.id} word={word} />
            ))}
          </div>
        ) : (
          <div className="py-12 text-center">
            <p className="text-4xl">{hasFilters ? '🔍' : '🌱'}</p>
            <p className="mt-2 font-bold text-uganda-black">
              {hasFilters ? 'No matches found' : 'No words yet'}
            </p>
            <p className="mt-1 text-sm text-uganda-grey">
              {hasFilters
                ? 'Try a different search or filter.'
                : 'Complete lessons to build your phrasebook.'}
            </p>
            {!hasFilters && (
              <button
                onClick={() => navigate('/')}
                className="mt-4 rounded-xl bg-uganda-red px-6 py-2 font-bold text-white"
              >
                Start Learning
              </button>
            )}
          </div>
        )}

        {/* Pagination */}
        {data && data.total > data.limit && (
          <div className="mt-4 flex items-center justify-center gap-4">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className={`rounded-lg px-4 py-2 text-sm font-bold ${
                page === 1
                  ? 'cursor-not-allowed bg-uganda-light-grey text-uganda-grey'
                  : 'bg-uganda-black text-white'
              }`}
            >
              ← Prev
            </button>
            <span className="text-sm text-uganda-grey">
              Page {page} of {Math.ceil(data.total / data.limit)}
            </span>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={!data.hasMore}
              className={`rounded-lg px-4 py-2 text-sm font-bold ${
                !data.hasMore
                  ? 'cursor-not-allowed bg-uganda-light-grey text-uganda-grey'
                  : 'bg-uganda-black text-white'
              }`}
            >
              Next →
            </button>
          </div>
        )}
      </main>
    </div>
  )
}
