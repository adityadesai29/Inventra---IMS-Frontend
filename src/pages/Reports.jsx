import React, { useEffect, useState } from 'react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import api from '../api'

function Reports() {
  const [lowStock, setLowStock] = useState([])
  const [salesVsPurchases, setSalesVsPurchases] = useState(null)
  const [error, setError] = useState('')
  const [threshold, setThreshold] = useState(10)

  const extractErrorMessage = (err) => {
    const resp = err?.response?.data
    return resp?.message ?? (typeof resp === 'string' ? resp : null) ?? 'Unexpected error occurred'
  }

  useEffect(() => {
    const fetchReports = async () => {
      // fetch low stock
      try {
        const lowStockRes = await api.get(`/reports/low-stock?threshold=${threshold}`)
        setLowStock(lowStockRes.data || [])
      } catch (err) {
        console.error('Low stock report error:', err?.response?.data ?? err)
        setError(extractErrorMessage(err))
      }

      // fetch sales vs purchases
      try {
        const salesVsPurchasesRes = await api.get('/reports/sales-vs-purchases')
        const r = salesVsPurchasesRes.data || {}
        console.debug('reports/sales-vs-purchases response:', r)

        const sumArrayAmounts = (arr) => {
          if (!Array.isArray(arr)) return null
          return arr.reduce((acc, item) => {
            const val = item?.amount ?? item?.total ?? item?.value ?? 0
            return acc + (typeof val === 'number' ? val : parseFloat(val) || 0)
          }, 0)
        }

        const salesTotal =
          (typeof r.salesTotal === 'number' && r.salesTotal) ||
          (typeof r.totalSales === 'number' && r.totalSales) ||
          (typeof r.sales === 'number' && r.sales) ||
          (typeof r.salesAmount === 'number' && r.salesAmount) ||
          (Array.isArray(r.sales) && sumArrayAmounts(r.sales)) ||
          0

        const purchaseTotal =
          (typeof r.purchaseTotal === 'number' && r.purchaseTotal) ||
          (typeof r.totalPurchases === 'number' && r.totalPurchases) ||
          (typeof r.purchases === 'number' && r.purchases) ||
          (typeof r.purchaseAmount === 'number' && r.purchaseAmount) ||
          (Array.isArray(r.purchases) && sumArrayAmounts(r.purchases)) ||
          (Array.isArray(r.purchaseList) && sumArrayAmounts(r.purchaseList)) ||
          0

        setSalesVsPurchases({ salesTotal, purchaseTotal })
      } catch (err) {
        console.error('Sales vs purchases report error:', err?.response?.data ?? err)
        setError(extractErrorMessage(err))
      }
    }

    fetchReports()
  }, [threshold])

  return (
    <div className="min-h-screen flex flex-col">
      
      <main className="flex-1 bg-gray-50 p-6">
        <h1 className="text-2xl font-bold mb-6">Reports</h1>
        {error && <p className="text-red-600 mb-4">{error}</p>}

        {/* Low Stock Report */}
        <div className="bg-white shadow rounded-lg p-4 mb-6">
          <h2 className="text-lg font-semibold mb-4">Low Stock Report</h2>
          <div className="flex items-center gap-2 mb-3">
            <label className="text-sm">Threshold</label>
            <input
              type="number"
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="border rounded px-3 py-1 w-24"
            />
            <button onClick={() => { setError(''); /* effect will refetch when threshold changes */ }} className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700">Apply</button>
          </div>

          {lowStock.length === 0 ? (
            <p className="text-gray-600">No low-stock products.</p>
          ) : (
            <ul className="space-y-2">
              {lowStock.map((p) => (
                <li key={p.id} className="flex justify-between border rounded px-3 py-2">
                  <span className="font-medium">{p.name}</span>
                  <span className="text-sm text-gray-700">Quantity: {p.quantity ?? p.stock}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Sales vs Purchases */}
        {salesVsPurchases && (
          <div className="bg-white shadow rounded-lg p-4">
            <h2 className="text-lg font-semibold mb-4">Sales vs Purchases</h2>
              <p>Sales Total: {typeof salesVsPurchases.salesTotal === 'number' ? salesVsPurchases.salesTotal : 0}</p>
              <p>Purchases Total: {typeof salesVsPurchases.purchaseTotal === 'number' ? salesVsPurchases.purchaseTotal : 0}</p>
          </div>
        )}
      </main>
      
    </div>
  )
}

export default Reports