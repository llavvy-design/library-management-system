import { useEffect, useState } from 'react'

function SearchBar({ onSearch }) {
  const [query, setQuery] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(query.trim())
    }, 400)

    return () => clearTimeout(timer)
  }, [query, onSearch])

  return (
    <div className="w-full">
      <label
        htmlFor="book-search"
        className="mb-2 block text-sm font-medium text-[#526b55]"
      >
        Search the collection
      </label>

      <input
        id="book-search"
        type="search"
        placeholder="Search by book title or author..."
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        className="w-full rounded-xl border border-[#deded3] bg-white px-5 py-4 text-[#28352d] outline-none transition placeholder:text-[#a0a397] focus:border-[#879b83] focus:ring-2 focus:ring-[#879b83]/20"
      />
    </div>
  )
}

export default SearchBar