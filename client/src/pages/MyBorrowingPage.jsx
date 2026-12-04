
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

function formatDate(value) {
  if (!value) return 'Not yet available'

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

function MyBorrowingPage() {
  const { token } = useAuth()

  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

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
      `${API_URL}/borrow-requests/mine`,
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
            : message || 'Unable to load your borrowing history.',
        )
      } finally {
        setLoading(false)
      }
    }

    loadRequests()
  }, [fetchRequests])

  const activeCount = requests.filter(
    (request) =>
      request.status === 'APPROVED' ||
      request.status === 'BORROWED' ||
      request.status === 'OVERDUE',
  ).length

  const overdueCount = requests.filter(
    (request) => request.status === 'OVERDUE',
  ).length

  const totalFines = requests.reduce(
    (total, request) => total + Number(request.fineAmount ?? 0),
    0,
  )

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#faf8f3] px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <header className="mb-10">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#879b83]">
              Your library activity
            </p>

            <h1 className="text-4xl font-bold tracking-tight text-[#28352d] md:text-5xl">
              My Borrowing
            </h1>

            <p className="mt-3 max-w-2xl leading-relaxed text-[#777d73]">
              Keep track of your borrowing requests, current loans,
              return deadlines and any outstanding fines.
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

          {loading ? (
            <div className="rounded-2xl border border-[#e8e5dc] bg-white p-10 text-center text-[#777d73]">
              Loading your borrowing history...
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
                    Active loans
                  </p>
                  <p className="mt-3 text-3xl font-bold text-[#526b55]">
                    {activeCount}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#e8e5dc] bg-white p-6">
                  <p className="text-sm text-[#777d73]">
                    Overdue loans
                  </p>
                  <p className="mt-3 text-3xl font-bold text-red-600">
                    {overdueCount}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#e8e5dc] bg-white p-6">
                  <p className="text-sm text-[#777d73]">
                    Total recorded fines
                  </p>
                  <p className="mt-3 text-2xl font-bold text-[#d18a5f]">
                    {formatFine(totalFines)}
                  </p>
                </div>
              </section>

              <section>
                <div className="mb-6">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#879b83]">
                    Your borrowing records
                  </p>

                  <h2 className="text-2xl font-bold text-[#28352d]">
                    Borrowing history
                  </h2>
                </div>

                {requests.length === 0 ? (
                  <div className="rounded-2xl border border-[#e8e5dc] bg-white px-6 py-16 text-center">
                    <h3 className="text-xl font-bold text-[#28352d]">
                      No borrowing requests yet
                    </h3>

                    <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#777d73]">
                      When you request a book from the library,
                      your borrowing activity will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {requests.map((request) => (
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
                              {request.bookTitle || request.book?.title}
                            </h3>

                            <p className="mt-1 text-sm text-[#777d73]">
                              By {request.bookAuthor || request.book?.author}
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

                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#879b83]">
                              ISBN
                            </p>
                            <p className="mt-2 text-sm font-semibold text-[#28352d]">
                              {request.book?.isbn || 'Not available'}
                            </p>
                          </div>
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

export default MyBorrowingPage
