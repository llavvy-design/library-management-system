
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { useReadingList } from '../context/ReadingListContext'

function ReadingListPage() {
  const { readingList, dispatch } = useReadingList()
  const [confirmClear, setConfirmClear] = useState(false)

  const handleRemove = (bookId) => {
    dispatch({
      type: 'REMOVE_BOOK',
      payload: bookId,
    })
  }

  const handleClear = () => {
    dispatch({ type: 'CLEAR_LIST' })
    setConfirmClear(false)
  }

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#faf8f3] px-6 py-16">
        <div className="mx-auto max-w-7xl">

          <Link
            to="/"
            className="mb-10 inline-flex items-center gap-2 text-sm font-semibold text-[#526b55] transition hover:text-[#d99a70]"
          >
            ← Back to catalogue
          </Link>

          <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#879b83]">
                Your personal collection
              </p>

              <h1 className="text-4xl font-bold tracking-tight text-[#28352d] md:text-5xl">
                My Reading List
              </h1>

              <p className="mt-3 text-[#777d73]">
                Keep track of the books you want to explore.
              </p>
            </div>

            <span className="rounded-full bg-[#e9ede5] px-5 py-3 text-sm font-semibold text-[#526b55]">
              {readingList.length}{' '}
              {readingList.length === 1 ? 'book' : 'books'} saved
            </span>
          </div>

          {readingList.length === 0 ? (
            <section className="rounded-3xl border border-[#e8e5dc] bg-white px-6 py-20 text-center">

              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#e9ede5] text-2xl">
                📚
              </div>

              <h2 className="text-2xl font-bold text-[#28352d]">
                Your reading list is empty
              </h2>

              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#777d73]">
                Discover books in our catalogue and save the ones
                you'd love to read later.
              </p>

              <Link
                to="/"
                className="mt-8 inline-flex rounded-xl bg-[#526b55] px-6 py-3 font-semibold text-white transition hover:bg-[#3f5843]"
              >
                Explore the catalogue
              </Link>

            </section>
          ) : (
            <section>

              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

                <p className="text-sm text-[#777d73]">
                  Your saved books
                </p>

                {!confirmClear ? (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="rounded-lg px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                  >
                    Clear reading list
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-3 rounded-xl border border-red-100 bg-red-50 p-3">

                    <span className="text-sm text-red-800">
                      Remove all saved books?
                    </span>

                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="rounded-lg bg-white px-3 py-2 text-sm font-medium text-[#526b55]"
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      onClick={handleClear}
                      className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
                    >
                      Confirm clear
                    </button>

                  </div>
                )}

              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">

                {readingList.map((book) => (
                  <article
                    key={book.id}
                    className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#e8e5dc] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                  >

                    <div className="flex h-44 items-center justify-center bg-[#e9ede5] p-6">
                      <div className="flex h-32 w-24 flex-col justify-between rounded-r-lg bg-[#879b83] p-3 text-white shadow-lg">

                        <span className="text-[9px] font-medium uppercase tracking-widest">
                          Library Collection
                        </span>

                        <span className="text-xs font-bold leading-tight">
                          {book.title}
                        </span>

                        <span className="text-[10px] opacity-80">
                          {book.author}
                        </span>

                      </div>
                    </div>

                    <div className="flex flex-1 flex-col p-5">

                      <span className="mb-3 w-fit rounded-full bg-[#e9ede5] px-3 py-1 text-xs font-semibold text-[#526b55]">
                        {book.genre?.name ?? 'General'}
                      </span>

                      <h2 className="text-lg font-bold text-[#28352d]">
                        {book.title}
                      </h2>

                      <p className="mt-1 text-sm text-[#777d73]">
                        by {book.author}
                      </p>

                      <div className="mt-5 flex flex-1 items-end gap-3">

                        <Link
                          to={`/books/${book.id}`}
                          className="flex-1 rounded-xl bg-[#526b55] px-3 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#3f5843]"
                        >
                          View details
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleRemove(book.id)}
                          className="rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                          aria-label={`Remove ${book.title} from reading list`}
                        >
                          Remove
                        </button>

                      </div>

                    </div>
                  </article>
                ))}

              </div>

            </section>
          )}

        </div>
      </main>
    </>
  )
}

export default ReadingListPage
