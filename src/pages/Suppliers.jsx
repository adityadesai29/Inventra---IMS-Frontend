import React, { useEffect, useState, useCallback } from 'react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import api from '../api'

function Suppliers() {
  const [suppliers, setSuppliers] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  // Form state for create/update
  const [form, setForm] = useState({ id: null, name: '', phone: '', email: '', active: true })

  // Search states
  const [searchId, setSearchId] = useState('')
  const [searchName, setSearchName] = useState('')
  const [searchPhone, setSearchPhone] = useState('')
  const [singleSupplier, setSingleSupplier] = useState(null)

  const extractErrorMessage = (err, fallback) => {
    const resp = err?.response?.data
    return resp?.message ?? (typeof resp === 'string' ? resp : null) ?? fallback
  }

  const fetchAllSuppliers = useCallback(async () => {
    try {
      const response = await api.get('/suppliers')
      setSuppliers(response.data || [])
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load suppliers'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAllSuppliers()
  }, [fetchAllSuppliers])

  // POST /suppliers
  const createSupplier = async (e) => {
    e.preventDefault()
    try {
      // Client-side validation to match backend SupplierDTO
      const phoneTrim = (form.phone || '').toString().trim()
      if (!/^[0-9]{10}$/.test(phoneTrim)) {
        setError('Phone must be 10 digits')
        return
      }

      const emailTrim = (form.email || '').toString().trim()
      if (emailTrim && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrim)) {
        setError('Email must be valid')
        return
      }

      const payload = {
        name: (form.name || '').toString().trim(),
        phone: phoneTrim,
        email: emailTrim || null,
        active: !!form.active
      }

      if (form.id) {
        // PUT /suppliers/{id}
        await api.put(`/suppliers/${form.id}`, payload)
        alert('Supplier updated successfully!')
      } else {
        await api.post('/suppliers', payload)
        alert('Supplier created successfully!')
      }
      setForm({ id: null, name: '', phone: '', email: '', active: true })
      fetchAllSuppliers()
      setError('')
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to save supplier'))
    }
  }

  const handleEdit = (supplier) => {
    setForm({
      id: supplier.id ?? null,
      name: supplier.name ?? '',
      phone: supplier.phone ?? '',
      email: supplier.email ?? '',
      active: supplier.active ?? true
    })
  }

  // DELETE /suppliers/{id}
  const deleteSupplier = async (id) => {
    if (!window.confirm('Are you sure you want to delete this supplier?')) return
    try {
      await api.delete(`/suppliers/${id}`)
      alert('Supplier deleted successfully!')
      fetchAllSuppliers()
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to delete supplier'))
    }
  }

  // GET /suppliers/{id}
  const fetchSupplierById = async () => {
    if (!searchId) return
    try {
      const response = await api.get(`/suppliers/${searchId}`)
      setSingleSupplier(response.data)
      setError('')
    } catch (err) {
      setError(extractErrorMessage(err, 'Supplier not found'))
      setSingleSupplier(null)
    }
  }

  // GET /suppliers/search?name=XYZ
  const fetchSuppliersByName = async () => {
    if (!searchName) return
    try {
      const response = await api.get(`/suppliers/search?name=${encodeURIComponent(searchName)}`)
      setSuppliers(response.data || [])
      setError('')
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to fetch by name'))
    }
  }

  // GET /suppliers/phone/{phone}
  const fetchSuppliersByPhone = async () => {
    if (!searchPhone) return
    try {
      const response = await api.get(`/suppliers/phone/${encodeURIComponent(searchPhone)}`)
      setSuppliers(response.data || [])
      setError('')
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to fetch by phone'))
    }
  }

  const clearSearch = () => {
    setSearchId('')
    setSearchName('')
    setSearchPhone('')
    setSingleSupplier(null)
    setError('')
    fetchAllSuppliers()
  }

  return (
    <div className="min-h-screen flex flex-col">
      

      <main className="flex-1 bg-gray-50 p-6">
        <h1 className="text-2xl font-bold mb-6">Suppliers</h1>
        {error && <p className="text-red-600 mb-4">{error}</p>}

        {/* Create/Update Form */}
        <form onSubmit={createSupplier} className="bg-white shadow rounded-lg p-4 mb-6">
          <h2 className="text-lg font-semibold mb-4">{form.id ? 'Update Supplier' : 'Create Supplier'}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="text"
              placeholder="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="border rounded px-3 py-2"
              required
            />
            <input
              type="text"
              inputMode="numeric"
              placeholder="Phone (10 digits)"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="border rounded px-3 py-2"
              required
            />
            <input
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="border rounded px-3 py-2"
              required
            />
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={!!form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
              />
              <span>Active</span>
            </label>
          </div>
          <button type="submit" className="mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            {form.id ? 'Update' : 'Create'}
          </button>
        </form>

        {/* Search Options */}
        <div className="bg-white shadow rounded-lg p-4 mb-6 space-y-4">
          <h2 className="text-lg font-semibold mb-4">Search Suppliers</h2>
          <div className="flex space-x-2">
            <input type="number" placeholder="Supplier ID" value={searchId} onChange={(e) => setSearchId(e.target.value)} className="border rounded px-3 py-2" />
            <button onClick={fetchSupplierById} className="bg-blue-600 text-white px-4 py-2 rounded">By ID</button>
          </div>
          <div className="flex space-x-2">
            <button onClick={clearSearch} className="bg-gray-100 px-4 py-2 rounded">Clear</button>
          </div>
          <div className="flex space-x-2">
            <input type="text" placeholder="Name" value={searchName} onChange={(e) => setSearchName(e.target.value)} className="border rounded px-3 py-2" />
            <button onClick={fetchSuppliersByName} className="bg-blue-600 text-white px-4 py-2 rounded">By Name</button>
          </div>
          <div className="flex space-x-2">
            <input type="text" placeholder="Phone" value={searchPhone} onChange={(e) => setSearchPhone(e.target.value)} className="border rounded px-3 py-2" />
            <button onClick={fetchSuppliersByPhone} className="bg-blue-600 text-white px-4 py-2 rounded">By Phone</button>
          </div>
        </div>

        {/* Single Supplier */}
        {singleSupplier && (
          <div className="bg-white shadow rounded-lg p-4 mb-6">
            <h2 className="text-lg font-semibold">Supplier Details</h2>
            <p>ID: {singleSupplier.id}</p>
            <p>Name: {singleSupplier.name}</p>
            <p>Phone: {singleSupplier.phone}</p>
            <p>Email: {singleSupplier.email}</p>
            <p>Status: {singleSupplier.active ? 'Active' : 'Inactive'}</p>
          </div>
        )}

        {/* Suppliers Table */}
        {loading ? (
          <p className="text-gray-600">Loading suppliers...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white shadow rounded-lg">
              <thead>
                <tr className="bg-gray-100 text-left">
                  <th className="py-2 px-4">ID</th>
                  <th className="py-2 px-4">Name</th>
                  <th className="py-2 px-4">Phone</th>
                  <th className="py-2 px-4">Email</th>
                  <th className="py-2 px-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {suppliers.map((s) => (
                  <tr key={s.id} className="border-t">
                    <td className="py-2 px-4">{s.id}</td>
                    <td className="py-2 px-4">{s.name}</td>
                    <td className="py-2 px-4">{s.phone}</td>
                    <td className="py-2 px-4">{s.email}</td>
                    <td className="py-2 px-4">{s.active ? 'Active' : 'Inactive'}</td>
                    <td className="py-2 px-4 space-x-2">
                      <button onClick={() => handleEdit(s)} className="bg-yellow-500 text-white px-2 py-1 rounded hover:bg-yellow-600">Edit</button>
                      <button onClick={() => deleteSupplier(s.id)} className="bg-red-600 text-white px-2 py-1 rounded hover:bg-red-700">Delete</button>
                    </td>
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

export default Suppliers