import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { Product, Category, Brand } from '../types/index'

interface Age {
  id: number
  name: string
}

export const Products: React.FC = () => {
  const { token } = useAuth()
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [brands, setBrands] = useState<Brand[]>([])
  const [ages, setAges] = useState<Age[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category_id: '',
    brand_id: '',
    image_url: '',
    age_range: '',
    stock_quantity: '',
  })
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string>('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (token) {
      fetchData()
    }
  }, [token])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [productsRes, categoriesRes, brandsRes, agesRes] = await Promise.all([
        fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:4242/api'}/products`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:4242/api'}/categories`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:4242/api'}/brands`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:4242/api'}/ages`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ])

      if (productsRes.ok) setProducts(await productsRes.json())
      if (categoriesRes.ok) setCategories(await categoriesRes.json())
      if (brandsRes.ok) setBrands(await brandsRes.json())
      if (agesRes.ok) setAges(await agesRes.json())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    try {
      const method = editingId ? 'PUT' : 'POST'
      const url = editingId
        ? `${import.meta.env.VITE_API_URL || 'http://localhost:4242/api'}/products/${editingId}`
        : `${import.meta.env.VITE_API_URL || 'http://localhost:4242/api'}/products`

      // Create FormData for file upload
      const data = new FormData()
      data.append('name', formData.name)
      data.append('description', formData.description)
      data.append('price', formData.price)
      data.append('category_id', formData.category_id)
      data.append('brand_id', formData.brand_id)
      data.append('age_range', formData.age_range)
      data.append('stock_quantity', formData.stock_quantity)
      if (imageFile) {
        data.append('image', imageFile)
      }

      const response = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: data,
      })

      if (response.ok) {
        await fetchData()
        resetForm()
      } else {
        const respData = await response.json()
        setError(respData.message || 'Failed to save product')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this product?')) return

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:4242/api'}/products/${id}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        }
      )

      if (response.ok) {
        await fetchData()
      } else {
        setError('Failed to delete product')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      category_id: '',
      brand_id: '',
      image_url: '',
      age_range: '',
      stock_quantity: '',
    })
    setImageFile(null)
    setImagePreview('')
    setShowForm(false)
    setEditingId(null)
  }

  const handleEdit = (product: Product) => {
    setFormData({
      name: product.name,
      description: product.description || '',
      price: product.price.toString(),
      category_id: product.category_id.toString(),
      brand_id: product.brand_id.toString(),
      image_url: product.image_url || '',
      age_range: product.age_range || '',
      stock_quantity: product.stock_quantity?.toString() || '',
    })
    // Construct full URL for existing image if available
    if (product.image_url) {
      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:4242/api'
      const apiBaseUrl = baseUrl.replace('/api', '') // Remove /api suffix to get base
      const fullUrl = `${apiBaseUrl}${product.image_url}`
      console.log('[Products] Edit - image_url:', product.image_url)
      console.log('[Products] Edit - fullUrl:', fullUrl)
      setImagePreview(fullUrl)
    } else {
      setImagePreview('')
    }
    setImageFile(null)
    setEditingId(product.id)
    setShowForm(true)
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Products Management</h1>
        <button
          onClick={() => {
            resetForm()
            setShowForm(!showForm)
          }}
          className="btn-primary"
        >
          {showForm ? 'Cancel' : 'Add Product'}
        </button>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      {showForm && (
        <div className="card mb-8">
          <h2 className="text-xl font-bold mb-4">{editingId ? 'Edit Product' : 'Add New Product'}</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 font-medium mb-2">Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-gray-700 font-medium mb-2">Price *</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-gray-700 font-medium mb-2">Category *</label>
                <select
                  value={formData.category_id}
                  onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                  className="input-field"
                  required
                >
                  <option value="">Select a category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-gray-700 font-medium mb-2">Brand *</label>
                <select
                  value={formData.brand_id}
                  onChange={(e) => setFormData({ ...formData, brand_id: e.target.value })}
                  className="input-field"
                  required
                >
                  <option value="">Select a brand</option>
                  {brands.map((brand) => (
                    <option key={brand.id} value={brand.id}>
                      {brand.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-gray-700 font-medium mb-2">Stock Quantity</label>
                <input
                  type="number"
                  value={formData.stock_quantity}
                  onChange={(e) => setFormData({ ...formData, stock_quantity: e.target.value })}
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-medium mb-2">Age Range</label>
                <select
                  value={formData.age_range}
                  onChange={(e) => setFormData({ ...formData, age_range: e.target.value })}
                  className="input-field"
                >
                  <option value="">Select an age range</option>
                  {ages.map((age: Age) => (
                    <option key={age.id} value={age.name}>
                      {age.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="input-field"
                rows={4}
              ></textarea>
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">Product Image</label>
              <div className="flex items-center gap-4">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) {
                      setImageFile(file)
                      const reader = new FileReader()
                      reader.onload = (event) => {
                        setImagePreview(event.target?.result as string)
                      }
                      reader.readAsDataURL(file)
                    }
                  }}
                  className="flex-1 input-field"
                />
              </div>
              {imagePreview && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm font-semibold text-gray-700">Image Preview:</p>
                    {imageFile && (
                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                        New image selected
                      </span>
                    )}
                  </div>
                  <div className="flex justify-center bg-white p-6 rounded border border-gray-300 min-h-40">
                    <img 
                      src={imagePreview} 
                      alt="Product preview" 
                      className="max-h-40 max-w-xs object-contain"
                      onError={(e) => {
                        console.error('[Products] Image failed to load:', imagePreview)
                        const target = e.target as HTMLImageElement
                        target.alt = 'Image failed to load'
                        target.style.display = 'block'
                      }}
                      onLoad={() => {
                        console.log('[Products] Image loaded successfully:', imagePreview)
                      }}
                    />
                  </div>
                  {!imageFile && (
                    <p className="text-xs text-gray-500 mt-2">Current image (select a new file to replace)</p>
                  )}
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button type="submit" className="btn-primary">
                {editingId ? 'Update Product' : 'Create Product'}
              </button>
              <button type="button" onClick={resetForm} className="btn-secondary">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        </div>
      ) : (
        <div className="card">
          {products.length === 0 ? (
            <p className="text-gray-600 text-center py-8">No products yet. Create one to get started!</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Price</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Category</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Stock</th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 text-gray-900">{product.name}</td>
                      <td className="py-3 px-4 text-gray-600">${(typeof product.price === 'number' ? product.price : parseFloat(product.price)).toFixed(2)}</td>
                      <td className="py-3 px-4 text-gray-600">
                        {categories.find((c) => c.id === product.category_id)?.name}
                      </td>
                      <td className="py-3 px-4 text-gray-600">{product.stock_quantity}</td>
                      <td className="py-3 px-4 text-right space-x-2">
                        <button
                          onClick={() => handleEdit(product)}
                          className="text-blue-600 hover:text-blue-800 font-medium"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="text-red-600 hover:text-red-800 font-medium"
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
        </div>
      )}
    </div>
  )
}
