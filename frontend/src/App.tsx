import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { GlassToaster } from '@/components/liquid-glass/glass-toast'
import { Layout } from '@/components/app/Layout'
import { Spinner } from '@/components/app/ui'
import { AuthProvider, useAuth } from '@/lib/auth'
import { DashboardPage } from '@/pages/DashboardPage'
import { LoginPage } from '@/pages/LoginPage'
import { ProfilePage } from '@/pages/ProfilePage'
import { ResourcePage } from '@/pages/ResourcePage'
import { RideDetailPage } from '@/pages/RideDetailPage'
import { RidesPage } from '@/pages/RidesPage'

function AppRoutes() {
  const { ready, authenticated } = useAuth()
  if (!ready) return <Spinner />
  if (!authenticated) return <LoginPage />
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<DashboardPage />} />
        <Route path="rides" element={<RidesPage />} />
        <Route path="rides/:id" element={<RideDetailPage />} />
        <Route path="bookings" element={<ResourcePage key="bookings" resource="bookings" />} />
        <Route path="payments" element={<ResourcePage key="payments" resource="payments" />} />
        <Route path="reviews" element={<ResourcePage key="reviews" resource="reviews" />} />
        <Route path="complaints" element={<ResourcePage key="complaints" resource="complaints" />} />
        <Route path="notifications" element={<ResourcePage key="notifications" resource="notifications" />} />
        <Route path="users" element={<ResourcePage key="users" resource="users" />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
      <GlassToaster />
    </AuthProvider>
  )
}
