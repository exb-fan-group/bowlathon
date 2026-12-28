import { Outlet, Route, Routes } from 'react-router'
import { Navbar } from './components/Navbar.tsx'
import { AuthPage } from './pages/AuthPage.tsx'
import { Home } from './pages/Home.tsx'
import { Dashboard } from './pages/Dashboard.tsx'
import { DashboardLayout } from './components/dashboard/DashboardLayout.tsx'

function AppLayout() {
  return (
    <div className="min-h-screen bg-page bg-[url('/images/puzzle-background.svg')] bg-repeat bg-[length:1080px_auto] text-text-body">
      <Navbar />
      <main>
        <Outlet />
      </main>
    </div>
  )
}

export function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Home />} />
        {/* The keys stop the two pages from sharing typed values and errors. */}
        <Route path="/login" element={<AuthPage key="login" mode="login" />} />
        <Route path="/signup" element={<AuthPage key="signup" mode="signup" />} />
      </Route>
      {/* Keep the Player Hub shell separate from public landing/auth navigation. */}
      <Route element={<DashboardLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
      </Route>
    </Routes>
  )
}
