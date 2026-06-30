import React, { Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/common/ProtectedRoute'
import Layout from './components/layout/Layout'

// All pages are lazy-loaded so each lands in its own JS chunk.
const LoginPage    = React.lazy(() => import('./pages/LoginPage'))
const RegisterPage = React.lazy(() => import('./pages/RegisterPage'))
const HomePage     = React.lazy(() => import('./pages/HomePage'))
const ReviewPage   = React.lazy(() => import('./pages/ReviewPage'))

function LoadingFallback() {
  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <div className="text-gray-400 text-sm">Loading…</div>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          {/* Public routes */}
          <Route path="/login"    element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected routes */}
          <Route element={<ProtectedRoute />}>
            <Route
              index
              element={
                <Layout>
                  <HomePage />
                </Layout>
              }
            />
            <Route
              path="review/:sessionId"
              element={
                <Layout>
                  <ReviewPage />
                </Layout>
              }
            />
          </Route>

          <Route path="*" element={<Navigate to="/register" replace />} />
        </Routes>
      </Suspense>
    </AuthProvider>
  )
}
