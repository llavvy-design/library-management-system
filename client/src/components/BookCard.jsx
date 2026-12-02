import { Link } from 'react-router-dom'
import { useReadingList } from '../context/ReadingListContext'

function BookCard({ book }) {
  const isAvailable = book.availableCopies > 0

  const { readingList, dispatch } = useReadingList()

  const isSaved = readingList.some(
    (savedBook) => savedBook.id === book.id,
  )

  const handleReadingListToggle = () => {
    dispatch({
      type: isSaved ? 'REMOVE_BOOK' : 'ADD_BOOK',
      payload: isSaved ? book.id : book,
    })
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#e8e5dc] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#526b55]/10">

      <div className="relative flex h-48 items-center justify-center overflow-hidden bg-[#e9ede5] p-6">
        <div className="flex h-36 w-28 flex-col justify-between rounded-r-lg bg-[#879b83] p-4 text-white shadow-lg transition duration-300 group-hover:rotate-2">
          <span className="text-xs font-medium uppercase tracking-widest">
            Library Collection
          </span>

          <span className="text-sm font-bold leading-tight">
            {book.title}
          </span>

          <span className="text-xs opacity-80">
            {book.author}
          </span>
        </div>

        <span className="absolute right-4 top-4 rounded-full bg-white px-3 py-1 text-xs font-medium text-[#526b55]">
          {book.genre?.name ?? 'General'}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">

        <div className="mb-3">
          <h2 className="line-clamp-2 text-lg font-bold text-[#28352d] transition group-hover:text-[#526b55]">
            {book.title}
          </h2>

          <p className="mt-1 text-sm text-[#777d73]">
            by {book.author}
          </p>
        </div>

        <div className="mb-5 mt-auto">
          <div className="flex items-center justify-between text-sm">
            <span className="text-[#777d73]">
              Availability
            </span>

            <span
              className={`font-semibold ${
                isAvailable ? 'text-[#526b55]' : 'text-[#c16d58]'
              }`}
            >
              {isAvailable ? 'Available' : 'Currently unavailable'}
            </span>
          </div>

          <p className="mt-2 text-xs text-[#92958b]">
            {book.availableCopies} of {book.totalCopies} copies available
          </p>
        </div>

        <div className="mt-2 flex flex-col gap-3">

          <button
            type="button"
            onClick={handleReadingListToggle}
            aria-pressed={isSaved}
            className={`w-full rounded-xl border px-4 py-3 text-sm font-semibold transition ${
              isSaved
                ? 'border-[#879b83] bg-[#e9ede5] text-[#526b55] hover:bg-[#dfe8dc]'
                : 'border-[#deded3] bg-white text-[#526b55] hover:border-[#879b83] hover:bg-[#faf8f3]'
            }`}
          >
            {isSaved ? '✓ Saved — Remove' : '+ Add to reading list'}
          </button>

          <Link
            to={`/books/${book.id}`}
            className="flex items-center justify-center rounded-xl bg-[#526b55] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#3f5843]"
          >
            View book details →
          </Link>

        </div>

      </div>
    </article>
  )
}

export default BookCard