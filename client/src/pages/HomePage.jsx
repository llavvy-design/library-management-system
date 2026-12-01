import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import SearchBar from '../components/SearchBar'
import BookGrid from '../components/BookGrid'

function HomePage() {
  const [search, setSearch] = useState('')
  const [genreId, setGenreId] = useState('')
  const [genres, setGenres] = useState([])
  const [genresLoading, setGenresLoading] = useState(true)
  const [genreError, setGenreError] = useState('')

  const handleSearch = useCallback((value) => {
    setSearch(value)
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    async function fetchGenres() {
      setGenresLoading(true)
      setGenreError('')

      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/genres`,
          {
            signal: controller.signal,
          },
        )

        setGenres(
          Array.isArray(response.data) ? response.data : [],
        )
      } catch (error) {
        if (axios.isCancel(error)) {
          return
        }

        const message = error.response?.data?.message

        setGenreError(
          Array.isArray(message)
            ? message.join(', ')
            : message || 'Unable to load genres.',
        )
      } finally {
        if (!controller.signal.aborted) {
          setGenresLoading(false)
        }
      }
    }

    fetchGenres()

    return () => controller.abort()
  }, [])

  return (
    <main className="min-h-screen bg-[#faf8f3]">

      <header className="border-b border-[#e8e5dc] bg-white/70">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

          <div>
            <p className="text-xl font-bold tracking-tight text-[#28352d]">
              The Reading Room<span className="text-[#d99a70]">.</span>
            </p>

            <p className="text-xs tracking-wide text-[#777d73]">
              YOUR PERSONAL LIBRARY
            </p>
          </div>

          <span className="hidden text-sm font-medium text-[#526b55] sm:block">
            Discover · Explore · Read
          </span>

        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 pb-12 pt-16 md:pt-24">

        <div className="mb-14">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-[#879b83]">
            Your digital reading space
          </p>

          <h1 className="mb-5 text-4xl font-bold leading-tight tracking-tight text-[#28352d] md:text-6xl">
            Discover your next
            <span className="block text-[#879b83]">
              great read.
            </span>
          </h1>

          <p className="max-w-2xl text-lg leading-relaxed text-[#777d73]">
            Explore our collection, discover new authors and find
            books that inspire your next reading adventure.
          </p>
        </div>

        <div className="mb-12 rounded-2xl border border-[#e8e5dc] bg-white p-6 shadow-sm">

          <div className="mb-5">
            <h2 className="text-lg font-bold text-[#28352d]">
              Find your next book
            </h2>

            <p className="mt-1 text-sm text-[#777d73]">
              Search by title or author, or explore a genre.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-[1fr_260px]">

            <SearchBar onSearch={handleSearch} />

            <div>
              <label
                htmlFor="genre-filter"
                className="mb-2 block text-sm font-medium text-[#526b55]"
              >
                Filter by genre
              </label>

              <select
                id="genre-filter"
                value={genreId}
                onChange={(event) => setGenreId(event.target.value)}
                disabled={genresLoading || genres.length === 0}
                className="w-full rounded-xl border border-[#deded3] bg-white px-4 py-4 text-[#28352d] outline-none transition focus:border-[#879b83] focus:ring-2 focus:ring-[#879b83]/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <option value="">
                  All genres
                </option>

                {genres.map((genre) => (
                  <option key={genre.id} value={genre.id}>
                    {genre.name}
                  </option>
                ))}
              </select>

              {genreError && (
                <p className="mt-2 text-xs text-red-600">
                  {genreError}
                </p>
              )}
            </div>

          </div>
        </div>

        <section>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3">

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#879b83]">
                Explore the collection
              </p>

              <h2 className="text-2xl font-bold text-[#28352d] md:text-3xl">
                Our Bookshelf
              </h2>
            </div>

            <p className="text-sm text-[#777d73]">
              Discover something worth reading.
            </p>

          </div>

          <BookGrid
            search={search}
            genreId={genreId}
          />
        </section>

      </section>

      <footer className="border-t border-[#e8e5dc] bg-white px-6 py-8">
        <div className="mx-auto max-w-7xl text-center">

          <p className="text-sm font-semibold text-[#526b55]">
            The Reading Room
          </p>

          <p className="mt-2 text-xs text-[#92958b]">
            A little space for your next great read.
          </p>

        </div>
      </footer>

    </main>
  )
}

export default HomePage