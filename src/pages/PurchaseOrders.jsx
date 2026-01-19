import React, { useEffect, useState, useCallback } from 'react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import api from '../api'

function PurchaseOrders() {
  const [orders, setOrders] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ id: null, productId: '', supplierId: '', requestedQuantity: '', receivedQuantity: '', orderDate: '', status: 'PENDING', active: true })
  const [searchId, setSearchId] = useState('')
  const [singleOrder, setSingleOrder] = useState(null)
  const [searchStatus, setSearchStatus] = useState('')
  const [searchSupplierId, setSearchSupplierId] = useState('')
  const [searchProductId, setSearchProductId] = useState('')

  const extractErrorMessage = (err, fallback) => {
    const resp = err?.response?.data
    return resp?.message ?? (typeof resp === 'string' ? resp : null) ?? fallback
  }

  const fetchOrders = useCallback(async () => {
    try {
      const response = await api.get('/orders')
      setOrders(response.data || [])
    } catch (err) {
      console.error('Error fetching orders:', err?.response?.data ?? err)
      setError(extractErrorMessage(err, 'Failed to load orders'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchOrders()
  }, [fetchOrders])

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      // Build payload to match PurchaseOrderDTO
      if (!form.orderDate) {
        setError('Order date is required')
        return
      }

      const payload = {
        requestedQuantity: form.requestedQuantity === '' ? null : parseInt(form.requestedQuantity, 10),
        receivedQuantity: form.receivedQuantity === '' ? null : parseInt(form.receivedQuantity, 10),
        orderDate: form.orderDate, // should be in YYYY-MM-DD format
        status: form.status,
        productId: form.productId === '' ? null : parseInt(form.productId, 10),
        supplierId: form.supplierId === '' ? null : parseInt(form.supplierId, 10),
        active: !!form.active
      }

      if (form.id) {
        await api.put(`/orders/${form.id}`, payload)
        alert('Order updated successfully!')
      } else {
        await api.post('/orders', payload)
        alert('Order created successfully!')
      }

      setForm({ id: null, productId: '', supplierId: '', requestedQuantity: '', receivedQuantity: '', orderDate: '', status: 'PENDING', active: true })
      fetchOrders()
      setError('')
    } catch (err) {
      console.error('Error creating order:', err?.response?.data ?? err)
      setError(extractErrorMessage(err, 'Failed to create order'))
    }
  }

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/orders/${id}/status?status=${status}`)
      alert('Order status updated!')
      fetchOrders()
    } catch (err) {
      console.error('Error updating status:', err?.response?.data ?? err)
      setError(extractErrorMessage(err, 'Failed to update status'))
    }
  }

  const deleteOrder = async (id) => {
    if (!window.confirm('Are you sure you want to delete this order?')) return
    try {
      await api.delete(`/orders/${id}`)
      alert('Order deleted successfully!')
      fetchOrders()
    } catch (err) {
      console.error('Error deleting order:', err?.response?.data ?? err)
      setError(extractErrorMessage(err, 'Failed to delete order'))
    }
  }

  const fetchOrderById = async () => {
    if (!searchId) return
    try {
      const response = await api.get(`/orders/${searchId}`)
      setSingleOrder(response.data)
      setError('')
    } catch (err) {
      console.error('Error fetching order by ID:', err?.response?.data ?? err)
      setError(extractErrorMessage(err, 'Failed to load order'))
      setSingleOrder(null)
    }
  }

  const fetchByStatus = async () => {
    if (!searchStatus) return
    try {
      const response = await api.get(`/orders/status/${encodeURIComponent(searchStatus)}`)
      setOrders(response.data || [])
      setError('')
    } catch (err) {
      console.error('Error fetching by status:', err?.response?.data ?? err)
      setError(extractErrorMessage(err, 'Failed to load orders by status'))
    }
  }

  const fetchBySupplier = async () => {
    if (!searchSupplierId) return
    try {
      const response = await api.get(`/orders/supplier/${searchSupplierId}`)
      setOrders(response.data || [])
      setError('')
    } catch (err) {
      console.error('Error fetching by supplier:', err?.response?.data ?? err)
      setError(extractErrorMessage(err, 'Failed to load orders by supplier'))
    }
  }

  const fetchByProduct = async () => {
    if (!searchProductId) return
    try {
      const response = await api.get(`/orders/product/${searchProductId}`)
      setOrders(response.data || [])
      setError('')
    } catch (err) {
      console.error('Error fetching by product:', err?.response?.data ?? err)
      setError(extractErrorMessage(err, 'Failed to load orders by product'))
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      

      <main className="flex-1 bg-gray-50 p-6">
        <h1 className="text-2xl font-bold mb-6">Purchase Orders</h1>

        {error && <p className="text-red-600 mb-4">{error}</p>}

        {/* Create Order Form */}
        <form onSubmit={handleSubmit} className="bg-white shadow rounded-lg p-4 mb-6">
          <h2 className="text-lg font-semibold mb-4">Create Order</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              placeholder="Supplier ID"
              value={form.supplierId}
              onChange={(e) => setForm({ ...form, supplierId: e.target.value })}
              className="border rounded px-3 py-2"
              required
            />
            <input
              type="number"
              placeholder="Requested Quantity"
              value={form.requestedQuantity}
              onChange={(e) => setForm({ ...form, requestedQuantity: e.target.value })}
              className="border rounded px-3 py-2"
              required
            />
            <input
              type="number"
              placeholder="Received Quantity (optional)"
              value={form.receivedQuantity}
              onChange={(e) => setForm({ ...form, receivedQuantity: e.target.value })}
              className="border rounded px-3 py-2"
            />
            <input
              type="date"
              placeholder="Order Date"
              value={form.orderDate}
              onChange={(e) => setForm({ ...form, orderDate: e.target.value })}
              className="border rounded px-3 py-2"
              required
            />
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="border rounded px-3 py-2">
              <option value="PENDING">PENDING</option>
              <option value="SHIPPED">SHIPPED</option>
              <option value="COMPLETED">COMPLETED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
            <label className="flex items-center space-x-2">
              <input type="checkbox" checked={!!form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
              <span>Active</span>
            </label>
          </div>
          <button type="submit" className="mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            Create
          </button>
        </form>

        {/* Search by ID */}
        <div className="mb-6 space-y-3">
          <div className="flex items-center space-x-2">
          <input
            type="number"
            placeholder="Enter Order ID"
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
            className="border rounded px-3 py-2"
          />
            <button onClick={fetchOrderById} className="bg-gray-200 px-3 py-2 rounded hover:bg-gray-300">
              Search
            </button>
            <button
              onClick={() => {
                setSearchId('')
                setSingleOrder(null)
                setError('')
              }}
              className="bg-gray-100 px-3 py-2 rounded hover:bg-gray-200"
            >
              Clear
            </button>
          </div>

          <div className="flex items-center space-x-2">
            <select value={searchStatus} onChange={(e) => setSearchStatus(e.target.value)} className="border rounded px-3 py-2">
              <option value="">Filter by status</option>
              <option value="PENDING">PENDING</option>
              <option value="SHIPPED">SHIPPED</option>
              <option value="COMPLETED">COMPLETED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
            <button onClick={fetchByStatus} className="bg-indigo-600 text-white px-3 py-2 rounded hover:bg-indigo-700">Apply</button>

            <input type="number" placeholder="Supplier ID" value={searchSupplierId} onChange={(e) => setSearchSupplierId(e.target.value)} className="border rounded px-3 py-2" />
            <button onClick={fetchBySupplier} className="bg-indigo-600 text-white px-3 py-2 rounded hover:bg-indigo-700">By Supplier</button>

            <input type="number" placeholder="Product ID" value={searchProductId} onChange={(e) => setSearchProductId(e.target.value)} className="border rounded px-3 py-2" />
            <button onClick={fetchByProduct} className="bg-indigo-600 text-white px-3 py-2 rounded hover:bg-indigo-700">By Product</button>
          </div>

          <div className="flex items-center space-x-2">
            <button onClick={fetchOrders} className="bg-gray-100 px-3 py-2 rounded">Show All</button>
            <button onClick={() => { setSearchStatus(''); setSearchSupplierId(''); setSearchProductId(''); setError(''); setSingleOrder(null); fetchOrders(); }} className="bg-gray-50 px-3 py-2 rounded">Clear Filters</button>
          </div>
        </div>

        {/* Single order view */}
        {singleOrder && (
          <div className="bg-white shadow rounded-lg p-4 mb-6">
            <h3 className="text-lg font-semibold mb-2">Order #{singleOrder.id}</h3>
            <p>Product ID: {singleOrder.productId}</p>
            <p>Supplier ID: {singleOrder.supplierId}</p>
            <p>Requested Quantity: {singleOrder.requestedQuantity ?? singleOrder.quantity}</p>
            <p>Received Quantity: {singleOrder.receivedQuantity}</p>
            <p>Order Date: {singleOrder.orderDate}</p>
            <p>Status: {singleOrder.status}</p>
            <p>Status Flag: {singleOrder.active ? 'Active' : 'Inactive'}</p>
            <div className="mt-3 space-x-2">
              {singleOrder.status !== 'COMPLETED' && (
                <button
                  onClick={() => updateStatus(singleOrder.id, 'COMPLETED')}
                  className="bg-green-600 text-white px-3 py-1 rounded"
                >
                  Mark Completed
                </button>
              )}
              <button onClick={() => deleteOrder(singleOrder.id)} className="bg-red-600 text-white px-3 py-1 rounded">
                Delete
              </button>
            </div>
          </div>
        )}

        {/* Orders table */}
        <div className="bg-white shadow rounded-lg p-4">
          <h2 className="text-lg font-semibold mb-4">All Orders</h2>

          {loading ? (
            <p>Loading orders...</p>
          ) : orders.length === 0 ? (
            <p>No orders found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full table-auto">
                <thead>
                  <tr className="text-left">
                      <th className="px-2 py-2">ID</th>
                      <th className="px-2 py-2">Product</th>
                      <th className="px-2 py-2">Supplier</th>
                      <th className="px-2 py-2">Requested Qty</th>
                      <th className="px-2 py-2">Received Qty</th>
                      <th className="px-2 py-2">Order Date</th>
                      <th className="px-2 py-2">Status</th>
                      <th className="px-2 py-2">Active</th>
                      <th className="px-2 py-2">Actions</th>
                    </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id} className="border-t">
                      <td className="px-2 py-2">{o.id}</td>
                      <td className="px-2 py-2">{o.productId}</td>
                      <td className="px-2 py-2">{o.supplierId}</td>
                      <td className="px-2 py-2">{o.requestedQuantity ?? o.quantity}</td>
                      <td className="px-2 py-2">{o.receivedQuantity}</td>
                      <td className="px-2 py-2">{o.orderDate}</td>
                      <td className="px-2 py-2">{o.status}</td>
                      <td className="px-2 py-2">{o.active ? 'Active' : 'Inactive'}</td>
                      <td className="px-2 py-2 space-x-2">
                        {o.status !== 'COMPLETED' && (
                          <button onClick={() => updateStatus(o.id, 'COMPLETED')} className="bg-green-500 text-white px-2 py-1 rounded">
                            Mark Completed
                          </button>
                        )}
                        <button onClick={() => deleteOrder(o.id)} className="bg-red-500 text-white px-2 py-1 rounded">
                          Delete
                        </button>
                      </td>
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

export default PurchaseOrders
