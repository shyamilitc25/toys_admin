import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { Brand } from '../types/index'

export const Brands: React.FC = () => {
  const { token } = useAuth()
  const [brands, setBrands] = useState<Brand[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  })
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [logoPreview, setLogoPreview] = useState<string>('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (token) {
      fetchBrands()
    }
  }, [token])

  const fetchBrands = async () => {
    try {
      setLoading(true)
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:4242/api'}/brands`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      if (response.ok) {
        const data = await response.json()
        setBrands(data)
      } else {
        setError('Failed to fetch brands')
      }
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
        ? `${import.meta.env.VITE_API_URL || 'http://localhost:4242/api'}/brands/${editingId}`
        : `${import.meta.env.VITE_API_URL || 'http://localhost:4242/api'}/brands`

      // Create FormData for file upload
      const data = new FormData()
      data.append('name', formData.name)
      data.append('description', formData.description)
      if (logoFile) {
        data.append('logo', logoFile)
      }

      const response = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: data,
      })

      if (response.ok) {
        await fetchBrands()
        setFormData({ name: '', description: '' })
        setLogoFile(null)
        setLogoPreview('')
        setShowForm(false)
        setEditingId(null)
      } else {
        const respData = await response.json()
        setError(respData.message || 'Failed to save brand')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    }
  }

  const handleEdit = (brand: Brand) => {
    setFormData({
      name: brand.name,
      description: brand.description || '',
    })
    // Construct full URL for existing logo if available
    if (brand.logo_url) {
      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:4242/api'
      const apiBaseUrl = baseUrl.replace('/api', '') // Remove /api suffix to get base
      const fullUrl = `${apiBaseUrl}${brand.logo_url}`
      console.log('[Brands] Edit - logo_url:', brand.logo_url)
      console.log('[Brands] Edit - baseUrl:', baseUrl)
      console.log('[Brands] Edit - apiBaseUrl:', apiBaseUrl)
      console.log('[Brands] Edit - fullUrl:', fullUrl)
      setLogoPreview(fullUrl)
    } else {
      setLogoPreview('')
    }
    setLogoFile(null)
    setEditingId(brand.id)
    setShowForm(true)
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this brand?')) return

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:4242/api'}/brands/${id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      if (response.ok) {
        await fetchBrands()
      } else {
        setError('Failed to delete brand')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    }
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Brands Management</h1>
        <button
          onClick={() => {
            setShowForm(!showForm)
            setEditingId(null)
            setFormData({ name: '', description: '' })
            setLogoFile(null)
            setLogoPreview('')
          }}
          className="btn-primary"
        >
          {showForm ? 'Cancel' : 'Add Brand'}
        </button>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      {showForm && (
        <div className="card mb-8">
          <h2 className="text-xl font-bold mb-4">{editingId ? 'Edit Brand' : 'Add New Brand'}</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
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
              <label className="block text-gray-700 font-medium mb-2">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="input-field"
                rows={4}
              ></textarea>
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">Brand Logo</label>
              <div className="flex items-center gap-4">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) {
                      setLogoFile(file)
                      const reader = new FileReader()
                      reader.onload = (event) => {
                        setLogoPreview(event.target?.result as string)
                      }
                      reader.readAsDataURL(file)
                    }
                  }}
                  className="flex-1 input-field"
                />
              </div>
              {logoPreview && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm font-semibold text-gray-700">Logo Preview:</p>
                    {logoFile && (
                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                        New image selected
                      </span>
                    )}
                  </div>
                  <div className="flex justify-center bg-white p-6 rounded border border-gray-300 min-h-40">
                    <img 
                      src={logoPreview} 
                      alt="Logo preview" 
                      className="max-h-40 max-w-xs object-contain"
                      onError={(e) => {
                        console.error('[Brands] Image failed to load:', logoPreview)
                        const target = e.target as HTMLImageElement
                        target.alt = 'Image failed to load'
                        target.style.display = 'block'
                      }}
                      onLoad={() => {
                        console.log('[Brands] Image loaded successfully:', logoPreview)
                      }}
                    />
                  </div>
                  {!logoFile && (
                    <p className="text-xs text-gray-500 mt-2">Current logo (select a new file to replace)</p>
                  )}
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button type="submit" className="btn-primary">
                {editingId ? 'Update Brand' : 'Create Brand'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false)
                  setEditingId(null)
                  setFormData({ name: '', description: '' })
                  setLogoFile(null)
                  setLogoPreview('')
                }}
                className="btn-secondary"
              >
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
          {brands.length === 0 ? (
            <p className="text-gray-600 text-center py-8">No brands yet. Create one to get started!</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Description</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Created</th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {brands.map((brand) => (
                    <tr key={brand.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 text-gray-900">{brand.name}</td>
                      <td className="py-3 px-4 text-gray-600 truncate">{brand.description || '-'}</td>
                      <td className="py-3 px-4 text-gray-600 text-sm">{new Date(brand.created_at).toLocaleDateString()}</td>
                      <td className="py-3 px-4 text-right space-x-2">
                        <button
                          onClick={() => handleEdit(brand)}
                          className="text-blue-600 hover:text-blue-800 font-medium"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(brand.id)}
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
