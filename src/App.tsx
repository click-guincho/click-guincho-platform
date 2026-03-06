import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { ScreenLoader } from './components/ui'

import Login           from './pages/Login'
import Onboarding      from './pages/Onboarding'
import AuthCallback    from './pages/AuthCallback'
import ClientDashboard from './pages/ClientDashboard'
import DriverDashboard from './pages/DriverDashboard'
import ActiveRide      from './pages/ActiveRide'
import Payment         from './pages/Payment'
import Receipt         from './pages/Receipt'

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } }
})

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { session, loading } = useAuth()
  if (loading) return <ScreenLoader />
  if (!session) return <Navigate to="/login" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <div className="app-shell">
            <Routes>
              <Route path="/login"         element={<Login />} />
              <Route path="/auth/callback" element={<AuthCallback />} />

              <Route path="/onboarding" element={
                <ProtectedRoute><Onboarding /></ProtectedRoute>
              } />
              <Route path="/client" element={
                <ProtectedRoute><ClientDashboard /></ProtectedRoute>
              } />
              <Route path="/driver" element={
                <ProtectedRoute><DriverDashboard /></ProtectedRoute>
              } />
              <Route path="/ride/:id" element={
                <ProtectedRoute><ActiveRide /></ProtectedRoute>
              } />
              <Route path="/payment/:id" element={
                <ProtectedRoute><Payment /></ProtectedRoute>
              } />
              <Route path="/receipt/:id" element={
                <ProtectedRoute><Receipt /></ProtectedRoute>
              } />

              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </div>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  )
}
