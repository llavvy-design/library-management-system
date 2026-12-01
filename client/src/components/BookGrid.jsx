import { useEffect, useState } from 'react'
import axios from 'axios'
import BookCard from './BookCard'

function BookGrid({ search, genreId }) {
  const [books, setBooks] = useState([])
  const [meta, setMeta] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)

  const limit = 9

  useEffect(() => {
    setPage(1)
  }, [search, genreId])

  useEffect(() => {
    const controller = new AbortController()

    async function fetchBooks() {
      setLoading(true)
      setError('')

      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/books`,
          {
            params: {
              ...(genreId ? { genreId } : {}),
              ...(search ? { search } : {}),
              page,
              limit,
            },
            signal: controller.signal,
          },
        )

        setBooks(
          Array.isArray(response.data.data)
            ? response.data.data
            : [],
        )

        setMeta(response.data.meta ?? null)
      } catch (error) {
        if (axios.isCancel(error)) {
          return
        }

        const message = error.response?.data?.message

        setError(
          Array.isArray(message)
            ? message.join(', ')
            : message || 'Unable to load books. Please try again.',
        )

        setBooks([])
        setMeta(null)
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    fetchBooks()

    return () => controller.abort()
  }, [search, genreId, page])

  if (loading) {
    return (
      <div>
        <p className="mb-6 text-sm text-[#777d73]">
          Loading your library...
        </p>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="animate-pulse rounded-2xl bg-white p-5"
            >
              <div className="mb-5 h-48 rounded-xl bg-[#e9ede5]" />
              <div className="mb-3 h-5 w-3/4 rounded bg-[#e9ede5]" />
              <div className="h-4 w-1/2 rounded bg-[#e9ede5]" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
        <h2 className="text-xl font-bold text-red-800">
          Something went wrong
        </h2>

        <p className="mt-2 text-sm text-red-700">
          {error}
        </p>
      </div>
    )
  }

  if (books.length === 0) {
    return (
      <div className="rounded-2xl border border-[#e8e5dc] bg-white p-12 text-center">
        <h2 className="text-xl font-bold text-[#28352d]">
          No books found
        </h2>

        <p className="mt-2 text-sm text-[#777d73]">
          Try another search term or select a different genre.
        </p>
      </div>
    )
  }

  return (
    <section>
      <div className="mb-6 flex items-center justify-between">
        <p className="text-sm text-[#777d73]">
          Showing {books.length} of {meta?.total ?? books.length} books
        </p>

        <p className="text-sm text-[#777d73]">
          Page {meta?.page ?? page} of {meta?.totalPages ?? 1}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {books.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>

      {meta?.totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => setPage((current) => current - 1)}
            disabled={page <= 1}
            className="rounded-xl border border-[#deded3] bg-white px-5 py-3 text-sm font-medium text-[#526b55] transition hover:bg-[#e9ede5] disabled:cursor-not-allowed disabled:opacity-40"
          >
            ← Previous
          </button>

          <span className="text-sm text-[#777d73]">
            {page} / {meta.totalPages}
          </span>

          <button
            type="button"
            onClick={() => setPage((current) => current + 1)}
            disabled={page >= meta.totalPages}
            className="rounded-xl border border-[#deded3] bg-white px-5 py-3 text-sm font-medium text-[#526b55] transition hover:bg-[#e9ede5] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next →
          </button>
        </div>
      )}
    </section>
  )
}

export default BookGrid