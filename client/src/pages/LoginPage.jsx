
import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'

function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, isAuthenticated } = useAuth()

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/auth/login`,
        formData,
      )

      login(response.data)

      const destination = location.state?.from || '/'

      navigate(destination, { replace: true })
    } catch (error) {
      const message = error.response?.data?.message

      setError(
        Array.isArray(message)
          ? message.join(', ')
          : message || error.message || 'Unable to log in. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#faf8f3] px-6 py-12">

      <div className="w-full max-w-md">

        <Link
          to="/"
          className="mb-8 block text-center text-2xl font-bold text-[#28352d]"
        >
          The Reading Room<span className="text-[#d99a70]">.</span>
        </Link>

        <section className="rounded-3xl border border-[#e8e5dc] bg-white p-8 shadow-sm sm:p-10">

          <div className="mb-8 text-center">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#879b83]">
              Welcome back
            </p>

            <h1 className="text-3xl font-bold text-[#28352d]">
              Sign in to your account
            </h1>

            <p className="mt-3 text-sm text-[#777d73]">
              Access your reading list and library features.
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

          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-[#526b55]"
              >
                Email address
              </label>

              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                autoComplete="email"
                required
                className="w-full rounded-xl border border-[#deded3] px-4 py-3 text-[#28352d] outline-none transition focus:border-[#879b83] focus:ring-2 focus:ring-[#879b83]/20"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-[#526b55]"
              >
                Password
              </label>

              <input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                className="w-full rounded-xl border border-[#deded3] px-4 py-3 text-[#28352d] outline-none transition focus:border-[#879b83] focus:ring-2 focus:ring-[#879b83]/20"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#526b55] px-5 py-3.5 font-semibold text-white transition hover:bg-[#3f5843] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>

          </form>

          <p className="mt-8 text-center text-sm text-[#777d73]">
            Don't have an account?{' '}
            <Link
              to="/register"
              className="font-semibold text-[#526b55] hover:text-[#d99a70]"
            >
              Create an account
            </Link>
          </p>

        </section>

        <p className="mt-6 text-center text-xs text-[#92958b]">
          Your next great read is waiting.
        </p>

      </div>
    </main>
  )
}

export default LoginPage
