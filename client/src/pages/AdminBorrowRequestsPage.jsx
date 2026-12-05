import { useCallback, useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import Navbar from '../components/Navbar'
import { useAuth } from '../hooks/useAuth'

const API_URL = import.meta.env.VITE_API_URL

const statusStyles = {
  REQUESTED: 'bg-amber-50 text-amber-700',
  APPROVED: 'bg-blue-50 text-blue-700',
  BORROWED: 'bg-[#e9ede5] text-[#526b55]',
  RETURNED: 'bg-emerald-50 text-emerald-700',
  OVERDUE: 'bg-red-50 text-red-700',
  CANCELLED: 'bg-gray-100 text-gray-600',
}

const filters = [
  'ALL',
  'REQUESTED',
  'APPROVED',
  'BORROWED',
  'OVERDUE',
  'RETURNED',
  'CANCELLED',
]

const borrowStatusColors = {
  REQUESTED: 'bg-amber-400',
  APPROVED: 'bg-blue-400',
  BORROWED: 'bg-[#526b55]',
  RETURNED: 'bg-emerald-500',
  OVERDUE: 'bg-red-500',
  CANCELLED: 'bg-gray-400',
}

const bookingStatusColors = {
  CONFIRMED: 'bg-[#526b55]',
  COMPLETED: 'bg-blue-400',
  CANCELLED: 'bg-gray-400',
}

function asArray(value) {
  return Array.isArray(value) ? value : []
}

function formatDate(value) {
  if (!value) return 'Not available'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return 'Not available'

  return new Intl.DateTimeFormat('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Africa/Nairobi',
  }).format(date)
}

function formatFine(value) {
  const amount = Number(value ?? 0)

  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0)
}

function MetricCard({ label, value, detail, icon, accent = 'text-[#28352d]' }) {
  return (
    <article className="rounded-2xl border border-[#e8e5dc] bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-[#777d73]">{label}</p>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e9ede5] text-lg text-[#526b55]">
          {icon}
        </span>
      </div>
      <p className={`mt-4 text-3xl font-bold tracking-tight ${accent}`}>
        {value}
      </p>
      {detail && <p className="mt-2 text-xs leading-relaxed text-[#92958b]">{detail}</p>}
    </article>
  )
}

function DistributionPanel({ title, description, rows, emptyMessage }) {
  const total = rows.reduce((sum, row) => sum + row.count, 0)

  return (
    <section className="rounded-2xl border border-[#e8e5dc] bg-white p-6 shadow-sm">
      <div className="mb-6">
        <h3 className="text-lg font-bold text-[#28352d]">{title}</h3>
        <p className="mt-1 text-sm text-[#777d73]">{description}</p>
      </div>

      {total === 0 ? (
        <p className="rounded-xl bg-[#faf8f3] px-4 py-8 text-center text-sm text-[#92958b]">
          {emptyMessage}
        </p>
      ) : (
        <div className="space-y-4">
          {rows.map((row) => {
            const percentage = (row.count / total) * 100

            return (
              <div key={row.label}>
                <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                  <span className="font-medium text-[#526057]">{row.label}</span>
                  <span className="font-semibold tabular-nums text-[#28352d]">
                    {row.count}
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-[#f0efe9]">
                  <div
                    className={`h-full rounded-full transition-all ${row.color}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      )}
      <p className="mt-5 border-t border-[#efede6] pt-4 text-xs text-[#92958b]">
        {total} records represented
      </p>
    </section>
  )
}

function AdminBorrowRequestsPage() {
  const { token } = useAuth()

  const [requests, setRequests] = useState([])
  const [books, setBooks] = useState([])
  const [bookings, setBookings] = useState([])
  const [spaces, setSpaces] = useState([])
  const [filter, setFilter] = useState('ALL')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [updatingId, setUpdatingId] = useState(null)
  const [error, setError] = useState('')
  const [insightsWarning, setInsightsWarning] = useState('')
  const [success, setSuccess] = useState('')

  const api = useMemo(
    () => ({
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
    [token],
  )

  const fetchRequests = useCallback(async () => {
    const response = await axios.get(`${API_URL}/admin/borrow-requests`, api)
    setRequests(asArray(response.data))
  }, [api])

  const fetchBooks = useCallback(async () => {
    const firstResponse = await axios.get(`${API_URL}/books`, {
      ...api,
      params: { page: 1, limit: 100 },
    })

    const firstPage = asArray(firstResponse.data?.data)
    const totalPages = Math.max(1, Number(firstResponse.data?.meta?.totalPages) || 1)

    if (totalPages === 1) {
      setBooks(firstPage)
      return
    }

    const remainingPages = await Promise.all(
      Array.from({ length: totalPages - 1 }, (_, index) =>
        axios.get(`${API_URL}/books`, {
          ...api,
          params: { page: index + 2, limit: 100 },
        }),
      ),
    )

    setBooks([
      ...firstPage,
      ...remainingPages.flatMap((response) => asArray(response.data?.data)),
    ])
  }, [api])

  const fetchBookings = useCallback(async () => {
    const response = await axios.get(`${API_URL}/admin/bookings`, api)
    setBookings(asArray(response.data))
  }, [api])

  const fetchSpaces = useCallback(async () => {
    const response = await axios.get(`${API_URL}/admin/spaces`, api)
    setSpaces(asArray(response.data))
  }, [api])

  const fetchDashboardData = useCallback(async () => {
    const results = await Promise.allSettled([
      fetchRequests(),
      fetchBooks(),
      fetchBookings(),
      fetchSpaces(),
    ])

    const labels = [
      'borrowing requests',
      'book inventory',
      'study-space bookings',
      'study spaces',
    ]
    const failed = results
      .map((result, index) => (result.status === 'rejected' ? labels[index] : null))
      .filter(Boolean)

    if (failed.length > 0) {
      setInsightsWarning(
        `Some overview information could not be loaded: ${failed.join(', ')}. The borrowing-management section remains available where its data loaded successfully.`,
      )
    } else {
      setInsightsWarning('')
    }

    if (results[0].status === 'rejected') {
      const requestError = results[0].reason
      const message = requestError.response?.data?.message
      throw new Error(
        Array.isArray(message)
          ? message.join(', ')
          : message || 'Unable to load borrowing requests.',
      )
    }
  }, [fetchRequests, fetchBooks, fetchBookings, fetchSpaces])

  useEffect(() => {
    let active = true

    async function loadDashboard() {
      try {
        setError('')
        await fetchDashboardData()
      } catch (loadError) {
        if (active) setError(loadError.message || 'Unable to load the librarian dashboard.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadDashboard()

    return () => {
      active = false
    }
  }, [fetchDashboardData])

  const handleRefresh = async () => {
    setError('')
    setSuccess('')
    setRefreshing(true)

    try {
      await fetchDashboardData()
      setSuccess('Library overview and borrowing records refreshed.')
    } catch (refreshError) {
      setError(refreshError.message || 'Unable to refresh the librarian dashboard.')
    } finally {
      setRefreshing(false)
    }
  }

  const handleStatusUpdate = async (request, status) => {
    const actionLabels = {
      APPROVED: 'approve',
      CANCELLED: 'reject or cancel',
      BORROWED: 'issue',
      RETURNED: 'process the return for',
    }

    const confirmed = window.confirm(
      `Are you sure you want to ${actionLabels[status]} request #${request.id} for "${request.bookTitle}"?`,
    )

    if (!confirmed) return

    setError('')
    setSuccess('')
    setUpdatingId(request.id)

    try {
      await axios.patch(
        `${API_URL}/admin/borrow-requests/${request.id}`,
        { status },
        api,
      )

      setSuccess(
        `Request #${request.id} was successfully updated to ${status}.`,
      )

      await fetchDashboardData()
    } catch (requestError) {
      const message = requestError.response?.data?.message

      setError(
        Array.isArray(message)
          ? message.join(', ')
          : message || 'Unable to update this borrowing request.',
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const filteredRequests =
    filter === 'ALL'
      ? requests
      : requests.filter((request) => request.status === filter)

  const countByStatus = (status) =>
    requests.filter((request) => request.status === status).length

  const totalFines = requests.reduce(
    (total, request) => total + Number(request.fineAmount ?? 0),
    0,
  )

  const totalCopies = books.reduce(
    (total, book) => total + Number(book.totalCopies ?? 0),
    0,
  )

  const availableCopies = books.reduce(
    (total, book) => total + Number(book.availableCopies ?? 0),
    0,
  )

  const activeSpaces = spaces.filter((space) => space.isActive !== false).length

  const bookingCountByStatus = (status) =>
    bookings.filter((booking) => booking.status === status).length

  const borrowingDistribution = [
    { label: 'Requested', count: countByStatus('REQUESTED'), color: borrowStatusColors.REQUESTED },
    { label: 'Approved', count: countByStatus('APPROVED'), color: borrowStatusColors.APPROVED },
    { label: 'Borrowed', count: countByStatus('BORROWED'), color: borrowStatusColors.BORROWED },
    { label: 'Returned', count: countByStatus('RETURNED'), color: borrowStatusColors.RETURNED },
    { label: 'Overdue', count: countByStatus('OVERDUE'), color: borrowStatusColors.OVERDUE },
    { label: 'Cancelled', count: countByStatus('CANCELLED'), color: borrowStatusColors.CANCELLED },
  ]

  const bookingDistribution = [
    { label: 'Confirmed', count: bookingCountByStatus('CONFIRMED'), color: bookingStatusColors.CONFIRMED },
    { label: 'Completed', count: bookingCountByStatus('COMPLETED'), color: bookingStatusColors.COMPLETED },
    { label: 'Cancelled', count: bookingCountByStatus('CANCELLED'), color: bookingStatusColors.CANCELLED },
  ]

  const mostRequestedBooks = useMemo(() => {
    const grouped = new Map()

    requests.forEach((request) => {
      const title = request.bookTitle || request.book?.title || 'Untitled book'
      const author = request.bookAuthor || request.book?.author || 'Author unavailable'
      const key = `${title.toLowerCase()}::${author.toLowerCase()}`
      const current = grouped.get(key) || { title, author, count: 0 }
      current.count += 1
      grouped.set(key, current)
    })

    return [...grouped.values()]
      .sort((a, b) => b.count - a.count || a.title.localeCompare(b.title))
      .slice(0, 5)
  }, [requests])

  function renderActions(request) {
    const isUpdating = updatingId === request.id

    return (
      <div className="flex flex-wrap gap-2">
        {request.status === 'REQUESTED' && (
          <>
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => handleStatusUpdate(request, 'APPROVED')}
              className="rounded-full bg-[#526b55] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#3f5843] disabled:opacity-50"
            >
              Approve
            </button>

            <button
              type="button"
              disabled={isUpdating}
              onClick={() => handleStatusUpdate(request, 'CANCELLED')}
              className="rounded-full border border-red-200 px-4 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50"
            >
              Reject
            </button>
          </>
        )}

        {request.status === 'APPROVED' && (
          <>
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => handleStatusUpdate(request, 'BORROWED')}
              className="rounded-full bg-[#526b55] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#3f5843] disabled:opacity-50"
            >
              Issue book
            </button>

            <button
              type="button"
              disabled={isUpdating}
              onClick={() => handleStatusUpdate(request, 'CANCELLED')}
              className="rounded-full border border-red-200 px-4 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50"
            >
              Cancel approval
            </button>
          </>
        )}

        {(request.status === 'BORROWED' ||
          request.status === 'OVERDUE') && (
          <button
            type="button"
            disabled={isUpdating}
            onClick={() => handleStatusUpdate(request, 'RETURNED')}
            className="rounded-full bg-[#526b55] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#3f5843] disabled:opacity-50"
          >
            Process return
          </button>
        )}

        {isUpdating && (
          <span className="self-center text-xs text-[#777d73]">
            Updating...
          </span>
        )}

        {['RETURNED', 'CANCELLED'].includes(request.status) && (
          <span className="self-center text-xs text-[#92958b]">
            No further actions
          </span>
        )}
      </div>
    )
  }

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#faf8f3] px-6 py-12 md:py-16">
        <div className="mx-auto max-w-7xl">
          <header className="mb-10 flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#879b83]">
                Library administration
              </p>
              <h1 className="text-4xl font-bold tracking-tight text-[#28352d] md:text-5xl">
                Library Overview
              </h1>
              <p className="mt-3 max-w-2xl leading-relaxed text-[#777d73]">
                Monitor collection availability, borrowing activity and study-space
                usage from one administrative workspace.
              </p>
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading || refreshing}
              className="rounded-full border border-[#deded3] bg-white px-5 py-3 text-sm font-semibold text-[#526b55] transition hover:bg-[#e9ede5] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {refreshing ? 'Refreshing...' : '↻ Refresh overview'}
            </button>
          </header>

          {error && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {success && (
            <div
              role="status"
              className="mb-6 rounded-xl border border-[#cbd9c7] bg-[#e9ede5] p-4 text-sm text-[#526b55]"
            >
              {success}
            </div>
          )}

          {insightsWarning && !loading && (
            <div
              role="status"
              className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
            >
              {insightsWarning}
            </div>
          )}

          {loading ? (
            <div className="rounded-2xl border border-[#e8e5dc] bg-white p-12 text-center text-[#777d73]">
              Loading library overview...
            </div>
          ) : (
            <>
              <section className="mb-12">
                <div className="mb-5">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#879b83]">
                    Collection and facilities
                  </p>
                  <h2 className="text-2xl font-bold text-[#28352d]">
                    Library at a glance
                  </h2>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <MetricCard
                    label="Book titles"
                    value={books.length}
                    detail="Distinct titles in the retrieved catalogue"
                    icon="▤"
                  />
                  <MetricCard
                    label="Total book copies"
                    value={totalCopies}
                    detail={`${availableCopies} copies currently available`}
                    icon="▥"
                  />
                  <MetricCard
                    label="Study spaces"
                    value={spaces.length}
                    detail={`${activeSpaces} currently marked active`}
                    icon="⌂"
                  />
                  <MetricCard
                    label="Borrowing requests"
                    value={requests.length}
                    detail={`${countByStatus('BORROWED')} currently borrowed`}
                    icon="↗"
                  />
                </div>
              </section>

              <section className="mb-12">
                <div className="mb-5">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#879b83]">
                    Activity and usage
                  </p>
                  <h2 className="text-2xl font-bold text-[#28352d]">
                    Operational insights
                  </h2>
                </div>

                <div className="grid gap-5 lg:grid-cols-2">
                  <DistributionPanel
                    title="Borrowing request distribution"
                    description="Current status of all recorded borrowing requests."
                    rows={borrowingDistribution}
                    emptyMessage="No borrowing records are available."
                  />
                  <DistributionPanel
                    title="Study-space booking distribution"
                    description="Status breakdown of recorded study-space bookings."
                    rows={bookingDistribution}
                    emptyMessage="No study-space booking records are available."
                  />
                </div>
              </section>

              <section className="mb-12 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
                <div className="rounded-2xl border border-[#e8e5dc] bg-white p-6 shadow-sm">
                  <div className="mb-6">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#879b83]">
                      Reading demand
                    </p>
                    <h2 className="text-xl font-bold text-[#28352d]">
                      Most requested books
                    </h2>
                    <p className="mt-1 text-sm text-[#777d73]">
                      Ranked by the number of borrowing requests recorded for each title.
                    </p>
                  </div>

                  {mostRequestedBooks.length === 0 ? (
                    <p className="rounded-xl bg-[#faf8f3] px-4 py-8 text-center text-sm text-[#92958b]">
                      No borrowing requests are available to rank yet.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {mostRequestedBooks.map((book, index) => (
                        <div
                          key={`${book.title}-${book.author}`}
                          className="flex items-center gap-4 rounded-xl bg-[#faf8f3] p-4"
                        >
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e9ede5] text-sm font-bold text-[#526b55]">
                            {index + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-[#28352d]">
                              {book.title}
                            </p>
                            <p className="mt-1 truncate text-xs text-[#777d73]">
                              {book.author}
                            </p>
                          </div>
                          <span className="shrink-0 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#526b55]">
                            {book.count} {book.count === 1 ? 'request' : 'requests'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-[#e8e5dc] bg-white p-6 shadow-sm">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#879b83]">
                    Collection availability
                  </p>
                  <h2 className="text-xl font-bold text-[#28352d]">
                    Copy availability
                  </h2>
                  <p className="mt-1 text-sm text-[#777d73]">
                    Available copies compared with the full recorded collection.
                  </p>

                  <div className="mt-8">
                    <div className="mb-3 flex items-end justify-between gap-3">
                      <span className="text-3xl font-bold text-[#526b55]">
                        {totalCopies > 0
                          ? `${Math.round((availableCopies / totalCopies) * 100)}%`
                          : '—'}
                      </span>
                      <span className="text-xs text-[#92958b]">
                        availability rate
                      </span>
                    </div>
                    <div className="h-4 overflow-hidden rounded-full bg-[#f0efe9]">
                      <div
                        className="h-full rounded-full bg-[#879b83] transition-all"
                        style={{
                          width: `${totalCopies > 0 ? Math.min(100, (availableCopies / totalCopies) * 100) : 0}%`,
                        }}
                      />
                    </div>
                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <div className="rounded-xl bg-[#faf8f3] p-4">
                        <p className="text-xs text-[#777d73]">Available</p>
                        <p className="mt-1 text-2xl font-bold text-[#526b55]">
                          {availableCopies}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#faf8f3] p-4">
                        <p className="text-xs text-[#777d73]">Not available</p>
                        <p className="mt-1 text-2xl font-bold text-[#d18a5f]">
                          {Math.max(0, totalCopies - availableCopies)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              <section className="mb-12 rounded-2xl border border-[#e8e5dc] bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#879b83]">
                      Recorded fines
                    </p>
                    <p className="mt-2 text-2xl font-bold text-[#d18a5f]">
                      {formatFine(totalFines)}
                    </p>
                    <p className="mt-1 text-xs text-[#92958b]">
                      Total fines recorded across borrowing requests
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-[#777d73]">Study-space bookings</p>
                    <p className="mt-1 text-2xl font-bold text-[#28352d]">
                      {bookings.length}
                    </p>
                    <p className="mt-1 text-xs text-[#92958b]">
                      {bookingCountByStatus('CONFIRMED')} confirmed
                    </p>
                  </div>
                </div>
              </section>

              <section>
                <div className="mb-6">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#879b83]">
                    Request management
                  </p>
                  <h2 className="text-2xl font-bold text-[#28352d]">
                    All borrowing requests
                  </h2>
                  <p className="mt-2 text-sm text-[#777d73]">
                    Review patron requests, manage book issuance and process returns.
                  </p>
                </div>

                <div className="mb-6 flex flex-wrap gap-2">
                  {filters.map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setFilter(status)}
                      className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                        filter === status
                          ? 'border-[#526b55] bg-[#526b55] text-white'
                          : 'border-[#deded3] bg-white text-[#526b55] hover:bg-[#e9ede5]'
                      }`}
                    >
                      {status === 'ALL' ? 'All requests' : status}
                      {status === 'ALL'
                        ? ` (${requests.length})`
                        : ` (${countByStatus(status)})`}
                    </button>
                  ))}
                </div>

                {filteredRequests.length === 0 ? (
                  <div className="rounded-2xl border border-[#e8e5dc] bg-white p-12 text-center">
                    <h3 className="text-lg font-bold text-[#28352d]">
                      No borrowing requests found
                    </h3>
                    <p className="mt-2 text-sm text-[#777d73]">
                      There are currently no requests in this category.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {filteredRequests.map((request) => (
                      <article
                        key={request.id}
                        className="rounded-2xl border border-[#e8e5dc] bg-white p-6 shadow-sm sm:p-8"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#879b83]">
                              Request #{request.id}
                            </p>
                            <h3 className="mt-2 text-xl font-bold text-[#28352d]">
                              {request.bookTitle}
                            </h3>
                            <p className="mt-1 text-sm text-[#777d73]">
                              By {request.bookAuthor}
                            </p>
                          </div>

                          <span
                            className={`rounded-full px-4 py-2 text-xs font-bold ${
                              statusStyles[request.status] ||
                              'bg-gray-100 text-gray-600'
                            }`}
                          >
                            {request.status}
                          </span>
                        </div>

                        <div className="my-6 h-px bg-[#e8e5dc]" />

                        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#879b83]">
                              Patron
                            </p>
                            <p className="mt-2 text-sm font-semibold text-[#28352d]">
                              {request.user?.name || 'Unknown patron'}
                            </p>
                            <p className="mt-1 break-all text-sm text-[#777d73]">
                              {request.user?.email || 'No email available'}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#879b83]">
                              Request date
                            </p>
                            <p className="mt-2 text-sm font-semibold text-[#28352d]">
                              {formatDate(request.requestDate)}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#879b83]">
                              Borrowed date
                            </p>
                            <p className="mt-2 text-sm font-semibold text-[#28352d]">
                              {formatDate(request.borrowedAt)}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#879b83]">
                              Due date
                            </p>
                            <p className="mt-2 text-sm font-semibold text-[#28352d]">
                              {formatDate(request.dueDate)}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#879b83]">
                              Return date
                            </p>
                            <p className="mt-2 text-sm font-semibold text-[#28352d]">
                              {formatDate(request.returnDate)}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#879b83]">
                              Fine amount
                            </p>
                            <p className="mt-2 text-sm font-bold text-[#d18a5f]">
                              {formatFine(request.fineAmount)}
                            </p>
                          </div>
                        </div>

                        <div className="mt-6 border-t border-[#e8e5dc] pt-5">
                          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#879b83]">
                            Available actions
                          </p>
                          {renderActions(request)}
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </main>
    </>
  )
}

export default AdminBorrowRequestsPage
