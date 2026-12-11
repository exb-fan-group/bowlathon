import { Outlet, Route, Routes } from 'react-router'
import { Navbar } from './components/Navbar.tsx'
import { AuthPage } from './pages/AuthPage.tsx'
import { Home } from './pages/Home.tsx'

function AppLayout() {
  return (
    <div className="min-h-screen bg-brand-light/20 bg-[url('/images/puzzle-background.svg')] bg-repeat bg-[length:360px_auto] text-brand-dark">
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
    </Routes>
  )
}
