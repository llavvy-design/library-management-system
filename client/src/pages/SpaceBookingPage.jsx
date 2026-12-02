
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'

const librarySpaces = [
  {
    id: 'individual-study-room',
    name: 'Individual Study Room',
    description: 'A quiet space for focused individual study.',
    capacity: '1 person',
  },
  {
    id: 'group-study-room',
    name: 'Group Study Room',
    description: 'A collaborative space for group discussions.',
    capacity: '2–6 people',
  },
  {
    id: 'reading-lounge',
    name: 'Reading Lounge',
    description: 'A comfortable space for relaxed reading.',
    capacity: '1–4 people',
  },
  {
    id: 'computer-lab',
    name: 'Computer Lab',
    description: 'A workspace for computer-based research and study.',
    capacity: '1 person',
  },
]

function SpaceBookingPage() {
  const [formData, setFormData] = useState({
    spaceId: '',
    bookingDate: '',
    startTime: '',
    endTime: '',
  })

  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))

    setError('')
    setSuccess(false)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    setError('')
    setSuccess(false)

    if (!formData.spaceId) {
      setError('Please select a library space.')
      return
    }

    if (!formData.bookingDate || !formData.startTime || !formData.endTime) {
      setError('Please complete all booking fields.')
      return
    }

    if (formData.startTime >= formData.endTime) {
      setError('The end time must be later than the start time.')
      return
    }

    setSuccess(true)
  }

  const selectedSpace = librarySpaces.find(
    (space) => space.id === formData.spaceId,
  )

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#faf8f3] px-6 py-16">
        <div className="mx-auto max-w-4xl">

          <Link
            to="/"
            className="mb-10 inline-flex items-center gap-2 text-sm font-semibold text-[#526b55] transition hover:text-[#d99a70]"
          >
            ← Back to catalogue
          </Link>

          <div className="mb-10">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#879b83]">
              Your study space
            </p>

            <h1 className="text-4xl font-bold tracking-tight text-[#28352d] md:text-5xl">
              Book a library space
            </h1>

            <p className="mt-3 max-w-2xl leading-relaxed text-[#777d73]">
              Choose a space and a convenient time for your next
              study session.
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-[1fr_0.8fr]">

            <section className="rounded-3xl border border-[#e8e5dc] bg-white p-7 shadow-sm sm:p-9">

              <h2 className="mb-7 text-xl font-bold text-[#28352d]">
                Booking details
              </h2>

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
                  <p className="font-semibold">
                    Your booking details are ready!
                  </p>
                  <p className="mt-1">
                    This is a frontend demonstration. No reservation
                    has been submitted or confirmed.
                  </p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">

                <div>
                  <label
                    htmlFor="spaceId"
                    className="mb-2 block text-sm font-semibold text-[#526b55]"
                  >
                    Select a library space
                  </label>

                  <select
                    id="spaceId"
                    name="spaceId"
                    value={formData.spaceId}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-[#deded3] bg-white px-4 py-3 text-[#28352d] outline-none transition focus:border-[#879b83] focus:ring-2 focus:ring-[#879b83]/20"
                  >
                    <option value="">Choose a space</option>

                    {librarySpaces.map((space) => (
                      <option key={space.id} value={space.id}>
                        {space.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="bookingDate"
                    className="mb-2 block text-sm font-semibold text-[#526b55]"
                  >
                    Booking date
                  </label>

                  <input
                    id="bookingDate"
                    name="bookingDate"
                    type="date"
                    value={formData.bookingDate}
                    onChange={handleChange}
                    min={new Date().toLocaleDateString('en-CA')}
                    required
                    className="w-full rounded-xl border border-[#deded3] px-4 py-3 text-[#28352d] outline-none transition focus:border-[#879b83] focus:ring-2 focus:ring-[#879b83]/20"
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">

                  <div>
                    <label
                      htmlFor="startTime"
                      className="mb-2 block text-sm font-semibold text-[#526b55]"
                    >
                      Start time
                    </label>

                    <input
                      id="startTime"
                      name="startTime"
                      type="time"
                      value={formData.startTime}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-[#deded3] px-4 py-3 text-[#28352d] outline-none transition focus:border-[#879b83] focus:ring-2 focus:ring-[#879b83]/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="endTime"
                      className="mb-2 block text-sm font-semibold text-[#526b55]"
                    >
                      End time
                    </label>

                    <input
                      id="endTime"
                      name="endTime"
                      type="time"
                      value={formData.endTime}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-[#deded3] px-4 py-3 text-[#28352d] outline-none transition focus:border-[#879b83] focus:ring-2 focus:ring-[#879b83]/20"
                    />
                  </div>

                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#526b55] px-5 py-3.5 font-semibold text-white transition hover:bg-[#3f5843]"
                >
                  Review booking details
                </button>

              </form>
            </section>

            <aside className="space-y-5">

              <div className="rounded-3xl bg-[#e9ede5] p-7">
                <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#71866e]">
                  Available spaces
                </p>

                <div className="space-y-4">

                  {librarySpaces.map((space) => (
                    <div
                      key={space.id}
                      className="rounded-2xl border border-white/70 bg-white/70 p-4"
                    >
                      <h3 className="font-semibold text-[#28352d]">
                        {space.name}
                      </h3>

                      <p className="mt-1 text-sm leading-relaxed text-[#777d73]">
                        {space.description}
                      </p>

                      <p className="mt-2 text-xs font-semibold text-[#526b55]">
                        Capacity: {space.capacity}
                      </p>
                    </div>
                  ))}

                </div>
              </div>

              {selectedSpace && (
                <div className="rounded-3xl border border-[#e8e5dc] bg-white p-6">
                  <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#879b83]">
                    Selected space
                  </p>

                  <h3 className="text-lg font-bold text-[#28352d]">
                    {selectedSpace.name}
                  </h3>

                  <p className="mt-2 text-sm text-[#777d73]">
                    {selectedSpace.description}
                  </p>

                  <p className="mt-3 text-sm font-medium text-[#526b55]">
                    Capacity: {selectedSpace.capacity}
                  </p>
                </div>
              )}

              <div className="rounded-2xl border border-[#e8e5dc] bg-white p-5">
                <p className="text-sm font-semibold text-[#28352d]">
                  Booking information
                </p>

                <p className="mt-2 text-sm leading-relaxed text-[#777d73]">
                  Space availability checks and actual reservation
                  submission will be connected to the backend in
                  the next development milestone.
                </p>
              </div>

            </aside>

          </div>
        </div>
      </main>
    </>
  )
}

export default SpaceBookingPage
