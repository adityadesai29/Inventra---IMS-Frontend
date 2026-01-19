import React, { useEffect, useState, useCallback } from 'react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import api from '../api'

function Dashboard() {
  const [user, setUser] = useState(null)
  const [metrics, setMetrics] = useState({
    products: 0,
    lowStock: 0,
    orders: 0,
    sales: 0,
    suppliers: 0,
    users: 0,
    salesVsPurchases: null,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const extractErrorMessage = (err, fallback = 'Unexpected error occurred') => {
    const resp = err?.response?.data
    if (!resp) return fallback
    if (typeof resp === 'string') return resp
    return resp.message ?? fallback
  }

  const fetchMetrics = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [productsRes, lowStockRes, ordersRes, salesRes, suppliersRes, usersRes, reportRes] = await Promise.all([
        api.get('/products'),
        api.get('/reports/low-stock?threshold=10'),
        api.get('/orders'),
        api.get('/sales'),
        api.get('/suppliers'),
        api.get('/users'),
        api.get('/reports/sales-vs-purchases'),
      ])

      setMetrics({
        products: Array.isArray(productsRes.data) ? productsRes.data.length : Number(productsRes.data) || 0,
        lowStock: Array.isArray(lowStockRes.data) ? lowStockRes.data.length : Number(lowStockRes.data) || 0,
        orders: Array.isArray(ordersRes.data) ? ordersRes.data.length : Number(ordersRes.data) || 0,
        sales: Array.isArray(salesRes.data) ? salesRes.data.length : Number(salesRes.data) || 0,
        suppliers: Array.isArray(suppliersRes.data) ? suppliersRes.data.length : Number(suppliersRes.data) || 0,
        users: Array.isArray(usersRes.data) ? usersRes.data.length : Number(usersRes.data) || 0,
        salesVsPurchases: (() => {
          const r = reportRes.data || {}
          console.debug('reports/sales-vs-purchases response (dashboard):', r)

          const sumArrayAmounts = (arr) => {
            if (!Array.isArray(arr)) return null
            return arr.reduce((acc, item) => {
              const val = item?.amount ?? item?.total ?? item?.value ?? 0
              return acc + (typeof val === 'number' ? val : parseFloat(val) || 0)
            }, 0)
          }

          return {
            salesTotal:
              (typeof r.salesTotal === 'number' && r.salesTotal) ||
              (typeof r.totalSales === 'number' && r.totalSales) ||
              (typeof r.sales === 'number' && r.sales) ||
              (typeof r.salesAmount === 'number' && r.salesAmount) ||
              (Array.isArray(r.sales) && sumArrayAmounts(r.sales)) ||
              0,
            purchaseTotal:
              (typeof r.purchaseTotal === 'number' && r.purchaseTotal) ||
              (typeof r.totalPurchases === 'number' && r.totalPurchases) ||
              (typeof r.purchases === 'number' && r.purchases) ||
              (typeof r.purchaseAmount === 'number' && r.purchaseAmount) ||
              (Array.isArray(r.purchases) && sumArrayAmounts(r.purchases)) ||
              (Array.isArray(r.purchaseList) && sumArrayAmounts(r.purchaseList)) ||
              0,
          }
        })(),
      })
    } catch (err) {
      const msg = extractErrorMessage(err)
      console.error('Error fetching metrics:', err)
      setError(msg)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    if (storedUser) setUser(JSON.parse(storedUser))

    // initial fetch
    fetchMetrics()

    // refresh when auth changes (login/logout across app)
    const onAuthChanged = () => {
      const su = localStorage.getItem('user')
      setUser(su ? JSON.parse(su) : null)
      fetchMetrics()
    }

    window.addEventListener('storage', onAuthChanged)
    window.addEventListener('authChanged', onAuthChanged)
    return () => {
      window.removeEventListener('storage', onAuthChanged)
      window.removeEventListener('authChanged', onAuthChanged)
    }
  }, [fetchMetrics])

  return (
    <div className="min-h-screen flex flex-col">
      

      <main className="flex-1 bg-gray-50 p-6">
        <h1 className="text-3xl font-bold mb-6">Welcome {user?.name || 'User'} 👋</h1>
        <p className="text-gray-600 mb-4">Role: {user?.role || 'N/A'}</p>

        {loading && (
          <div className="mb-4 text-sm text-gray-700">Loading dashboard data…</div>
        )}

        {error && (
          <div className="mb-4 text-sm text-red-600">{error}</div>
        )}

        {/* Metric cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-semibold">Products</h2>
            <p className="text-2xl font-bold mt-2">{metrics.products}</p>
          </div>
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-semibold">Low Stock</h2>
            <p className="text-2xl font-bold mt-2">{metrics.lowStock}</p>
          </div>
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-semibold">Orders</h2>
            <p className="text-2xl font-bold mt-2">{metrics.orders}</p>
          </div>
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-semibold">Sales</h2>
            <p className="text-2xl font-bold mt-2">{metrics.sales}</p>
          </div>
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-semibold">Suppliers</h2>
            <p className="text-2xl font-bold mt-2">{metrics.suppliers}</p>
          </div>
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-semibold">Users</h2>
            <p className="text-2xl font-bold mt-2">{metrics.users}</p>
          </div>
        </div>

        {/* Sales vs Purchases summary */}
        {metrics.salesVsPurchases && (
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-semibold mb-4">Sales vs Purchases</h2>
            <p className="text-gray-700">
              Sales: {metrics.salesVsPurchases.salesTotal} | Purchases: {metrics.salesVsPurchases.purchaseTotal}
            </p>
          </div>
        )}
      </main>

      
    </div>
  )
}

export default Dashboard