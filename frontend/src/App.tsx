import { Route, Routes } from 'react-router'
import { AuthPage } from './pages/AuthPage.tsx'
import { Home } from './pages/Home.tsx'

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      {/* The keys stop the two pages from sharing typed values and errors. */}
      <Route path="/login" element={<AuthPage key="login" mode="login" />} />
      <Route path="/signup" element={<AuthPage key="signup" mode="signup" />} />
    </Routes>
  )
}
