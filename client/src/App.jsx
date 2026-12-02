
import { Routes, Route } from 'react-router-dom'

import { ReadingListProvider } from './context/ReadingListContext'
import { AuthProvider } from './context/AuthContext'

import HomePage from './pages/HomePage'
import BookDetail from './pages/BookDetail'
import ReadingListPage from './pages/ReadingListPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import SpaceBookingPage from './pages/SpaceBookingPage'

import ProtectedRoute from './components/ProtectedRoute'

function App() {
  return (
    <AuthProvider>
      <ReadingListProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/books/:id" element={<BookDetail />} />
          <Route path="/reading-list" element={<ReadingListPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected routes */}
          <Route
            path="/space-booking"
            element={
              <ProtectedRoute>
                <SpaceBookingPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </ReadingListProvider>
    </AuthProvider>
  )
}

export default App
