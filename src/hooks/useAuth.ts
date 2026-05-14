import { useState, useEffect, useCallback } from 'react'
import { supabase, getCurrentUser, updateUserLastSeen } from '@/lib/supabase'
import type { User, BrandProfile } from '@/types'

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [brandProfile, setBrandProfile] = useState<BrandProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  const loadUser = useCallback(async () => {
    try {
      const currentUser = await getCurrentUser()
      setUser(currentUser)
      setIsAuthenticated(!!currentUser)

      if (currentUser) {
        await updateUserLastSeen(currentUser.id)
        
        // Fetch brand profile
        const { data } = await supabase
          .from('brand_profiles')
          .select('*')
          .eq('user_id', currentUser.id)
          .single()
        setBrandProfile(data || null)
      }
    } catch (error) {
      console.error('Error loading user:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadUser()

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        loadUser()
      } else {
        setUser(null)
        setBrandProfile(null)
        setIsAuthenticated(false)
        setLoading(false)
      }
    })

    return () => {
      authListener.subscription.unsubscribe()
    }
  }, [loadUser])

  const isAdmin = user?.role === 'admin'

  return {
    user,
    brandProfile,
    loading,
    isAuthenticated,
    isAdmin,
    refreshUser: loadUser,
  }
}
