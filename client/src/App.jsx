import { Routes, Route } from 'react-router-dom'

import { AuthProvider } from './context/AuthContext'
import { ReadingListProvider } from './context/ReadingListContext'

import HomePage from './pages/HomePage'
import BookDetail from './pages/BookDetail'
import ReadingListPage from './pages/ReadingListPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import SpaceBookingPage from './pages/SpaceBookingPage'
import BookingCalendarPage from './pages/BookingCalendarPage'
import MyBorrowingPage from './pages/MyBorrowingPage'
import AdminBorrowRequestsPage from './pages/AdminBorrowRequestsPage'
import LearningResourcesPage from './pages/LearningResourcesPage'

import ProtectedRoute from './components/ProtectedRoute'

function App() {
  return (
    <AuthProvider>
      <ReadingListProvider>
        <Routes>
          <Route path="/" element={<HomePage />} />

          <Route path="/books/:id" element={<BookDetail />} />

          <Route path="/reading-list" element={<ReadingListPage />} />

          <Route path="/learning-resources" element={<LearningResourcesPage />} />

          <Route path="/login" element={<LoginPage />} />

          <Route path="/register" element={<RegisterPage />} />

          <Route
            path="/space-booking"
            element={
              <ProtectedRoute requiredRole="PATRON">
                <SpaceBookingPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/booking-calendar"
            element={
              <ProtectedRoute>
                <BookingCalendarPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/my-borrowing"
            element={
              <ProtectedRoute requiredRole="PATRON">
                <MyBorrowingPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/borrow-requests"
            element={
              <ProtectedRoute requiredRole="LIBRARIAN">
                <AdminBorrowRequestsPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </ReadingListProvider>
    </AuthProvider>
  )
}

export default App
