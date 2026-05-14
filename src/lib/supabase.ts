import { createClient } from '@supabase/supabase-js'
import type { User, BrandProfile, BrandAsset, BrandSyncLog, ContentCalendarItem, BusinessDocument, WalletTransaction, MarketplaceOrder, MarketplaceService, AdminLog, Notification } from '@/types'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl || '', supabaseAnonKey || '')

// Auth helpers
export async function signInWithGoogle() {
  return supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin + '/dashboard'
    }
  })
}

export async function signOut() {
  return supabase.auth.signOut()
}

export async function getCurrentUser(): Promise<User | null> {
  try {
    const { data: { user }, error } = await supabase.auth.getUser()
    if (error || !user) return null
    
    const { data: userData } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single()
    
    return userData as User | null
  } catch {
    return null
  }
}

export async function updateUserLastSeen(userId: string) {
  try {
    await supabase
      .from('users')
      .update({ last_seen: new Date().toISOString() })
      .eq('id', userId)
  } catch {
    // Silent fail
  }
}

// Brand Profile helpers
export async function getBrandProfile(userId: string): Promise<BrandProfile | null> {
  try {
    const { data, error } = await supabase
      .from('brand_profiles')
      .select('*')
      .eq('user_id', userId)
      .single()
    
    if (error || !data) return null
    return data as BrandProfile
  } catch {
    return null
  }
}

export async function createBrandProfile(profile: Partial<BrandProfile>) {
  return supabase.from('brand_profiles').insert(profile).select().single()
}

export async function updateBrandProfile(id: string, updates: Partial<BrandProfile>) {
  return supabase.from('brand_profiles').update(updates).eq('id', id).select().single()
}

// Brand Assets helpers
export async function getBrandAssets(brandId: string) {
  return supabase
    .from('brand_assets')
    .select('*')
    .eq('brand_id', brandId)
    .order('created_at', { ascending: false })
}

export async function uploadBrandAsset(asset: Partial<BrandAsset>) {
  return supabase.from('brand_assets').insert(asset).select().single()
}

export async function deleteBrandAsset(id: string) {
  return supabase.from('brand_assets').delete().eq('id', id)
}

// Upload to Storage
export async function uploadToStorage(bucket: string, path: string, file: File) {
  const fileExt = file.name.split('.').pop()
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`
  const filePath = `${path}/${fileName}`
  
  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(filePath, file, { upsert: true })
  
  if (error) throw error
  
  const { data: { publicUrl } } = supabase.storage
    .from(bucket)
    .getPublicUrl(filePath)
  
  return { url: publicUrl, path: filePath }
}

// Content Calendar helpers
export async function getContentCalendarItems(brandId: string, limit = 50) {
  return supabase
    .from('content_calendar')
    .select('*')
    .eq('brand_id', brandId)
    .order('created_at', { ascending: false })
    .limit(limit)
}

export async function createContentCalendarItem(item: Partial<ContentCalendarItem>) {
  return supabase.from('content_calendar').insert(item).select().single()
}

export async function updateContentCalendarItem(id: string, updates: Partial<ContentCalendarItem>) {
  return supabase.from('content_calendar').update(updates).eq('id', id).select().single()
}

export async function deleteContentCalendarItem(id: string) {
  return supabase.from('content_calendar').delete().eq('id', id)
}

// Business Documents helpers
export async function getBusinessDocuments(brandId: string) {
  return supabase
    .from('business_documents')
    .select('*')
    .eq('brand_id', brandId)
    .order('created_at', { ascending: false })
}

export async function createBusinessDocument(doc: Partial<BusinessDocument>) {
  return supabase.from('business_documents').insert(doc).select().single()
}

export async function updateBusinessDocument(id: string, updates: Partial<BusinessDocument>) {
  return supabase.from('business_documents').update(updates).eq('id', id).select().single()
}

// Wallet helpers
export async function getUserWalletBalance(userId: string): Promise<number> {
  const { data } = await supabase
    .from('users')
    .select('wallet_balance')
    .eq('id', userId)
    .single()
  
  return data?.wallet_balance || 0
}

export async function updateWalletBalance(userId: string, amount: number) {
  return supabase.rpc('update_wallet_balance', { 
    user_id: userId, 
    amount_change: amount 
  })
}

export async function createWalletTransaction(transaction: Partial<WalletTransaction>) {
  return supabase.from('wallet_transactions').insert(transaction).select().single()
}

export async function getWalletTransactions(userId: string) {
  return supabase
    .from('wallet_transactions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50)
}

// Marketplace helpers
export async function getMarketplaceServices() {
  return supabase
    .from('marketplace_services')
    .select('*')
    .eq('is_active', true)
    .order('category', { ascending: true })
}

export async function createMarketplaceOrder(order: Partial<MarketplaceOrder>) {
  return supabase.from('marketplace_orders').insert(order).select().single()
}

export async function getUserOrders(userId: string) {
  return supabase
    .from('marketplace_orders')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50)
}

export async function updateMarketplaceOrder(id: string, updates: Partial<MarketplaceOrder>) {
  return supabase.from('marketplace_orders').update(updates).eq('id', id).select().single()
}

// Brand Sync helpers
export async function createBrandSyncLog(log: Partial<BrandSyncLog>) {
  return supabase.from('brand_sync_logs').insert(log).select().single()
}

export async function getBrandSyncLogs(brandId: string, limit = 10) {
  return supabase
    .from('brand_sync_logs')
    .select('*')
    .eq('brand_id', brandId)
    .order('synced_at', { ascending: false })
    .limit(limit)
}

// Notifications helpers
export async function createNotification(notification: Partial<Notification>) {
  return supabase.from('notifications').insert(notification).select().single()
}

export async function getUserNotifications(userId: string, unreadOnly = false) {
  let query = supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50)
  
  if (unreadOnly) {
    query = query.eq('is_read', false)
  }
  
  return query
}

export async function markNotificationAsRead(id: string) {
  return supabase.from('notifications').update({ is_read: true }).eq('id', id)
}

export async function markAllNotificationsAsRead(userId: string) {
  return supabase.from('notifications').update({ is_read: true }).eq('user_id', userId)
}

export async function getUnreadNotificationCount(userId: string): Promise<number> {
  const { count } = await supabase
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('is_read', false)
  
  return count || 0
}

// Admin helpers
export async function getAllUsers() {
  return supabase
    .from('users')
    .select('id, email, full_name, avatar_url, role, wallet_balance, created_at, is_active')
    .order('created_at', { ascending: false })
}

export async function createUserAdminLog(log: Partial<AdminLog>) {
  return supabase.from('admin_logs').insert(log).select().single()
}

export async function getAdminLogs(limit = 100) {
  return supabase
    .from('admin_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit)
}

export async function suspendUser(userId: string) {
  return supabase.from('users').update({ is_active: false }).eq('id', userId)
}

export async function activateUser(userId: string) {
  return supabase.from('users').update({ is_active: true }).eq('id', userId)
}
