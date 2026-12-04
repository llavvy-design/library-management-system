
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

function AdminBorrowRequestsPage() {
  const { token } = useAuth()

  const [requests, setRequests] = useState([])
  const [filter, setFilter] = useState('ALL')
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState(null)
  const [error, setError] = useState('')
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
    const response = await axios.get(
      `${API_URL}/admin/borrow-requests`,
      api,
    )

    setRequests(response.data)
  }, [api])

  useEffect(() => {
    async function loadRequests() {
      try {
        setError('')
        await fetchRequests()
      } catch (requestError) {
        const message = requestError.response?.data?.message

        setError(
          Array.isArray(message)
            ? message.join(', ')
            : message || 'Unable to load borrowing requests.',
        )
      } finally {
        setLoading(false)
      }
    }

    loadRequests()
  }, [fetchRequests])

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

      await fetchRequests()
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

      <main className="min-h-screen bg-[#faf8f3] px-6 py-16">
        <div className="mx-auto max-w-7xl">
          <header className="mb-10">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#879b83]">
              Library administration
            </p>

            <h1 className="text-4xl font-bold tracking-tight text-[#28352d] md:text-5xl">
              Borrowing Management
            </h1>

            <p className="mt-3 max-w-2xl leading-relaxed text-[#777d73]">
              Review patron requests, manage book issuance, process
              returns and monitor overdue borrowing records.
            </p>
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

          {loading ? (
            <div className="rounded-2xl border border-[#e8e5dc] bg-white p-12 text-center text-[#777d73]">
              Loading borrowing requests...
            </div>
          ) : (
            <>
              <section className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-[#e8e5dc] bg-white p-6">
                  <p className="text-sm text-[#777d73]">
                    Total requests
                  </p>
                  <p className="mt-3 text-3xl font-bold text-[#28352d]">
                    {requests.length}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#e8e5dc] bg-white p-6">
                  <p className="text-sm text-[#777d73]">
                    Awaiting approval
                  </p>
                  <p className="mt-3 text-3xl font-bold text-amber-600">
                    {countByStatus('REQUESTED')}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#e8e5dc] bg-white p-6">
                  <p className="text-sm text-[#777d73]">
                    Currently borrowed
                  </p>
                  <p className="mt-3 text-3xl font-bold text-[#526b55]">
                    {countByStatus('BORROWED')}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#e8e5dc] bg-white p-6">
                  <p className="text-sm text-[#777d73]">
                    Overdue requests
                  </p>
                  <p className="mt-3 text-3xl font-bold text-red-600">
                    {countByStatus('OVERDUE')}
                  </p>
                </div>
              </section>

              <section className="mb-8 rounded-2xl border border-[#e8e5dc] bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#879b83]">
                      Recorded fines
                    </p>
                    <p className="mt-2 text-2xl font-bold text-[#d18a5f]">
                      {formatFine(totalFines)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={async () => {
                      setError('')
                      setSuccess('')

                      try {
                        await fetchRequests()
                        setSuccess('Borrowing requests refreshed.')
                      } catch (requestError) {
                        setError(
                          requestError.response?.data?.message ||
                            'Unable to refresh borrowing requests.',
                        )
                      }
                    }}
                    className="rounded-full border border-[#deded3] px-5 py-2.5 text-sm font-semibold text-[#526b55] transition hover:bg-[#e9ede5]"
                  >
                    Refresh requests
                  </button>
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
