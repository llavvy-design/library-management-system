import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useReadingList } from '../hooks/useReadingList'
import { useAuth } from '../hooks/useAuth'

function Navbar() {
  const { readingList } = useReadingList()
  const { isAuthenticated, user, logout } = useAuth()
  const navigate = useNavigate()

  const readingListCount = readingList.length

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition ${
      isActive
        ? 'text-[#526b55]'
        : 'text-[#777d73] hover:text-[#526b55]'
    }`

  return (
    <header className="sticky top-0 z-50 border-b border-[#e8e5dc] bg-[#faf8f3]/95 backdrop-blur-md">
      <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5">
        <Link to="/" className="group">
          <span className="text-xl font-bold tracking-tight text-[#28352d]">
            The Reading Room
            <span className="text-[#d99a70]">.</span>
          </span>
          <span className="block text-[10px] font-medium uppercase tracking-[0.2em] text-[#777d73]">
            Your personal library
          </span>
        </Link>

        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
          <NavLink to="/" className={navLinkClass}>
            Explore Books
          </NavLink>

          <NavLink to="/learning-resources" className={navLinkClass}>
            Learning Resources
          </NavLink>

          <NavLink
            to="/reading-list"
            className={({ isActive }) =>
              `flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition ${
                isActive
                  ? 'border-[#879b83] bg-[#e9ede5] text-[#526b55]'
                  : 'border-[#deded3] bg-white text-[#526b55] hover:bg-[#e9ede5]'
              }`
            }
          >
            <span>Reading List</span>
            <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[#526b55] px-1.5 text-xs font-bold text-white">
              {readingListCount}
            </span>
          </NavLink>

          {isAuthenticated ? (
            <>
              <NavLink to="/booking-calendar" className={navLinkClass}>
                Booking Calendar
              </NavLink>

              {user?.role === 'LIBRARIAN' && (
                <NavLink
                  to="/admin/borrow-requests"
                  className={navLinkClass}
                >
                  Librarian Dashboard
                </NavLink>
              )}

              {user?.role === 'PATRON' && (
                <>
                  <NavLink to="/my-borrowing" className={navLinkClass}>
                    My Borrowing
                  </NavLink>
                  <NavLink to="/space-booking" className={navLinkClass}>
                    Book a Space
                  </NavLink>
                </>
              )}

              <span className="hidden text-sm text-[#777d73] md:inline">
                {user?.name || 'Account'}
              </span>

              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full border border-[#deded3] bg-white px-4 py-2.5 text-sm font-semibold text-[#526b55] transition hover:bg-[#e9ede5]"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-semibold text-[#526b55] transition hover:text-[#d99a70]"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-[#526b55] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3f5843]"
              >
                Create account
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}

export default Navbar
