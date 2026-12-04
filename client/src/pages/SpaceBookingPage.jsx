
import { useCallback, useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import Navbar from '../components/Navbar'
import { useAuth } from '../hooks/useAuth'

const API_URL = import.meta.env.VITE_API_URL

function SpaceBookingPage() {
  const { token } = useAuth()

  const [spaces, setSpaces] = useState([])
  const [bookings, setBookings] = useState([])
  const [formData, setFormData] = useState({
    spaceId: '',
    date: '',
    startTime: '',
    endTime: '',
  })
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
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

  const fetchSpaces = useCallback(async () => {
    const response = await axios.get(
      `${API_URL}/bookings/spaces`,
    )
    setSpaces(response.data)
  }, [])

  const fetchBookings = useCallback(async () => {
    const response = await axios.get(
      `${API_URL}/bookings/mine`,
      api,
    )
    setBookings(response.data)
  }, [api])

  useEffect(() => {
    async function loadData() {
      try {
        setError('')
        await Promise.all([fetchSpaces(), fetchBookings()])
      } catch (requestError) {
        setError(
          requestError.response?.data?.message ||
            'Unable to load study spaces and bookings.',
        )
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [fetchSpaces, fetchBookings])

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))

    setError('')
    setSuccess('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    setSubmitting(true)

    try {
      const response = await axios.post(
        `${API_URL}/bookings`,
        {
          spaceId: Number(formData.spaceId),
          date: formData.date,
          startTime: formData.startTime,
          endTime: formData.endTime,
        },
        api,
      )

      setSuccess(
        `Your booking is confirmed! Booking ID: ${response.data.id}`,
      )

      setFormData({
        spaceId: '',
        date: '',
        startTime: '',
        endTime: '',
      })

      await fetchBookings()
    } catch (requestError) {
      const message = requestError.response?.data?.message

      setError(
        Array.isArray(message)
          ? message.join(', ')
          : message || 'Unable to create your booking.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleCancel = async (bookingId) => {
    setError('')
    setSuccess('')

    try {
      await axios.patch(
        `${API_URL}/bookings/${bookingId}/cancel`,
        {},
        api,
      )

      setSuccess(`Booking ${bookingId} was cancelled successfully.`)
      await fetchBookings()
    } catch (requestError) {
      const message = requestError.response?.data?.message

      setError(
        Array.isArray(message)
          ? message.join(', ')
          : message || 'Unable to cancel this booking.',
      )
    }
  }

  const activeBookings = bookings.filter(
    (booking) => booking.status === 'CONFIRMED',
  )

  const minimumDate = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Nairobi',
  }).format(new Date())

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#faf8f3] px-6 py-16">
        <div className="mx-auto max-w-5xl">
          <div className="mb-10">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#879b83]">
              Your study space
            </p>

            <h1 className="text-4xl font-bold tracking-tight text-[#28352d] md:text-5xl">
              Book a library space
            </h1>

            <p className="mt-3 max-w-2xl leading-relaxed text-[#777d73]">
              Find a suitable space, reserve your preferred time and
              manage your upcoming study sessions.
            </p>
          </div>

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
            <p className="py-12 text-center text-[#777d73]">
              Loading study spaces...
            </p>
          ) : (
            <div className="grid gap-8 lg:grid-cols-[1fr_0.8fr]">
              <section className="rounded-3xl border border-[#e8e5dc] bg-white p-7 shadow-sm sm:p-9">
                <h2 className="mb-7 text-xl font-bold text-[#28352d]">
                  Booking details
                </h2>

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
                      disabled={spaces.length === 0}
                      className="w-full rounded-xl border border-[#deded3] bg-white px-4 py-3 text-[#28352d] outline-none transition focus:border-[#879b83] focus:ring-2 focus:ring-[#879b83]/20"
                    >
                      <option value="">Choose a space</option>

                      {spaces.map((space) => (
                        <option key={space.id} value={space.id}>
                          {space.name} — Capacity: {space.capacity}
                        </option>
                      ))}
                    </select>

                    {spaces.length === 0 && (
                      <p className="mt-2 text-sm text-[#777d73]">
                        No active study spaces are currently available.
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="date"
                      className="mb-2 block text-sm font-semibold text-[#526b55]"
                    >
                      Booking date
                    </label>

                    <input
                      id="date"
                      name="date"
                      type="date"
                      min={minimumDate}
                      value={formData.date}
                      onChange={handleChange}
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
                    disabled={submitting || spaces.length === 0}
                    className="w-full rounded-xl bg-[#526b55] px-5 py-3.5 font-semibold text-white transition hover:bg-[#3f5843] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? 'Submitting booking...' : 'Confirm booking'}
                  </button>
                </form>
              </section>

              <aside className="space-y-5">
                <div className="rounded-3xl bg-[#e9ede5] p-7">
                  <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#71866e]">
                    Available spaces
                  </p>

                  {spaces.length === 0 ? (
                    <p className="text-sm text-[#777d73]">
                      No active spaces found.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {spaces.map((space) => (
                        <div
                          key={space.id}
                          className="rounded-2xl border border-white/70 bg-white/70 p-4"
                        >
                          <h3 className="font-semibold text-[#28352d]">
                            {space.name}
                          </h3>

                          <p className="mt-1 text-sm leading-relaxed text-[#777d73]">
                            {space.description || 'Study space'}
                          </p>

                          <p className="mt-2 text-xs font-semibold text-[#526b55]">
                            Capacity: {space.capacity}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </aside>
            </div>
          )}

          <section className="mt-12">
            <div className="mb-6">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#879b83]">
                Your reservations
              </p>

              <h2 className="text-2xl font-bold text-[#28352d]">
                My bookings
              </h2>
            </div>

            {activeBookings.length === 0 ? (
              <div className="rounded-2xl border border-[#e8e5dc] bg-white p-6 text-sm text-[#777d73]">
                You have no confirmed upcoming bookings.
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {activeBookings.map((booking) => (
                  <article
                    key={booking.id}
                    className="rounded-2xl border border-[#e8e5dc] bg-white p-6"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-[#28352d]">
                          {booking.space?.name}
                        </h3>

                        <p className="mt-2 text-sm text-[#777d73]">
                          {String(booking.date).slice(0, 10)}
                        </p>

                        <p className="mt-1 text-sm text-[#777d73]">
                          {String(booking.startTime).slice(11, 16)} –{' '}
                          {String(booking.endTime).slice(11, 16)}
                        </p>
                      </div>

                      <span className="rounded-full bg-[#e9ede5] px-3 py-1 text-xs font-semibold text-[#526b55]">
                        {booking.status}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCancel(booking.id)}
                      className="mt-5 rounded-full border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50"
                    >
                      Cancel booking
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  )
}

export default SpaceBookingPage
