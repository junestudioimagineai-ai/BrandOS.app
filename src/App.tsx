import React, { Suspense, useEffect, useState } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'
import { useTheme } from './hooks/useTheme'
import ErrorBoundary from './components/ui/ErrorBoundary'
import Spinner from './components/ui/Spinner'
import AppShell from './components/layout/AppShell'

// Lazy load all pages
const Landing = React.lazy(() => import('./pages/Landing'))
const Onboarding = React.lazy(() => import('./pages/Onboarding'))
const Dashboard = React.lazy(() => import('./pages/Dashboard'))
const BrandBrain = React.lazy(() => import('./pages/BrandBrain'))
const ContentEngine = React.lazy(() => import('./pages/ContentEngine'))
const ContentCalendar = React.lazy(() => import('./pages/ContentCalendar'))
const BusinessStack = React.lazy(() => import('./pages/BusinessStack'))
const Marketplace = React.lazy(() => import('./pages/Marketplace'))
const Analytics = React.lazy(() => import('./pages/Analytics'))
const Wallet = React.lazy(() => import('./pages/Wallet'))
const Settings = React.lazy(() => import('./pages/Settings'))
const Admin = React.lazy(() => import('./pages/Admin'))

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#080808]">
      <Spinner size="lg" />
    </div>
  )
}

function ProtectedRoute({ children, requireAdmin = false }: { children: React.ReactNode, requireAdmin?: boolean }) {
  const { user, loading, brandProfile, isAdmin } = useAuth()
  const location = useLocation()

  if (loading) {
    return <PageLoader />
  }

  if (!user) {
    return <Navigate to="/" state={{ from: location }} replace />
  }

  if (requireAdmin && !isAdmin) {
    return <Navigate to="/dashboard" replace />
  }

  if (!brandProfile && location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />
  }

  return <>{children}</>
}

function AppContent() {
  const { user, loading, brandProfile } = useAuth()
  const { theme } = useTheme()
  const location = useLocation()

  useEffect(() => {
    document.documentElement.className = theme === 'system' 
      ? window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
      : theme
  }, [theme])

  if (loading) {
    return <PageLoader />
  }

  const isOnboarding = location.pathname === '/onboarding'

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Landing />} />
      
      {/* Protected Routes */}
      <Route path="/onboarding" element={
        <ProtectedRoute>
          <Onboarding />
        </ProtectedRoute>
      } />
      
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <AppShell><Dashboard /></AppShell>
        </ProtectedRoute>
      } />
      
      <Route path="/brand-brain" element={
        <ProtectedRoute>
          <AppShell><BrandBrain /></AppShell>
        </ProtectedRoute>
      } />
      
      <Route path="/content-engine" element={
        <ProtectedRoute>
          <AppShell><ContentEngine /></AppShell>
        </ProtectedRoute>
      } />
      
      <Route path="/content-calendar" element={
        <ProtectedRoute>
          <AppShell><ContentCalendar /></AppShell>
        </ProtectedRoute>
      } />
      
      <Route path="/business-stack" element={
        <ProtectedRoute>
          <AppShell><BusinessStack /></AppShell>
        </ProtectedRoute>
      } />
      
      <Route path="/marketplace" element={
        <ProtectedRoute>
          <AppShell><Marketplace /></AppShell>
        </ProtectedRoute>
      } />
      
      <Route path="/analytics" element={
        <ProtectedRoute>
          <AppShell><Analytics /></AppShell>
        </ProtectedRoute>
      } />
      
      <Route path="/wallet" element={
        <ProtectedRoute>
          <AppShell><Wallet /></AppShell>
        </ProtectedRoute>
      } />
      
      <Route path="/settings" element={
        <ProtectedRoute>
          <AppShell><Settings /></AppShell>
        </ProtectedRoute>
      } />
      
      {/* Admin Route */}
      <Route path="/admin" element={
        <ProtectedRoute requireAdmin>
          <AppShell admin><Admin /></AppShell>
        </ProtectedRoute>
      } />
      
      {/* 404 Route */}
      <Route path="*" element={
        <div className="min-h-screen flex items-center justify-center bg-[#080808] text-white">
          <div className="text-center">
            <h1 className="text-6xl font-bold mb-4">404</h1>
            <p className="text-xl text-white/60 mb-6">Page not found</p>
            <a href="/" className="text-indigo-500 hover:text-indigo-400 underline">
              Go back home
            </a>
          </div>
        </div>
      } />
    </Routes>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  )
}
