import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'

interface Age {
  id: number
  name: string
  description?: string
  display_order: number
  is_active: boolean
  created_at?: string
  updated_at?: string
}

export const Ages: React.FC = () => {
  const { token } = useAuth()
  const [ages, setAges] = useState<Age[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    display_order: '',
  })

  useEffect(() => {
    if (token) {
      fetchAges()
    }
  }, [token])

  const fetchAges = async () => {
    try {
      setLoading(true)
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:4242/api'}/ages`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      if (response.ok) {
        const data = await response.json()
        setAges(data)
        console.log('[Ages] Fetched from database:', data)
      } else {
        setError('Failed to fetch ages')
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
        ? `${import.meta.env.VITE_API_URL || 'http://localhost:4242/api'}/ages/${editingId}`
        : `${import.meta.env.VITE_API_URL || 'http://localhost:4242/api'}/ages`

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
          display_order: parseInt(formData.display_order) || 0,
        }),
      })

      if (response.ok) {
        await fetchAges()
        resetForm()
      } else {
        const respData = await response.json()
        setError(respData.error || 'Failed to save age')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    }
  }

  const handleEdit = (age: Age) => {
    setFormData({
      name: age.name,
      description: age.description || '',
      display_order: age.display_order.toString(),
    })
    setEditingId(age.id)
    setShowForm(true)
  }

  const handleToggleActive = async (age: Age) => {
    try {
      setError('')
      const url = `${import.meta.env.VITE_API_URL || 'http://localhost:4242/api'}/ages/${age.id}/toggle`
      console.log('[Ages] Toggle request to:', url)
      
      const response = await fetch(url, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      })

      console.log('[Ages] Toggle response status:', response.status)
      
      if (response.ok) {
        const data = await response.json()
        console.log(`[Ages] Toggled age ${age.name} - new status:`, data.is_active)
        await fetchAges()
      } else {
        const respData = await response.json()
        console.error('[Ages] Toggle failed:', respData)
        setError(respData.error || 'Failed to toggle age status')
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'An error occurred'
      console.error('[Ages] Toggle error:', errorMsg)
      setError(errorMsg)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this age group?')) return

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:4242/api'}/ages/${id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      if (response.ok) {
        await fetchAges()
      } else {
        const respData = await response.json()
        setError(respData.error || 'Failed to delete age')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      display_order: '',
    })
    setShowForm(false)
    setEditingId(null)
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Age Groups Management</h1>
        <button
          onClick={() => {
            resetForm()
            setShowForm(!showForm)
          }}
          className="btn-primary"
        >
          {showForm ? 'Cancel' : 'Add Age Group'}
        </button>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      {showForm && (
        <div className="card mb-8">
          <h2 className="text-xl font-bold mb-4">{editingId ? 'Edit Age Group' : 'Add New Age Group'}</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 font-medium mb-2">Age Group Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input-field"
                  placeholder="e.g., 3-5 years"
                  required
                />
              </div>

              <div>
                <label className="block text-gray-700 font-medium mb-2">Display Order</label>
                <input
                  type="number"
                  value={formData.display_order}
                  onChange={(e) => setFormData({ ...formData, display_order: e.target.value })}
                  className="input-field"
                  placeholder="0"
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="input-field"
                rows={3}
                placeholder="Description for this age group"
              ></textarea>
            </div>

            <div className="flex gap-3">
              <button type="submit" className="btn-primary">
                {editingId ? 'Update Age Group' : 'Create Age Group'}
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
          {ages.length === 0 ? (
            <p className="text-gray-600 text-center py-8">No age groups found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Order</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Description</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                    <th className="text-right py-3 px-4 font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {ages.map((age) => (
                    <tr key={age.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 text-gray-600">{age.display_order}</td>
                      <td className="py-3 px-4 text-gray-900 font-medium">{age.name}</td>
                      <td className="py-3 px-4 text-gray-600">{age.description || '-'}</td>
                      <td className="py-3 px-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          age.is_active
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                        >
                          {age.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right space-x-3">
                        <button
                          onClick={() => handleEdit(age)}
                          className="text-blue-600 hover:text-blue-800 font-medium"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleToggleActive(age)}
                          className={`font-medium transition ${
                            age.is_active
                              ? 'text-orange-600 hover:text-orange-800'
                              : 'text-green-600 hover:text-green-800'
                          }`}
                        >
                          {age.is_active ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          onClick={() => handleDelete(age.id)}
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
