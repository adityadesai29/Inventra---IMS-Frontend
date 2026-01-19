import React, { useEffect, useState, useCallback } from 'react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import api from '../api'

function User() {
  const [users, setUsers] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [searchId, setSearchId] = useState('')
  const [singleUser, setSingleUser] = useState(null)

  const extractErrorMessage = (err, fallback) => {
    const resp = err?.response?.data
    return resp?.message ?? (typeof resp === 'string' ? resp : null) ?? fallback
  }

  const fetchUsers = useCallback(async () => {
    try {
      const response = await api.get('/users')
      setUsers(response.data || [])
    } catch (err) {
      console.error('Error fetching users:', err?.response?.data ?? err)
      setError(extractErrorMessage(err, 'Failed to load users'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  const fetchUserById = async () => {
    if (!searchId) return
    try {
      const response = await api.get(`/users/${searchId}`)
      setSingleUser(response.data)
      setError('')
    } catch (err) {
      console.error('Error fetching user by ID:', err?.response?.data ?? err)
      setError(extractErrorMessage(err, 'Failed to load user'))
      setSingleUser(null)
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      

      <main className="flex-1 bg-gray-50 p-6">
        <h1 className="text-2xl font-bold mb-6">Users</h1>

        {error && <p className="text-red-600 mb-4">{error}</p>}

        {/* Search by ID */}
        <div className="mb-6 flex space-x-2">
          <input
            type="number"
            placeholder="Enter User ID"
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
            className="border rounded px-3 py-2"
          />
          <button
            onClick={fetchUserById}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Search
          </button>
        </div>

        {singleUser && (
          <div className="bg-white shadow rounded-lg p-4 mb-6">
            <h2 className="text-lg font-semibold">User Details</h2>
            <p>ID: {singleUser.id}</p>
            <p>Name: {singleUser.name}</p>
            <p>Email: {singleUser.email}</p>
            <p>Role: {singleUser.role}</p>
          </div>
        )}

        {/* Users Table */}
        {loading ? (
          <p className="text-gray-600">Loading users...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white shadow rounded-lg">
              <thead>
                <tr className="bg-gray-100 text-left">
                  <th className="py-2 px-4">ID</th>
                  <th className="py-2 px-4">Name</th>
                  <th className="py-2 px-4">Email</th>
                  <th className="py-2 px-4">Role</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-t">
                    <td className="py-2 px-4">{u.id}</td>
                    <td className="py-2 px-4">{u.name}</td>
                    <td className="py-2 px-4">{u.email}</td>
                    <td className="py-2 px-4">{u.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      
    </div>
  )
}

export default User