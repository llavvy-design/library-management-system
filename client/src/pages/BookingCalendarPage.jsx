import { useCallback, useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { useAuth } from '../hooks/useAuth'

const API_URL = import.meta.env.VITE_API_URL

const HOUR_HEIGHT = 64
const DAY_HEIGHT = HOUR_HEIGHT * 24
const HOURS = Array.from({ length: 24 }, (_, index) => index)

function getDateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getMonday(date) {
  const monday = new Date(date)
  const day = monday.getDay()
  monday.setDate(monday.getDate() - (day === 0 ? 6 : day - 1))
  monday.setHours(12, 0, 0, 0)
  return monday
}

function getWeekDates(startDate) {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(startDate)
    date.setDate(date.getDate() + index)
    return date
  })
}

function getBookingDate(value) {
  if (!value) return ''
  return String(value).slice(0, 10)
}

function getTimeParts(value) {
  if (!value) return { hours: 0, minutes: 0 }

  const match = String(value).match(/(?:T|^)(\d{2}):(\d{2})/)
  if (!match) return { hours: 0, minutes: 0 }

  return {
    hours: Number(match[1]),
    minutes: Number(match[2]),
  }
}

function getMinutes(value) {
  const { hours, minutes } = getTimeParts(value)
  return hours * 60 + minutes
}

function getTimeString(value) {
  const { hours, minutes } = getTimeParts(value)
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

function formatTime(value) {
  const { hours, minutes } = getTimeParts(value)

  return new Intl.DateTimeFormat('en-KE', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(2026, 0, 1, hours, minutes)))
}

function formatLongDate(dateValue) {
  const date = new Date(`${getBookingDate(dateValue)}T12:00:00`)

  return new Intl.DateTimeFormat('en-KE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

function getNairobiLocalMinute() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Nairobi',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date())

  const value = (type) =>
    parts.find((part) => part.type === type)?.value ?? ''

  return `${value('year')}-${value('month')}-${value('day')}T${value('hour')}:${value('minute')}`
}

function getStatusClasses(status) {
  switch (status) {
    case 'CONFIRMED':
      return 'border-[#879b83] bg-[#e9ede5] text-[#405b43]'
    case 'CANCELLED':
      return 'border-red-200 bg-red-50 text-red-700'
    case 'COMPLETED':
      return 'border-[#e5c2a8] bg-[#fbefe6] text-[#a66b43]'
    default:
      return 'border-[#deded3] bg-[#f5f3ed] text-[#777d73]'
  }
}

function getBookingLayouts(dayBookings) {
  const sortedBookings = [...dayBookings].sort((a, b) => {
    const startDifference =
      getMinutes(a.startTime) - getMinutes(b.startTime)

    if (startDifference !== 0) return startDifference

    return getMinutes(a.endTime) - getMinutes(b.endTime)
  })

  const layouts = []
  let cluster = []
  let clusterEnd = -1

  const finishCluster = () => {
    if (cluster.length === 0) return

    const lanes = []

    cluster.forEach((booking) => {
      const start = getMinutes(booking.startTime)
      const end = getMinutes(booking.endTime)

      let lane = lanes.findIndex((laneEnd) => laneEnd <= start)

      if (lane === -1) {
        lane = lanes.length
        lanes.push(end)
      } else {
        lanes[lane] = end
      }

      layouts.push({
        booking,
        lane,
        laneCount: 0,
      })
    })

    cluster.forEach((booking) => {
      const layout = layouts.find(
        (item) => item.booking.id === booking.id,
      )

      if (layout) layout.laneCount = lanes.length
    })

    cluster = []
    clusterEnd = -1
  }

  sortedBookings.forEach((booking) => {
    const start = getMinutes(booking.startTime)
    const end = getMinutes(booking.endTime)

    if (cluster.length > 0 && start >= clusterEnd) {
      finishCluster()
    }

    cluster.push(booking)
    clusterEnd = Math.max(clusterEnd, end)
  })

  finishCluster()
  return layouts
}

function BookingCalendarPage() {
  const { token, user } = useAuth()
  const isLibrarian = user?.role === 'LIBRARIAN'

  const [bookings, setBookings] = useState([])
  const [spaces, setSpaces] = useState([])
  const [weekStart, setWeekStart] = useState(() => getMonday(new Date()))
  const [selectedSpace, setSelectedSpace] = useState('ALL')
  const [selectedBooking, setSelectedBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [updating, setUpdating] = useState(false)

  const api = useMemo(
    () => ({
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
    [token],
  )

  const fetchCalendarData = useCallback(async () => {
    const bookingEndpoint = isLibrarian
      ? `${API_URL}/admin/bookings`
      : `${API_URL}/bookings/mine`

    const spaceEndpoint = isLibrarian
      ? `${API_URL}/admin/spaces`
      : `${API_URL}/bookings/spaces`

    const [bookingResponse, spaceResponse] = await Promise.all([
      axios.get(bookingEndpoint, api),
      axios.get(spaceEndpoint, api),
    ])

    setBookings(bookingResponse.data)
    setSpaces(spaceResponse.data)
  }, [api, isLibrarian])

  useEffect(() => {
    let active = true

    async function loadData() {
      try {
        setLoading(true)
        setError('')

        const bookingEndpoint = isLibrarian
          ? `${API_URL}/admin/bookings`
          : `${API_URL}/bookings/mine`

        const spaceEndpoint = isLibrarian
          ? `${API_URL}/admin/spaces`
          : `${API_URL}/bookings/spaces`

        const [bookingResponse, spaceResponse] = await Promise.all([
          axios.get(bookingEndpoint, api),
          axios.get(spaceEndpoint, api),
        ])

        if (active) {
          setBookings(bookingResponse.data)
          setSpaces(spaceResponse.data)
        }
      } catch (requestError) {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              'Unable to load the booking calendar.',
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadData()

    return () => {
      active = false
    }
  }, [api, isLibrarian])

  useEffect(() => {
    if (!selectedBooking) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !updating) {
        setSelectedBooking(null)
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [selectedBooking, updating])

  const weekDates = useMemo(
    () => getWeekDates(weekStart),
    [weekStart],
  )

  const weekStartKey = getDateKey(weekDates[0])
  const weekEndKey = getDateKey(weekDates[6])

  const visibleBookings = useMemo(
    () =>
      bookings.filter((booking) => {
        const bookingDate = getBookingDate(booking.date)

        const matchesWeek =
          bookingDate >= weekStartKey &&
          bookingDate <= weekEndKey

        const matchesSpace =
          selectedSpace === 'ALL' ||
          String(booking.spaceId) === selectedSpace

        return matchesWeek && matchesSpace
      }),
    [bookings, weekStartKey, weekEndKey, selectedSpace],
  )

  const weekConfirmed = visibleBookings.filter(
    (booking) => booking.status === 'CONFIRMED',
  ).length

  const handleWeekChange = (direction) => {
    setWeekStart((previous) => {
      const next = new Date(previous)
      next.setDate(next.getDate() + direction * 7)
      return next
    })

    setSelectedBooking(null)
  }

  const handleRefresh = async () => {
    try {
      setError('')
      setSuccess('')
      await fetchCalendarData()
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          'Unable to refresh the calendar.',
      )
    }
  }

  const handleCancel = async (bookingId) => {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this booking?',
    )

    if (!confirmed) return

    try {
      setUpdating(true)
      setError('')
      setSuccess('')

      await axios.patch(
        `${API_URL}/bookings/${bookingId}/cancel`,
        {},
        api,
      )

      setSuccess(`Booking ${bookingId} was cancelled successfully.`)
      setSelectedBooking(null)

      await fetchCalendarData()
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          'Unable to cancel this booking.',
      )
    } finally {
      setUpdating(false)
    }
  }

  const handleStatusChange = async (bookingId, status) => {
    if (!['CANCELLED', 'COMPLETED'].includes(status)) {
      setError('The requested booking status is not valid.')
      return
    }

    const confirmed = window.confirm(
      `Are you sure you want to mark booking ${bookingId} as ${status}?`,
    )

    if (!confirmed) return

    try {
      setUpdating(true)
      setError('')
      setSuccess('')

      await axios.patch(
        `${API_URL}/admin/bookings/${bookingId}/status`,
        { status },
        api,
      )

      setSuccess(`Booking ${bookingId} was updated to ${status}.`)
      setSelectedBooking(null)

      await fetchCalendarData()
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          'Unable to update the booking status.',
      )
    } finally {
      setUpdating(false)
    }
  }

  const weekLabel = `${new Intl.DateTimeFormat('en-KE', {
    day: 'numeric',
    month: 'short',
  }).format(weekDates[0])} – ${new Intl.DateTimeFormat('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(weekDates[6])}`

  const selectedBookingIsVisible =
    selectedBooking &&
    visibleBookings.some(
      (booking) => booking.id === selectedBooking.id,
    )

  const selectedBookingEnd = selectedBooking
    ? `${getBookingDate(selectedBooking.date)}T${getTimeString(selectedBooking.endTime)}`
    : ''

  const canMarkCompleted =
    selectedBookingEnd !== '' &&
    selectedBookingEnd <= getNairobiLocalMinute()

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#faf8f3] px-4 py-10 sm:px-6 lg:py-14">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#879b83]">
              {isLibrarian ? 'Librarian workspace' : 'Your study schedule'}
            </p>

            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-[#28352d] sm:text-4xl">
                  Weekly booking calendar
                </h1>

                <p className="mt-3 max-w-2xl leading-relaxed text-[#777d73]">
                  {isLibrarian
                    ? 'View and manage library study-space reservations across the week.'
                    : 'Keep track of your reserved study spaces and upcoming sessions.'}
                </p>
              </div>

              {!isLibrarian && (
                <Link
                  to="/space-booking"
                  className="inline-flex w-fit items-center justify-center rounded-full bg-[#526b55] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#3f5843]"
                >
                  Book a space
                </Link>
              )}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {success && (
            <div
              role="status"
              className="mb-5 rounded-xl border border-[#cbd9c7] bg-[#e9ede5] p-4 text-sm text-[#526b55]"
            >
              {success}
            </div>
          )}

          {loading ? (
            <div className="rounded-3xl border border-[#e8e5dc] bg-white px-6 py-20 text-center text-[#777d73]">
              Loading your weekly calendar...
            </div>
          ) : (
            <>
              <section className="mb-6 grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#e8e5dc] bg-white p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#879b83]">
                    Bookings this week
                  </p>
                  <p className="mt-2 text-3xl font-bold text-[#28352d]">
                    {visibleBookings.length}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#e8e5dc] bg-white p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#879b83]">
                    Confirmed reservations
                  </p>
                  <p className="mt-2 text-3xl font-bold text-[#526b55]">
                    {weekConfirmed}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#e8e5dc] bg-white p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#879b83]">
                    Study spaces
                  </p>
                  <p className="mt-2 text-3xl font-bold text-[#28352d]">
                    {spaces.length}
                  </p>
                </div>
              </section>

              <section className="rounded-3xl border border-[#e8e5dc] bg-white p-5 shadow-sm sm:p-7">
                <div className="mb-6 flex flex-col justify-between gap-5 xl:flex-row xl:items-center">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#879b83]">
                      Calendar overview
                    </p>

                    <h2 className="mt-2 text-xl font-bold text-[#28352d]">
                      {weekLabel}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {isLibrarian && (
                      <select
                        aria-label="Filter by study space"
                        value={selectedSpace}
                        onChange={(event) =>
                          setSelectedSpace(event.target.value)
                        }
                        className="rounded-full border border-[#deded3] bg-white px-4 py-2.5 text-sm text-[#526b55] outline-none focus:border-[#879b83]"
                      >
                        <option value="ALL">All study spaces</option>

                        {spaces.map((space) => (
                          <option
                            key={space.id}
                            value={String(space.id)}
                          >
                            {space.name}
                          </option>
                        ))}
                      </select>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setWeekStart(getMonday(new Date()))
                        setSelectedBooking(null)
                      }}
                      className="rounded-full border border-[#deded3] px-4 py-2.5 text-sm font-semibold text-[#526b55] transition hover:bg-[#e9ede5]"
                    >
                      Today
                    </button>

                    <button
                      type="button"
                      onClick={() => handleWeekChange(-1)}
                      aria-label="Previous week"
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-[#deded3] text-lg text-[#526b55] transition hover:bg-[#e9ede5]"
                    >
                      ‹
                    </button>

                    <button
                      type="button"
                      onClick={() => handleWeekChange(1)}
                      aria-label="Next week"
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-[#deded3] text-lg text-[#526b55] transition hover:bg-[#e9ede5]"
                    >
                      ›
                    </button>

                    <button
                      type="button"
                      onClick={handleRefresh}
                      className="rounded-full bg-[#526b55] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3f5843]"
                    >
                      Refresh
                    </button>
                  </div>
                </div>

                <div className="mb-4 flex flex-wrap gap-4 text-xs font-medium text-[#777d73]">
                  <span className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-sm bg-[#879b83]" />
                    Confirmed
                  </span>

                  <span className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-sm bg-[#d99a70]" />
                    Completed
                  </span>

                  <span className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-sm bg-red-300" />
                    Cancelled
                  </span>
                </div>

                {visibleBookings.length === 0 && (
                  <div className="mb-5 rounded-2xl bg-[#f5f4ed] p-5 text-sm text-[#777d73]">
                    No bookings are recorded for this week and filter. Try
                    another week or choose a different study space.
                  </div>
                )}

                <div className="overflow-x-auto rounded-xl border border-[#e8e5dc]">
                  <div className="min-w-[1050px]">
                    <div className="grid grid-cols-[76px_repeat(7,minmax(0,1fr))] border-b border-[#e8e5dc] bg-[#faf8f3]">
                      <div className="border-r border-[#e8e5dc] p-3 text-center text-xs font-semibold text-[#777d73]">
                        EAT
                      </div>

                      {weekDates.map((date) => {
                        const isToday =
                          getDateKey(date) === getDateKey(new Date())

                        return (
                          <div
                            key={getDateKey(date)}
                            className={`border-r border-[#e8e5dc] px-2 py-3 text-center last:border-r-0 ${
                              isToday ? 'bg-[#e9ede5]' : ''
                            }`}
                          >
                            <p className="text-xs font-semibold text-[#777d73]">
                              {new Intl.DateTimeFormat('en-KE', {
                                weekday: 'short',
                              }).format(date)}
                            </p>

                            <p
                              className={`mt-1 text-sm font-bold ${
                                isToday
                                  ? 'text-[#526b55]'
                                  : 'text-[#28352d]'
                              }`}
                            >
                              {date.getDate()}
                            </p>
                          </div>
                        )
                      })}
                    </div>

                    <div className="grid grid-cols-[76px_repeat(7,minmax(0,1fr))]">
                      <div className="border-r border-[#e8e5dc] bg-[#faf8f3]">
                        {HOURS.map((hour) => (
                          <div
                            key={hour}
                            className="relative border-b border-[#e8e5dc] pr-2 text-right text-[10px] text-[#777d73]"
                            style={{ height: `${HOUR_HEIGHT}px` }}
                          >
                            <span className="relative -top-2">
                              {String(hour).padStart(2, '0')}:00
                            </span>
                          </div>
                        ))}
                      </div>

                      {weekDates.map((date) => {
                        const dateKey = getDateKey(date)

                        const dayBookings = visibleBookings.filter(
                          (booking) =>
                            getBookingDate(booking.date) === dateKey,
                        )

                        const bookingLayouts =
                          getBookingLayouts(dayBookings)

                        return (
                          <div
                            key={dateKey}
                            className="relative border-r border-[#e8e5dc] last:border-r-0"
                            style={{ height: `${DAY_HEIGHT}px` }}
                          >
                            {HOURS.map((hour) => (
                              <div
                                key={hour}
                                className="absolute left-0 right-0 border-b border-[#e8e5dc]"
                                style={{
                                  top: `${hour * HOUR_HEIGHT}px`,
                                  height: `${HOUR_HEIGHT}px`,
                                }}
                              />
                            ))}

                            {bookingLayouts.map(
                              ({ booking, lane, laneCount }) => {
                                const start = getMinutes(
                                  booking.startTime,
                                )
                                const end = getMinutes(booking.endTime)

                                const top =
                                  (start / 60) * HOUR_HEIGHT

                                const height = Math.max(
                                  ((end - start) / 60) * HOUR_HEIGHT,
                                  36,
                                )

                                const width = 100 / laneCount
                                const left = lane * width

                                const statusColor =
                                  booking.status === 'CONFIRMED'
                                    ? 'border-l-[#526b55] bg-[#e9ede5] text-[#405b43]'
                                    : booking.status === 'COMPLETED'
                                      ? 'border-l-[#d99a70] bg-[#fbefe6] text-[#925f3d]'
                                      : 'border-l-red-400 bg-red-50 text-red-700'

                                return (
                                  <button
                                    type="button"
                                    key={booking.id}
                                    onClick={() =>
                                      setSelectedBooking(booking)
                                    }
                                    title={`${booking.space?.name || 'Study space'}: ${formatTime(booking.startTime)}–${formatTime(booking.endTime)}`}
                                    aria-label={`View booking for ${booking.space?.name || 'study space'} at ${formatTime(booking.startTime)}`}
                                    className={`absolute z-10 cursor-pointer overflow-hidden rounded-md border-l-4 px-1.5 py-1 text-left text-[10px] shadow-sm transition hover:z-20 hover:brightness-95 hover:ring-2 hover:ring-[#526b55] focus:outline-none focus:ring-2 focus:ring-[#28352d] ${statusColor}`}
                                    style={{
                                      top: `${top}px`,
                                      height: `${height}px`,
                                      left: `calc(${left}% + 2px)`,
                                      width: `calc(${width}% - 4px)`,
                                    }}
                                  >
                                    <span className="block truncate font-bold">
                                      {booking.space?.name || 'Study space'}
                                    </span>

                                    <span className="block truncate">
                                      {formatTime(booking.startTime)}–
                                      {formatTime(booking.endTime)}
                                    </span>

                                    {isLibrarian && (
                                      <span className="block truncate">
                                        {booking.user?.name || 'Patron'}
                                      </span>
                                    )}
                                  </button>
                                )
                              },
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>

                <p className="mt-4 text-xs leading-relaxed text-[#777d73]">
                  Times are displayed using the library's East Africa time
                  zone (EAT). Select any booking to open its details.
                  Overlapping bookings are displayed side by side.
                </p>
              </section>
            </>
          )}
        </div>
      </main>

      {selectedBookingIsVisible && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#18231b]/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !updating) {
              setSelectedBooking(null)
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-modal-title"
            className="relative my-auto w-full max-w-xl overflow-hidden rounded-3xl border border-[#e8e5dc] bg-[#faf8f3] shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#e8e5dc] px-6 py-5 sm:px-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#879b83]">
                  Booking details
                </p>

                <h2
                  id="booking-modal-title"
                  className="mt-2 text-2xl font-bold tracking-tight text-[#28352d]"
                >
                  {selectedBooking.space?.name || 'Study space'}
                </h2>
              </div>

              <button
                type="button"
                disabled={updating}
                onClick={() => setSelectedBooking(null)}
                aria-label="Close booking details"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#deded3] bg-white text-xl text-[#526b55] transition hover:bg-[#e9ede5] disabled:opacity-50"
              >
                ×
              </button>
            </div>

            <div className="space-y-5 px-6 py-6 sm:px-8">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-[#777d73]">
                  Reservation status
                </span>

                <span
                  className={`inline-flex rounded-full border px-3 py-1.5 text-xs font-semibold ${getStatusClasses(selectedBooking.status)}`}
                >
                  {selectedBooking.status}
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#e8e5dc] bg-white p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#879b83]">
                    <span aria-hidden="true">📅</span>
                    Date
                  </div>

                  <p className="mt-2 text-sm font-semibold text-[#28352d]">
                    {formatLongDate(selectedBooking.date)}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#e8e5dc] bg-white p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#879b83]">
                    <span aria-hidden="true">🕒</span>
                    Time (EAT)
                  </div>

                  <p className="mt-2 text-sm font-semibold text-[#28352d]">
                    {formatTime(selectedBooking.startTime)} –{' '}
                    {formatTime(selectedBooking.endTime)}
                  </p>
                </div>
              </div>

              {isLibrarian && (
                <div className="rounded-2xl border border-[#e8e5dc] bg-white p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#879b83]">
                    Patron information
                  </p>

                  <p className="mt-2 font-semibold text-[#28352d]">
                    {selectedBooking.user?.name || 'Unknown patron'}
                  </p>

                  <p className="mt-1 break-all text-sm text-[#777d73]">
                    {selectedBooking.user?.email || 'No email available'}
                  </p>
                </div>
              )}

              {selectedBooking.space?.description && (
                <div className="rounded-2xl border border-[#e8e5dc] bg-white p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#879b83]">
                    Study space information
                  </p>

                  <p className="mt-2 text-sm leading-relaxed text-[#777d73]">
                    {selectedBooking.space.description}
                  </p>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              {success && (
                <div
                  role="status"
                  className="rounded-xl border border-[#cbd9c7] bg-[#e9ede5] p-3 text-sm text-[#526b55]"
                >
                  {success}
                </div>
              )}

              <div className="border-t border-[#e8e5dc] pt-5">
                {isLibrarian &&
                  selectedBooking.status === 'CONFIRMED' && (
                    <div className="space-y-3">
                      <div>
                        <h3 className="font-semibold text-[#28352d]">
                          Manage reservation
                        </h3>

                        <p className="mt-1 text-xs leading-relaxed text-[#777d73]">
                          Choose an action for this confirmed reservation.
                        </p>
                      </div>

                      {!canMarkCompleted && (
                        <p className="rounded-xl bg-[#f5f4ed] p-3 text-xs leading-relaxed text-[#777d73]">
                          This booking can only be marked completed after
                          its scheduled end time in Nairobi.
                        </p>
                      )}

                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          disabled={updating}
                          onClick={() =>
                            handleStatusChange(
                              selectedBooking.id,
                              'CANCELLED',
                            )
                          }
                          className="rounded-full border border-red-200 bg-white px-5 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Cancel booking
                        </button>

                        {canMarkCompleted && (
                          <button
                            type="button"
                            disabled={updating}
                            onClick={() =>
                              handleStatusChange(
                                selectedBooking.id,
                                'COMPLETED',
                              )
                            }
                            className="rounded-full bg-[#526b55] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3f5843] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            Mark as completed
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                {!isLibrarian &&
                  selectedBooking.status === 'CONFIRMED' && (
                    <div className="space-y-3">
                      <h3 className="font-semibold text-[#28352d]">
                        Manage your reservation
                      </h3>

                      <p className="text-xs leading-relaxed text-[#777d73]">
                        You can cancel this reservation if your plans have
                        changed.
                      </p>

                      <button
                        type="button"
                        disabled={updating}
                        onClick={() => handleCancel(selectedBooking.id)}
                        className="rounded-full border border-red-200 bg-white px-5 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {updating ? 'Updating...' : 'Cancel booking'}
                      </button>
                    </div>
                  )}

                {selectedBooking.status !== 'CONFIRMED' && (
                  <p className="text-sm text-[#777d73]">
                    {selectedBooking.status === 'CANCELLED'
                      ? 'This reservation has been cancelled. No further actions are available.'
                      : 'This reservation has been completed. No further actions are available.'}
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end border-t border-[#e8e5dc] bg-white px-6 py-4 sm:px-8">
              <button
                type="button"
                disabled={updating}
                onClick={() => setSelectedBooking(null)}
                className="rounded-full border border-[#deded3] px-5 py-2.5 text-sm font-semibold text-[#526b55] transition hover:bg-[#e9ede5] disabled:opacity-50"
              >
                {updating ? 'Please wait...' : 'Close details'}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  )
}

export default BookingCalendarPage