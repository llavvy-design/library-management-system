import { useMemo, useState } from 'react'
import Navbar from '../components/Navbar'
import { learningResources, resourceCategories } from '../data/learningResources'

const STORAGE_KEY = 'reading-room-saved-learning-resources'

function readSavedResources() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(saved) ? saved.filter((id) => typeof id === 'string') : []
  } catch {
    return []
  }
}

const categoryIcons = {
  Programming: '⌘',
  'Web Development': '</>',
  Databases: '▤',
  Cybersecurity: '◇',
  'Artificial Intelligence': '✳',
  'Data Science': '▥',
  Mathematics: '∑',
  'Research & Writing': '¶',
}

function LearningResourcesPage() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All subjects')
  const [savedOnly, setSavedOnly] = useState(false)
  const [savedIds, setSavedIds] = useState(readSavedResources)

  const filteredResources = useMemo(() => {
    const query = search.trim().toLowerCase()

    return learningResources.filter((resource) => {
      const matchesCategory =
        category === 'All subjects' || resource.category === category
      const matchesSaved = !savedOnly || savedIds.includes(resource.id)
      const searchableText = [
        resource.title,
        resource.provider,
        resource.category,
        resource.type,
        resource.description,
      ].join(' ').toLowerCase()
      const matchesSearch = !query || searchableText.includes(query)

      return matchesCategory && matchesSaved && matchesSearch
    })
  }, [search, category, savedOnly, savedIds])

  function toggleSaved(resourceId) {
    setSavedIds((current) => {
      const next = current.includes(resourceId)
        ? current.filter((id) => id !== resourceId)
        : [...current, resourceId]

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {
        // The page remains usable if browser storage is unavailable.
      }

      return next
    })
  }

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#faf8f3]">
        <section className="mx-auto max-w-7xl px-6 pb-16 pt-12 md:pt-16">
          <div className="mb-10 overflow-hidden rounded-3xl bg-[#e9ede5] p-7 md:p-12">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#526b55]">
              Learn beyond the shelves
            </p>
            <div className="grid items-center gap-8 md:grid-cols-[1fr_auto]">
              <div>
                <h1 className="max-w-3xl text-4xl font-bold leading-tight tracking-tight text-[#28352d] md:text-5xl">
                  Learning resources for your next big idea.
                </h1>
                <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#667466]">
                  Explore curated documentation, open textbooks, tutorials and
                  academic guides from trusted educational providers.
                </p>
              </div>
              <div className="hidden h-36 w-36 items-center justify-center rounded-full border border-[#cbd7c6] bg-[#faf8f3] text-6xl text-[#526b55] md:flex">
                ✳
              </div>
            </div>
            <div className="mt-8 flex flex-wrap gap-3 text-sm text-[#526b55]">
              <span className="rounded-full bg-white/80 px-4 py-2">
                {learningResources.length} curated resources
              </span>
              <span className="rounded-full bg-white/80 px-4 py-2">
                {resourceCategories.length - 1} subject areas
              </span>
              <span className="rounded-full bg-white/80 px-4 py-2">
                {savedIds.length} saved by you
              </span>
            </div>
          </div>

          <section className="mb-10 rounded-2xl border border-[#e8e5dc] bg-white p-5 shadow-sm md:p-6">
            <div className="mb-5">
              <h2 className="text-lg font-bold text-[#28352d]">
                Find a learning resource
              </h2>
              <p className="mt-1 text-sm text-[#777d73]">
                Search by topic, provider, subject or resource type.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-[1fr_260px]">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-[#526b55]">
                  Search resources
                </span>
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Try Python, research, SQL..."
                  className="w-full rounded-xl border border-[#deded3] bg-white px-4 py-3.5 text-sm text-[#28352d] outline-none transition placeholder:text-[#a0a397] focus:border-[#879b83] focus:ring-2 focus:ring-[#879b83]/20"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-[#526b55]">
                  Subject area
                </span>
                <select
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  className="w-full rounded-xl border border-[#deded3] bg-white px-4 py-3.5 text-sm text-[#28352d] outline-none transition focus:border-[#879b83] focus:ring-2 focus:ring-[#879b83]/20"
                >
                  {resourceCategories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setSavedOnly((current) => !current)}
                aria-pressed={savedOnly}
                className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                  savedOnly
                    ? 'border-[#526b55] bg-[#526b55] text-white'
                    : 'border-[#deded3] bg-white text-[#526b55] hover:bg-[#e9ede5]'
                }`}
              >
                {savedOnly ? 'Showing saved resources' : 'Show saved resources'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setCategory('All subjects')
                  setSavedOnly(false)
                }}
                className="text-sm font-semibold text-[#777d73] transition hover:text-[#526b55]"
              >
                Clear filters
              </button>
            </div>
          </section>

          <section>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#879b83]">
                  Curated for curious minds
                </p>
                <h2 className="text-2xl font-bold text-[#28352d] md:text-3xl">
                  Explore resources
                </h2>
              </div>
              <p className="text-sm text-[#777d73]">
                {filteredResources.length} {filteredResources.length === 1 ? 'resource' : 'resources'} found
              </p>
            </div>

            {filteredResources.length === 0 ? (
              <div className="rounded-2xl border border-[#e8e5dc] bg-white px-6 py-16 text-center">
                <div className="text-4xl text-[#879b83]">⌕</div>
                <h3 className="mt-4 text-xl font-bold text-[#28352d]">
                  No resources found
                </h3>
                <p className="mt-2 text-sm text-[#777d73]">
                  Try another search term or clear your filters.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredResources.map((resource) => {
                  const isSaved = savedIds.includes(resource.id)

                  return (
                    <article
                      key={resource.id}
                      className="flex h-full flex-col rounded-2xl border border-[#e8e5dc] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                    >
                      <div className="mb-5 flex items-start justify-between gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e9ede5] text-xl font-semibold text-[#526b55]">
                          {categoryIcons[resource.category] || '✳'}
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleSaved(resource.id)}
                          aria-pressed={isSaved}
                          aria-label={`${isSaved ? 'Remove' : 'Save'} ${resource.title}`}
                          className={`rounded-full border px-3 py-2 text-xs font-semibold transition ${
                            isSaved
                              ? 'border-[#cbd9c7] bg-[#e9ede5] text-[#526b55]'
                              : 'border-[#deded3] text-[#777d73] hover:bg-[#f5f5ef]'
                          }`}
                        >
                          {isSaved ? '♥ Saved' : '♡ Save'}
                        </button>
                      </div>

                      <span className="mb-3 w-fit rounded-full bg-[#f3f1e9] px-3 py-1 text-xs font-semibold text-[#687565]">
                        {resource.category}
                      </span>

                      <h3 className="text-xl font-bold leading-snug text-[#28352d]">
                        {resource.title}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-[#879b83]">
                        {resource.provider}
                      </p>
                      <p className="mt-4 flex-1 text-sm leading-relaxed text-[#777d73]">
                        {resource.description}
                      </p>

                      <div className="mt-5 flex flex-wrap gap-2">
                        <span className="rounded-full border border-[#e8e5dc] px-3 py-1 text-xs text-[#777d73]">
                          {resource.type}
                        </span>
                        <span className="rounded-full border border-[#e8e5dc] px-3 py-1 text-xs text-[#777d73]">
                          {resource.level}
                        </span>
                      </div>

                      <a
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#526b55] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#3f5843]"
                      >
                        Open resource <span aria-hidden="true">↗</span>
                      </a>
                    </article>
                  )
                })}
              </div>
            )}
          </section>

          <aside className="mt-12 rounded-2xl border border-[#e8e5dc] bg-white p-6">
            <h2 className="text-lg font-bold text-[#28352d]">
              A note about these resources
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#777d73]">
              These links direct you to external educational providers. Resource
              availability, account requirements and usage terms are controlled
              by each provider. The Reading Room does not claim ownership of
              externally hosted materials.
            </p>
          </aside>
        </section>
      </main>
    </>
  )
}

export default LearningResourcesPage
