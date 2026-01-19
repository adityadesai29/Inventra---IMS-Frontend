import React, { useEffect, useState, useCallback } from 'react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import api from '../api'

function Sales() {
  const [sales, setSales] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  // Form state for recording a sale
  const [form, setForm] = useState({ productId: '', quantitySold: '', saleDate: '' })

  // Search states
  const [searchId, setSearchId] = useState('')
  const [searchProductId, setSearchProductId] = useState('')
  const [searchName, setSearchName] = useState('')
  const [searchCategory, setSearchCategory] = useState('')
  const [dateRange, setDateRange] = useState({ start: '', end: '' })

  const [singleSale, setSingleSale] = useState(null)

  // fetchAllSales is declared below; run initial fetch after it's defined

  // Helper to extract backend error message
  const extractErrorMessage = (err, fallback) => {
    const resp = err?.response?.data
    return resp?.message ?? (typeof resp === 'string' ? resp : null) ?? fallback
  }

  // GET /sales
  const fetchAllSales = useCallback(async () => {
    try {
      const response = await api.get('/sales')
      setSales(response.data || [])
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load sales'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAllSales()
  }, [fetchAllSales])

  // POST /sales
  const recordSale = async (e) => {
    e.preventDefault()
    try {
      // Client-side validation to match SaleDTO
      const qty = form.quantitySold === '' ? null : parseInt(form.quantitySold, 10)
      if (!qty || qty <= 0) {
        setError('Quantity sold is required and must be greater than 0')
        return
      }
      if (!form.saleDate) {
        setError('Sale date is required')
        return
      }

      const payload = {
        productId: form.productId === '' ? null : parseInt(form.productId, 10),
        quantitySold: qty,
        saleDate: form.saleDate // YYYY-MM-DD
      }

      await api.post('/sales', payload)
      alert('Sale recorded successfully!')
      setForm({ productId: '', quantitySold: '', saleDate: '' })
      fetchAllSales()
      setError('')
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to record sale'))
    }
  }

  // GET /sales/{id}
  const fetchSaleById = async () => {
    if (!searchId) return
    try {
      const response = await api.get(`/sales/${searchId}`)
      setSingleSale(response.data)
      setError('')
    } catch (err) {
      setError(extractErrorMessage(err, 'Sale not found'))
      setSingleSale(null)
    }
  }

  // GET /sales/product/{productId}
  const fetchSalesByProductId = async () => {
    if (!searchProductId) return
    try {
      const response = await api.get(`/sales/product/${searchProductId}`)
      setSales(response.data || [])
      setError('')
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to fetch by product ID'))
    }
  }

  // GET /sales/product-name?name=XYZ
  const fetchSalesByName = async () => {
    if (!searchName) return
    try {
      const response = await api.get(`/sales/product-name?name=${encodeURIComponent(searchName)}`)
      setSales(response.data || [])
      setError('')
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to fetch by name'))
    }
  }

  // GET /sales/product-category?category=XYZ
  const fetchSalesByCategory = async () => {
    if (!searchCategory) return
    try {
      const response = await api.get(`/sales/product-category?category=${encodeURIComponent(searchCategory)}`)
      setSales(response.data || [])
      setError('')
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to fetch by category'))
    }
  }

  // GET /sales/product-name-category?name=XYZ&category=ABC
  const fetchSalesByNameAndCategory = async () => {
    if (!searchName || !searchCategory) return
    try {
      const response = await api.get(`/sales/product-name-category?name=${encodeURIComponent(searchName)}&category=${encodeURIComponent(searchCategory)}`)
      setSales(response.data || [])
      setError('')
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to fetch by name+category'))
    }
  }

  // GET /sales/date-range?start=YYYY-MM-DD&end=YYYY-MM-DD
  const fetchSalesByDateRange = async () => {
    if (!dateRange.start || !dateRange.end) return
    try {
      const response = await api.get(`/sales/date-range?start=${dateRange.start}&end=${dateRange.end}`)
      setSales(response.data || [])
      setError('')
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to fetch by date range'))
    }
  }

  const clearSearch = () => {
    setSearchId('')
    setSearchProductId('')
    setSearchName('')
    setSearchCategory('')
    setDateRange({ start: '', end: '' })
    setSingleSale(null)
    setError('')
    fetchAllSales()
  }

  return (
    <div className="min-h-screen flex flex-col">


      <main className="flex-1 bg-gray-50 p-6">
        <h1 className="text-2xl font-bold mb-6">Sales</h1>
        {error && <p className="text-red-600 mb-4">{error}</p>}

        {/* Record Sale Form */}
        <form onSubmit={recordSale} className="bg-white shadow rounded-lg p-4 mb-6">
          <h2 className="text-lg font-semibold mb-4">Record Sale</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="number"
              placeholder="Product ID"
              value={form.productId}
              onChange={(e) => setForm({ ...form, productId: e.target.value })}
              className="border rounded px-3 py-2"
              required
            />
            <input
              type="number"
              placeholder="Quantity Sold"
              value={form.quantitySold}
              onChange={(e) => setForm({ ...form, quantitySold: e.target.value })}
              className="border rounded px-3 py-2"
              required
            />
            <input
              type="date"
              value={form.saleDate}
              onChange={(e) => setForm({ ...form, saleDate: e.target.value })}
              className="border rounded px-3 py-2"
              required
            />
          </div>
          <button type="submit" className="mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            Record
          </button>
        </form>

        {/* Search Options */}
        <div className="bg-white shadow rounded-lg p-4 mb-6 space-y-4">
          <h2 className="text-lg font-semibold mb-4">Search Sales</h2>

          <div className="flex space-x-2">
            <input
              type="number"
              placeholder="Sale ID"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              className="border rounded px-3 py-2"
            />
            <button
              type="button"
              onClick={fetchSaleById}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              By ID
            </button>

            <input
              type="number"
              placeholder="Product ID"
              value={searchProductId}
              onChange={(e) => setSearchProductId(e.target.value)}
              className="border rounded px-3 py-2 ml-4"
            />
            <button
              type="button"
              onClick={fetchSalesByProductId}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              By Product
            </button>
          </div>

          <div className="flex space-x-2">
            <input
              type="text"
              placeholder="Product Name"
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
              className="border rounded px-3 py-2"
            />
            <input
              type="text"
              placeholder="Category"
              value={searchCategory}
              onChange={(e) => setSearchCategory(e.target.value)}
              className="border rounded px-3 py-2"
            />
            <button
              type="button"
              onClick={fetchSalesByNameAndCategory}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              By Name+Category
            </button>
            <button
              type="button"
              onClick={fetchSalesByName}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              By Name Only
            </button>
            <button
              type="button"
              onClick={fetchSalesByCategory}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              By Category Only
            </button>
          </div>

          <div className="flex space-x-2 items-center">
            <label className="text-sm">Start</label>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              className="border rounded px-3 py-2"
            />
            <label className="text-sm">End</label>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              className="border rounded px-3 py-2"
            />
            <button
              type="button"
              onClick={fetchSalesByDateRange}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              By Date Range
            </button>
            <button
              type="button"
              onClick={clearSearch}
              className="bg-gray-100 px-4 py-2 rounded hover:bg-gray-200"
            >
              Clear
            </button>
          </div>
        </div>

        {/* Single Sale view */}
        {singleSale && (
          <div className="bg-white shadow rounded-lg p-4 mb-6">
            <h3 className="text-lg font-semibold mb-2">Sale #{singleSale.id}</h3>
            <p>Product ID: {singleSale.productId}</p>
            <p>Quantity: {singleSale.quantity}</p>
            <p>Date: {singleSale.date}</p>
          </div>
        )}

        {/* Sales table */}
        <div className="bg-white shadow rounded-lg p-4">
          <h2 className="text-lg font-semibold mb-4">All Sales</h2>
          {loading ? (
            <p>Loading...</p>
          ) : sales.length === 0 ? (
            <p>No sales found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full table-auto">
                <thead>
                  <tr className="text-left">
                    <th className="px-2 py-2">ID</th>
                    <th className="px-2 py-2">Product</th>
                    <th className="px-2 py-2">Quantity</th>
                    <th className="px-2 py-2">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.map((s) => (
                    <tr key={s.id} className="border-t">
                      <td className="px-2 py-2">{s.id}</td>
                      <td className="px-2 py-2">{s.productId}</td>
                      <td className="px-2 py-2">{s.quantitySold ?? s.quantity}</td>
                      <td className="px-2 py-2">{s.saleDate ?? s.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>


    </div>
  )
}

export default Sales