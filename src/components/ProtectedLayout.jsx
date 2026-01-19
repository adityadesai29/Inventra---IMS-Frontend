import React from 'react'
import { Navigate } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'
import Footer from './Footer'

function ProtectedLayout({ children }) {
  let user = null

  try {
    const storedUser = localStorage.getItem('user')
    if (storedUser) {
      user = JSON.parse(storedUser)
    }
  } catch {
    user = null
  }

  const isAuthenticated = !!user

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-100">
      {/* Header spans full width */}
      <Header />

      {/* Middle section: sidebar + content */}
      <div className="flex flex-1">
        <Sidebar role={user?.role || 'guest'} />
        <main className="flex-1 p-6">{children}</main>
      </div>

      {/* Footer spans full width */}
      <Footer />
    </div>
  )
}

export default ProtectedLayout