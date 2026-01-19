import React, { useState } from 'react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api' // <-- Axios instance

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  function validate() {
    if (!email.trim()) return 'Email is required.'
    const re = /\S+@\S+\.\S+/
    if (!re.test(email)) return 'Please enter a valid email.'
    if (!password) return 'Password is required.'
    if (password.length < 6) return 'Password must be at least 6 characters.'
    return ''
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const err = validate()
    setError(err)
    if (err) return

    const payload = { email: email.trim(), password }

    try {
      const response = await api.post('users/login', payload)
      console.log('Login response:', response.data)

        // Save user DTO in localStorage and dispatch authChanged event
      localStorage.setItem('user', JSON.stringify(response.data))
        window.dispatchEvent(new Event('authChanged'))

      // Reset form
      setEmail('')
      setPassword('')
      setError('')

      // Redirect to dashboard
      navigate('/dashboard')
    } catch (error) {
      console.error('Login error:', error)
      const respData = error?.response?.data
      const message = respData?.message ?? (typeof respData === 'string' ? respData : null) ?? 'Unexpected error occurred'
      setError(message)
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 flex items-center justify-center bg-gray-50 py-12 px-4">
        <form
          onSubmit={handleSubmit}
          aria-label="Login form"
          className="w-full max-w-md bg-white p-8 rounded-lg shadow-lg"
        >
          <h1 className="text-2xl font-semibold text-gray-800 text-center mb-6">Login</h1>

          {error && <div className="text-sm text-red-600 mb-4">{error}</div>}

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded-md font-semibold hover:bg-blue-700 transition"
          >
            Sign in
          </button>

          <div className="mt-4 text-center text-sm text-gray-600">
            Don't have an account?{' '}
            <Link to="/register" className="text-blue-600 hover:underline font-medium">
              Register
            </Link>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  )
}

export default Login