import React, { useEffect, useState, useCallback } from 'react'
import api from '../api'

function Products() {
  const [products, setProducts] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  // Form state for create/update
  const [form, setForm] = useState({
    id: null,
    name: '',
    category: '',
    supplierId: '',
    quantity: '',
    price: '',
    threshold: '',
    active: true
  })

  // Helper to extract backend error message
  const extractErrorMessage = (err, fallback) => {
    const resp = err?.response?.data
    return resp?.message ?? (typeof resp === 'string' ? resp : null) ?? fallback
  }

  const fetchProducts = useCallback(async () => {
    try {
      const response = await api.get('/products')
      setProducts(response.data || [])
    } catch (err) {
      console.error('Error fetching products:', err?.response?.data ?? err)
      setError(extractErrorMessage(err, 'Failed to load products'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  // Additional search/filter states
  const [searchId, setSearchId] = useState('')
  const [searchName, setSearchName] = useState('')
  const [searchCategory, setSearchCategory] = useState('')
  const [searchSupplierId, setSearchSupplierId] = useState('')
  const [singleProduct, setSingleProduct] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      // Build payload matching backend ProductDTO
      const payload = {
        name: form.name,
        category: form.category,
        price: form.price === '' ? null : parseFloat(form.price),
        quantity: form.quantity === '' ? null : parseInt(form.quantity, 10),
        threshold: form.threshold === '' ? null : parseInt(form.threshold, 10),
        supplierId: form.supplierId === '' ? null : parseInt(form.supplierId, 10),
        active: !!form.active
      }

      if (form.id) {
        // Update product
        await api.put(`/products/${form.id}`, payload)
        alert('Product updated successfully!')
      } else {
        // Create product
        await api.post('/products', payload)
        alert('Product created successfully!')
      }

      setForm({ id: null, name: '', category: '', supplierId: '', quantity: '', price: '', threshold: '', active: true })
      fetchProducts()
    } catch (err) {
      console.error('Error saving product:', err.response?.data || err)
      setError(err.response?.data?.message || 'Failed to save product')
    }
  }

  const handleEdit = (product) => {
    // Normalize backend product shape into form shape
    setForm({
      id: product.id ?? null,
      name: product.name ?? '',
      category: product.category ?? '',
      supplierId: (product.supplierId ?? product.supplier?.id) ?? '',
      quantity: product.quantity ?? product.stock ?? '',
      price: product.price ?? '',
      threshold: product.threshold ?? '',
      active: product.active ?? true
    })
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return
    try {
      await api.delete(`/products/${id}`)
      alert('Product deleted (soft delete) successfully!')
      fetchProducts()
    } catch (err) {
      console.error('Error deleting product:', err?.response?.data ?? err)
      setError(extractErrorMessage(err, 'Failed to delete product'))
    }
  }

  const fetchProductById = async () => {
    if (!searchId) return
    try {
      const response = await api.get(`/products/${searchId}`)
      setSingleProduct(response.data)
      setError('')
    } catch (err) {
      console.error('Error fetching product by id:', err?.response?.data ?? err)
      setError(extractErrorMessage(err, 'Failed to load product'))
      setSingleProduct(null)
    }
  }

  const fetchLowStock = async () => {
    try {
      const response = await api.get('/products/low-stock')
      setProducts(response.data || [])
      setError('')
    } catch (err) {
      console.error('Error fetching low stock:', err?.response?.data ?? err)
      setError(extractErrorMessage(err, 'Failed to load low-stock products'))
    }
  }

  const fetchByCategory = async () => {
    if (!searchCategory) return
    try {
      const response = await api.get(`/products/category/${encodeURIComponent(searchCategory)}`)
      setProducts(response.data || [])
      setError('')
    } catch (err) {
      console.error('Error fetching by category:', err?.response?.data ?? err)
      setError(extractErrorMessage(err, 'Failed to load products by category'))
    }
  }

  const fetchByName = async () => {
    if (!searchName) return
    try {
      const response = await api.get(`/products/search?name=${encodeURIComponent(searchName)}`)
      setProducts(response.data || [])
      setError('')
    } catch (err) {
      console.error('Error fetching by name:', err?.response?.data ?? err)
      setError(extractErrorMessage(err, 'Failed to load products by name'))
    }
  }

  const fetchBySupplier = async () => {
    if (!searchSupplierId) return
    try {
      const response = await api.get(`/products/supplier/${searchSupplierId}`)
      setProducts(response.data || [])
      setError('')
    } catch (err) {
      console.error('Error fetching by supplier:', err?.response?.data ?? err)
      setError(extractErrorMessage(err, 'Failed to load products by supplier'))
    }
  }

  const clearFilters = () => {
    setSearchId('')
    setSearchName('')
    setSearchCategory('')
    setSearchSupplierId('')
    setSingleProduct(null)
    setError('')
    fetchProducts()
  }

  return (
    <div className="min-h-screen flex flex-col">
      

      <main className="flex-1 bg-gray-50 p-6">
        <h1 className="text-2xl font-bold mb-6">Products</h1>

        {/* Error */}
        {error && <p className="text-red-600 mb-4">{error}</p>}

        {/* Create/Update Form */}
        <form onSubmit={handleSubmit} className="bg-white shadow rounded-lg p-4 mb-6">
          <h2 className="text-lg font-semibold mb-4">{form.id ? 'Update Product' : 'Create Product'}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              placeholder="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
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
              placeholder="Quantity"
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              className="border rounded px-3 py-2"
              required
            />
            <input
              type="number"
              placeholder="Threshold"
              value={form.threshold}
              onChange={(e) => setForm({ ...form, threshold: e.target.value })}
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
            <input
              type="number"
              placeholder="Price"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="border rounded px-3 py-2"
              required
            />
          </div>
          <button
            type="submit"
            className="mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            {form.id ? 'Update' : 'Create'}
          </button>
        </form>

        {/* Search / Filters */}
        <div className="bg-white shadow rounded-lg p-4 mb-6">
          <h2 className="text-lg font-semibold mb-4">Search & Filters</h2>

          <div className="flex space-x-2 mb-3">
            <input type="number" placeholder="Product ID" value={searchId} onChange={(e) => setSearchId(e.target.value)} className="border rounded px-3 py-2" />
            <button type="button" onClick={fetchProductById} className="bg-blue-600 text-white px-4 py-2 rounded">By ID</button>
            <input type="text" placeholder="Name" value={searchName} onChange={(e) => setSearchName(e.target.value)} className="border rounded px-3 py-2 ml-4" />
            <button type="button" onClick={fetchByName} className="bg-blue-600 text-white px-4 py-2 rounded">By Name</button>
          </div>

          <div className="flex space-x-2 mb-3">
            <input type="text" placeholder="Category" value={searchCategory} onChange={(e) => setSearchCategory(e.target.value)} className="border rounded px-3 py-2" />
            <button type="button" onClick={fetchByCategory} className="bg-blue-600 text-white px-4 py-2 rounded">By Category</button>
            <input type="number" placeholder="Supplier ID" value={searchSupplierId} onChange={(e) => setSearchSupplierId(e.target.value)} className="border rounded px-3 py-2 ml-4" />
            <button type="button" onClick={fetchBySupplier} className="bg-blue-600 text-white px-4 py-2 rounded">By Supplier</button>
          </div>

          <div className="flex space-x-2">
            <button type="button" onClick={fetchLowStock} className="bg-yellow-500 text-white px-4 py-2 rounded">Low Stock</button>
            <button type="button" onClick={clearFilters} className="bg-gray-100 px-4 py-2 rounded">Clear</button>
          </div>
        </div>

        {/* Single product view */}
        {singleProduct && (
          <div className="bg-white shadow rounded-lg p-4 mb-6">
            <h3 className="text-lg font-semibold mb-2">Product #{singleProduct.id}</h3>
            <p>Name: {singleProduct.name}</p>
            <p>Category: {singleProduct.category}</p>
            <p>Supplier: {singleProduct.supplierName || singleProduct.supplierId}</p>
            <p>Quantity: {singleProduct.quantity ?? singleProduct.stock}</p>
            <p>Threshold: {singleProduct.threshold}</p>
            <p>Status: {singleProduct.active ? 'Active' : 'Inactive'}</p>
            <p>Price: {singleProduct.price}</p>
            <div className="mt-3 space-x-2">
              <button onClick={() => handleEdit(singleProduct)} className="bg-yellow-500 text-white px-3 py-1 rounded">Edit</button>
              <button onClick={() => handleDelete(singleProduct.id)} className="bg-red-600 text-white px-3 py-1 rounded">Delete</button>
            </div>
          </div>
        )}

        {/* Products Table */}
        {loading ? (
          <p className="text-gray-600">Loading products...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white shadow rounded-lg">
              <thead>
                <tr className="bg-gray-100 text-left">
                  <th className="py-2 px-4">ID</th>
                  <th className="py-2 px-4">Name</th>
                  <th className="py-2 px-4">Category</th>
                  <th className="py-2 px-4">Supplier</th>
                  <th className="py-2 px-4">Quantity</th>
                  <th className="py-2 px-4">Price</th>
                  <th className="py-2 px-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} className="border-t">
                    <td className="py-2 px-4">{p.id}</td>
                    <td className="py-2 px-4">{p.name}</td>
                    <td className="py-2 px-4">{p.category}</td>
                    <td className="py-2 px-4">{p.supplierName || p.supplierId}</td>
                    <td className="py-2 px-4">{p.quantity ?? p.stock}</td>
                    <td className="py-2 px-4">{p.price}</td>
                    <td className="py-2 px-4 space-x-2">
                      <button
                        onClick={() => handleEdit(p)}
                        className="bg-yellow-500 text-white px-2 py-1 rounded hover:bg-yellow-600"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="bg-red-600 text-white px-2 py-1 rounded hover:bg-red-700"
                      >
                        Delete
                      </button>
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

export default Products