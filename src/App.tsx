import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { Layout } from './components/layout/Layout'
import { ProtectedRoute } from './components/auth/ProtectedRoute'
import { LoginForm } from './components/auth/LoginForm'
import { SignupForm } from './components/auth/SignupForm'

// Pages (will create these next)
import { HomePage } from './pages/HomePage'
import { BookDetailsPage } from './pages/BookDetailsPage'
import { CreateBookPage } from './pages/CreateBookPage'
import { EditBookPage } from './pages/EditBookPage'
import { ProfilePage } from './pages/ProfilePage'
import { MyBooksPage } from './pages/MyBooksPage'
import { WishlistPage } from './pages/WishlistPage'
import { AdminDashboardPage } from './pages/AdminDashboardPage'
import { DebugPage } from './pages/DebugPage'
import VerifyStoragePage from './pages/VerifyStoragePage'

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public routes - no layout */}
          <Route path="/login" element={<LoginForm />} />
          <Route path="/signup" element={<SignupForm />} />
          
          {/* Main routes with layout */}
          <Route
            path="/"
            element={
              <Layout>
                <HomePage />
              </Layout>
            }
          />
          <Route
            path="/books/:id"
            element={
              <Layout>
                <BookDetailsPage />
              </Layout>
            }
          />
          
          {/* Protected routes with layout */}
          <Route
            path="/books/new"
            element={
              <Layout>
                <ProtectedRoute>
                  <CreateBookPage />
                </ProtectedRoute>
              </Layout>
            }
          />
          <Route
            path="/books/:id/edit"
            element={
              <Layout>
                <ProtectedRoute>
                  <EditBookPage />
                </ProtectedRoute>
              </Layout>
            }
          />
          <Route
            path="/profile"
            element={
              <Layout>
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              </Layout>
            }
          />
          <Route
            path="/my-books"
            element={
              <Layout>
                <ProtectedRoute>
                  <MyBooksPage />
                </ProtectedRoute>
              </Layout>
            }
          />
          <Route
            path="/wishlist"
            element={
              <Layout>
                <ProtectedRoute>
                  <WishlistPage />
                </ProtectedRoute>
              </Layout>
            }
          />
          
          {/* Admin only routes */}
          <Route
            path="/admin"
            element={
              <Layout>
                <ProtectedRoute adminOnly>
                  <AdminDashboardPage />
                </ProtectedRoute>
              </Layout>
            }
          />
          
          {/* Debug page */}
          <Route
            path="/debug"
            element={
              <Layout>
                <DebugPage />
              </Layout>
            }
          />
          
          {/* Verify Storage page */}
          <Route
            path="/verify-storage"
            element={
              <Layout>
                <VerifyStoragePage />
              </Layout>
            }
          />
        </Routes>
      </AuthProvider>
    </Router>
  )
}

export default App
