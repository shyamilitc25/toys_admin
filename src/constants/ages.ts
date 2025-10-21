// Age groups constants - used throughout the admin panel
export const AGE_GROUPS = [
  '0-6 months',
  '6-12 months',
  '1-2 years',
  '2-3 years',
  '3-5 years',
  '5-7 years',
  '7-10 years',
  '10-13 years',
  '13+ years',
]

const ENABLED_AGES_KEY = 'admin_enabled_ages'

/**
 * Get enabled ages from localStorage
 * Falls back to all ages if none are configured
 */
export const getEnabledAges = (): string[] => {
  try {
    const stored = localStorage.getItem(ENABLED_AGES_KEY)
    if (stored) {
      const parsed = JSON.parse(stored)
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : AGE_GROUPS
    }
  } catch (err) {
    console.error('Error reading enabled ages from localStorage:', err)
  }
  return AGE_GROUPS
}

export default AGE_GROUPS
