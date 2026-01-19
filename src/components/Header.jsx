// src/components/Header.jsx
import React, { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'

function Header() {
  const navigate = useNavigate()
  const location = useLocation()

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user')) || null
    } catch {
      return null
    }
  })

  const isAuthenticated = Boolean(user)

  const handleLogin = () => navigate('/login')
  const handleRegister = () => navigate('/register')
  const handleHome = () => navigate('/')
  const handleLogout = () => {
    localStorage.removeItem('user')
    setUser(null)
    window.dispatchEvent(new Event('authChanged'))
    navigate('/login') // make sure /login route shows login form
  }

  useEffect(() => {
    const onAuthChanged = () => {
      try {
        setUser(JSON.parse(localStorage.getItem('user')) || null)
      } catch {
        setUser(null)
      }
    }
    window.addEventListener('storage', onAuthChanged)
    window.addEventListener('authChanged', onAuthChanged)
    return () => {
      window.removeEventListener('storage', onAuthChanged)
      window.removeEventListener('authChanged', onAuthChanged)
    }
  }, [])

  // Show login/register on welcome, login, and register pages
  const onWelcomeOrAuthPage =
    location.pathname === '/' ||
    location.pathname === '/login' ||
    location.pathname === '/register'

  return (
    <header className="bg-blue-700 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* App Name */}
        <button
          onClick={handleHome}
          className="text-2xl font-extrabold tracking-tight focus:outline-none hover:text-yellow-300 transition text-left"
        >
          Inventra
        </button>

        {/* Right Side */}
        <div className="flex items-center space-x-3">
          {onWelcomeOrAuthPage ? (
            <>
              <button
                onClick={handleLogin}
                className="bg-yellow-300 text-blue-900 px-5 py-2 rounded-md text-sm
                           border border-transparent shadow-sm
                           transition-transform duration-200 ease-out
                           hover:scale-105 hover:shadow-md
                           focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-400"
              >
                Login
              </button>
              <button
                onClick={handleRegister}
                className="bg-yellow-300 text-blue-900 px-5 py-2 rounded-md text-sm
                           border border-transparent shadow-sm
                           transition-transform duration-200 ease-out
                           hover:scale-105 hover:shadow-md
                           focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-400"
              >
                Register
              </button>
            </>
          ) : isAuthenticated ? (
            <>
              <span className="text-sm">
                Welcome, <span className="font-semibold">{user?.name || 'User'}</span>
              </span>
              <button
                onClick={handleLogout}
                className="bg-yellow-300 text-blue-900 px-5 py-2 rounded-md text-sm
                           border border-transparent shadow-sm
                           transition-transform duration-200 ease-out
                           hover:scale-105 hover:shadow-md
                           focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-400"
              >
                Logout
              </button>
            </>
          ) : null}
        </div>
      </div>
    </header>
  )
}

export default Header