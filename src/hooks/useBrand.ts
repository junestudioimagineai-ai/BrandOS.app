import { useState, useEffect, useCallback } from 'react'
import { getBrandProfile, updateBrandProfile } from '@/lib/supabase'
import type { BrandProfile } from '@/types'

export function useBrand(userId: string | undefined) {
  const [brand, setBrand] = useState<BrandProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadBrand = useCallback(async () => {
    if (!userId) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      const profile = await getBrandProfile(userId)
      setBrand(profile)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load brand')
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    loadBrand()
  }, [loadBrand])

  const updateBrand = async (updates: Partial<BrandProfile>) => {
    if (!brand) return null
    
    try {
      const { data, error } = await updateBrandProfile(brand.id, updates)
      if (error) throw error
      setBrand(data)
      return data
    } catch (err) {
      console.error('Error updating brand:', err)
      throw err
    }
  }

  return {
    brand,
    loading,
    error,
    refreshBrand: loadBrand,
    updateBrand,
  }
}
