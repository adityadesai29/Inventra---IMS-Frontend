// src/pages/Register.jsx
import React, { useState, useEffect } from 'react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api' // Axios instance

function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('ADMIN')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (stored) {
      // If already authenticated, redirect away from register page
      navigate('/dashboard')
    }
  }, [navigate])

  function validate() {
    if (!name.trim()) return 'Name is required.'
    if (!email.trim()) return 'Email is required.'
    const re = /\S+@\S+\.\S+/
    if (!re.test(email)) return 'Please enter a valid email.'
    if (!password) return 'Password is required.'
    if (password.length < 6) return 'Password must be at least 6 characters.'
    if (!role) return 'Role is required.'
    return ''
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const err = validate()
    setError(err)
    if (err) return

    const payload = {
      name: name.trim(),
      email: email.trim(),
      password,
      role,
    }

    try {
      const response = await api.post('/users/register', payload)

      // 🔍 Debug: log backend response
      console.log('Registered user DTO:', response.data)

      if (response?.data && response.data.role) {
        // Persist returned UserDTO
        localStorage.setItem('user', JSON.stringify(response.data))
        window.dispatchEvent(new Event('authChanged'))
        alert('Registration successful!')
        navigate('/dashboard')
      } else {
        alert('Registration succeeded but no role returned — check backend DTO')
      }

      // Reset form
      setName('')
      setEmail('')
      setPassword('')
      setRole('ADMIN')
      setError('')
    } catch (error) {
      console.error('Registration error:', error)
      const message =
        error?.response?.data?.message ||
        (typeof error?.response?.data === 'string' ? error.response.data : null) ||
        error.message ||
        'Unexpected error occurred'
      alert('Registration failed: ' + message)
      setError(message)
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 flex items-center justify-center bg-gray-50 py-12 px-4">
        <form
          onSubmit={handleSubmit}
          aria-label="Register form"
          className="w-full max-w-md bg-white p-8 rounded-lg shadow-lg"
        >
          <h1 className="text-2xl font-semibold text-gray-800 text-center mb-6">Register</h1>

          {error && <div className="text-sm text-red-600 mb-4">{error}</div>}

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <input
              className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aditya Desai"
              required
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="aditya@example.com"
              required
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              className="block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter a secure password"
              required
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
            <select
              className="block w-full border border-gray-300 rounded-md px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-400"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="ADMIN">ADMIN</option>
              <option value="STAFF">STAFF</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded-md font-semibold hover:bg-blue-700 transition"
          >
            Register
          </button>

          <div className="mt-4 text-center text-sm text-gray-600">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-600 hover:underline font-medium">
              Login
            </Link>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  )
}

export default Register