
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import axios from 'axios'
import Navbar from '../components/Navbar'
import { useReadingList } from '../hooks/useReadingList'
import { useAuth } from '../hooks/useAuth'

const API_URL = import.meta.env.VITE_API_URL

function BookDetail() {
  const { id } = useParams()
  const { readingList, dispatch } = useReadingList()
  const { token, isAuthenticated, user } = useAuth()

  const [book, setBook] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [requestError, setRequestError] = useState('')
  const [requestSuccess, setRequestSuccess] = useState('')
  const [requestSubmitting, setRequestSubmitting] = useState(false)
  const [requestSubmitted, setRequestSubmitted] = useState(false)

  const isSaved = book
    ? readingList.some((savedBook) => savedBook.id === book.id)
    : false

  const handleReadingListToggle = () => {
    if (!book) return

    dispatch({
      type: isSaved ? 'REMOVE_BOOK' : 'ADD_BOOK',
      payload: isSaved ? book.id : book,
    })
  }

  const handleBorrowRequest = async () => {
    if (!book || !token || requestSubmitting || requestSubmitted) return

    setRequestError('')
    setRequestSuccess('')
    setRequestSubmitting(true)

    try {
      const response = await axios.post(
        `${API_URL}/borrow-requests`,
        {
          bookId: Number(book.id),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      )

      setRequestSubmitted(true)
      setRequestSuccess(
        `Your request for "${book.title}" was submitted successfully. Request ID: ${response.data.id}.`,
      )
    } catch (requestError) {
      const message = requestError.response?.data?.message

      setRequestError(
        Array.isArray(message)
          ? message.join(', ')
          : message || 'Unable to submit your borrowing request. Please try again.',
      )
    } finally {
      setRequestSubmitting(false)
    }
  }

  useEffect(() => {
    const controller = new AbortController()

    async function fetchBook() {
      setLoading(true)
      setError('')
      setBook(null)
      setRequestError('')
      setRequestSuccess('')
      setRequestSubmitted(false)

      try {
        const response = await axios.get(
          `${API_URL}/books/${id}`,
          {
            signal: controller.signal,
          },
        )

        setBook(response.data)
      } catch (error) {
        if (axios.isCancel(error)) {
          return
        }

        const message = error.response?.data?.message

        setError(
          Array.isArray(message)
            ? message.join(', ')
            : message || 'Unable to load this book. Please try again.',
        )
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    fetchBook()

    return () => controller.abort()
  }, [id])

  if (loading) {
    return (
      <>
        <Navbar />

        <main className="min-h-screen bg-[#faf8f3] px-6 py-16">
          <div className="mx-auto max-w-5xl animate-pulse">
            <div className="mb-10 h-5 w-36 rounded bg-[#e9ede5]" />

            <div className="grid gap-12 md:grid-cols-[320px_1fr]">
              <div className="h-96 rounded-2xl bg-[#e9ede5]" />

              <div className="space-y-5">
                <div className="h-10 w-3/4 rounded bg-[#e9ede5]" />
                <div className="h-5 w-1/2 rounded bg-[#e9ede5]" />
                <div className="h-28 rounded bg-[#e9ede5]" />
              </div>
            </div>
          </div>
        </main>
      </>
    )
  }

  if (error || !book) {
    return (
      <>
        <Navbar />

        <main className="flex min-h-screen items-center justify-center bg-[#faf8f3] px-6">
          <div className="max-w-lg rounded-2xl border border-[#e8e5dc] bg-white p-10 text-center shadow-sm">
            <h1 className="text-2xl font-bold text-[#28352d]">
              Book unavailable
            </h1>

            <p className="mt-3 text-[#777d73]">
              {error || 'We could not find the requested book.'}
            </p>

            <Link
              to="/"
              className="mt-6 inline-block rounded-xl bg-[#526b55] px-6 py-3 font-semibold text-white transition hover:bg-[#3f5843]"
            >
              Return to catalogue
            </Link>
          </div>
        </main>
      </>
    )
  }

  const isAvailable = book.availableCopies > 0
  const isPatron = isAuthenticated && user?.role === 'PATRON'

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#faf8f3]">
        <section className="mx-auto max-w-6xl px-6 py-12 md:py-20">
          <Link
            to="/"
            className="mb-10 inline-flex items-center gap-2 text-sm font-semibold text-[#526b55] transition hover:text-[#d99a70]"
          >
            ← Back to catalogue
          </Link>

          <div className="grid gap-12 md:grid-cols-[320px_1fr] md:gap-16">
            <div className="flex min-h-[420px] items-center justify-center rounded-3xl bg-[#e9ede5] p-10">
              <div className="flex h-80 w-56 flex-col justify-between rounded-r-xl bg-[#879b83] p-7 text-white shadow-2xl shadow-[#526b55]/20">
                <span className="text-xs font-semibold uppercase tracking-[0.2em]">
                  Library Collection
                </span>

                <div>
                  <h2 className="text-2xl font-bold leading-tight">
                    {book.title}
                  </h2>

                  <p className="mt-3 text-sm text-white/85">
                    {book.author}
                  </p>
                </div>

                <span className="text-xs font-medium uppercase tracking-wider text-white/70">
                  The Reading Room
                </span>
              </div>
            </div>

            <div className="py-2">
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#879b83]">
                Book details
              </p>

              <span className="inline-block rounded-full bg-[#e9ede5] px-4 py-2 text-xs font-semibold text-[#526b55]">
                {book.genre?.name ?? 'General'}
              </span>

              <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight text-[#28352d] md:text-5xl">
                {book.title}
              </h1>

              <p className="mt-4 text-lg text-[#777d73]">
                Written by{' '}
                <span className="font-semibold text-[#526b55]">
                  {book.author}
                </span>
              </p>

              <div className="my-9 h-px bg-[#e8e5dc]" />

              <h2 className="mb-5 text-xl font-bold text-[#28352d]">
                About this edition
              </h2>

              <div className="space-y-5">
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-sm text-[#777d73]">ISBN</span>
                  <span className="text-sm font-semibold text-[#28352d]">
                    {book.isbn}
                  </span>
                </div>

                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-sm text-[#777d73]">Genre</span>
                  <span className="text-sm font-semibold text-[#28352d]">
                    {book.genre?.name ?? 'General'}
                  </span>
                </div>

                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-sm text-[#777d73]">Total copies</span>
                  <span className="text-sm font-semibold text-[#28352d]">
                    {book.totalCopies}
                  </span>
                </div>

                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-sm text-[#777d73]">Available copies</span>
                  <span className="text-sm font-semibold text-[#28352d]">
                    {book.availableCopies}
                  </span>
                </div>
              </div>

              <div className="mt-9 rounded-2xl border border-[#e8e5dc] bg-white p-6">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-[#28352d]">
                      Availability
                    </p>

                    <p className="mt-1 text-sm text-[#777d73]">
                      {book.availableCopies} of {book.totalCopies} copies available
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-4 py-2 text-xs font-semibold ${
                      isAvailable
                        ? 'bg-[#e9ede5] text-[#526b55]'
                        : 'bg-red-50 text-red-700'
                    }`}
                  >
                    {isAvailable ? 'Available' : 'Unavailable'}
                  </span>
                </div>

                {requestError && (
                  <div
                    role="alert"
                    className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                  >
                    {requestError}
                  </div>
                )}

                {requestSuccess && (
                  <div
                    role="status"
                    className="mt-5 rounded-xl border border-[#cbd9c7] bg-[#e9ede5] p-4 text-sm text-[#526b55]"
                  >
                    {requestSuccess}

                    <Link
                      to="/my-borrowing"
                      className="mt-2 block font-bold underline"
                    >
                      View my borrowing requests
                    </Link>
                  </div>
                )}

                {isPatron && (
                  <button
                    type="button"
                    onClick={handleBorrowRequest}
                    disabled={
                      !isAvailable ||
                      requestSubmitting ||
                      requestSubmitted
                    }
                    className="mt-6 w-full rounded-xl bg-[#526b55] px-5 py-3.5 font-semibold text-white transition hover:bg-[#3f5843] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {requestSubmitting
                      ? 'Submitting request...'
                      : requestSubmitted
                        ? 'Request submitted'
                        : isAvailable
                          ? 'Request to Borrow'
                          : 'Currently unavailable'}
                  </button>
                )}

                {!isAuthenticated && (
                  <Link
                    to="/login"
                    className="mt-6 block w-full rounded-xl bg-[#526b55] px-5 py-3.5 text-center font-semibold text-white transition hover:bg-[#3f5843]"
                  >
                    Sign in to request this book
                  </Link>
                )}

                {isAuthenticated && !isPatron && (
                  <p className="mt-5 text-sm text-[#777d73]">
                    Borrowing requests are available to patron accounts.
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleReadingListToggle}
                  aria-pressed={isSaved}
                  className={`mt-4 w-full rounded-xl border px-5 py-3 font-semibold transition ${
                    isSaved
                      ? 'border-[#879b83] bg-[#e9ede5] text-[#526b55] hover:bg-[#dfe8dc]'
                      : 'border-[#526b55] bg-white text-[#526b55] hover:bg-[#e9ede5]'
                  }`}
                >
                  {isSaved
                    ? '✓ Saved to reading list — Remove'
                    : '+ Add to reading list'}
                </button>
              </div>
            </div>
          </div>
        </section>

        <footer className="border-t border-[#e8e5dc] bg-white px-6 py-8">
          <p className="text-center text-sm text-[#777d73]">
            The Reading Room · A little space for your next great read.
          </p>
        </footer>
      </main>
    </>
  )
}

export default BookDetail
