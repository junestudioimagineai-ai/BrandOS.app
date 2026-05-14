import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { Calendar, ShoppingBag, Zap, Clock, Copy, Plus } from 'lucide-react'
import Badge from '../components/ui/Badge'
import Spinner from '../components/ui/Spinner'
import EmptyState from '../components/ui/EmptyState'

export default function Dashboard() {
  const { user, brandProfile } = useAuth()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    contentCount: 0,
    walletBalance: 0,
    activeOrders: 0,
    lastSync: null as string | null
  })
  const [recentContent, setRecentContent] = useState<any[]>([])
  const [recentOrders, setRecentOrders] = useState<any[]>([])
  const [alerts, setAlerts] = useState<any[]>([])
  const [fabOpen, setFabOpen] = useState(false)

  useEffect(() => {
    fetchDashboardData()
  }, [user])

  async function fetchDashboardData() {
    if (!user) return
    
    try {
      // Fetch content count
      const { count: contentCount } = await supabase
        .from('content_calendar')
        .select('*', { count: 'exact', head: true })
        .eq('brand_id', brandProfile?.id)

      // Fetch wallet balance
      const { data: userData } = await supabase
        .from('users')
        .select('wallet_balance')
        .eq('id', user.id)
        .single()

      // Fetch active orders
      const { count: activeOrders } = await supabase
        .from('marketplace_orders')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .in('status', ['processing', 'pending'])

      // Fetch recent content
      const { data: content } = await supabase
        .from('content_calendar')
        .select('*')
        .eq('brand_id', brandProfile?.id)
        .order('created_at', { ascending: false })
        .limit(3)

      // Fetch recent orders
      const { data: orders } = await supabase
        .from('marketplace_orders')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(3)

      // Fetch alerts
      const { data: syncLogs } = await supabase
        .from('brand_sync_logs')
        .select('*')
        .eq('brand_id', brandProfile?.id)
        .order('synced_at', { ascending: false })
        .limit(3)

      setStats({
        contentCount: contentCount || 0,
        walletBalance: userData?.wallet_balance || 0,
        activeOrders: activeOrders || 0,
        lastSync: brandProfile?.last_synced_at || null
      })
      setRecentContent(content || [])
      setRecentOrders(orders || [])
      setAlerts(syncLogs || [])
    } catch (error) {
      console.error('Dashboard fetch error:', error)
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  const handleQuickSync = async () => {
    // Trigger brand sync logic here
    console.log('Syncing brand...')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Spinner size="lg" />
      </div>
    )
  }

  return (
    <div className="p-6 space-y-8">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white/[0.03] border border-white/[0.08] rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <Zap className="w-6 h-6 text-indigo-500" />
            <span className="text-sm text-white/60">Total Content</span>
          </div>
          <p className="text-3xl font-bold">{stats.contentCount}</p>
        </div>

        <div className="bg-white/[0.03] border border-white/[0.08] rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <ShoppingBag className="w-6 h-6 text-amber-500" />
            <span className="text-sm text-white/60">Wallet Balance</span>
          </div>
          <p className="text-3xl font-bold">₦{stats.walletBalance.toLocaleString()}</p>
        </div>

        <div className="bg-white/[0.03] border border-white/[0.08] rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <Calendar className="w-6 h-6 text-green-500" />
            <span className="text-sm text-white/60">Active Orders</span>
          </div>
          <p className="text-3xl font-bold">{stats.activeOrders}</p>
        </div>

        <div className="bg-white/[0.03] border border-white/[0.08] rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <Clock className="w-6 h-6 text-blue-500" />
            <span className="text-sm text-white/60">Last Sync</span>
          </div>
          <p className="text-lg font-semibold">
            {stats.lastSync 
              ? new Date(stats.lastSync).toLocaleDateString()
              : 'Never'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Content */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Recent Content</h2>
          {recentContent.length === 0 ? (
            <EmptyState
              icon={Calendar}
              title="No content yet"
              description="Start creating content for your brand"
            />
          ) : (
            <div className="space-y-3">
              {recentContent.map(item => (
                <div key={item.id} className="bg-white/[0.03] border border-white/[0.08] rounded-lg p-4">
                  <div className="flex items-start justify-between mb-2">
                    <Badge>{item.platform}</Badge>
                    <Badge variant={item.status === 'published' ? 'success' : 'secondary'}>
                      {item.status}
                    </Badge>
                  </div>
                  <p className="text-white/60 text-sm line-clamp-2 mb-3">{item.caption}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-white/40">
                      {new Date(item.scheduled_date).toLocaleDateString()}
                    </span>
                    <button
                      onClick={() => copyToClipboard(item.caption)}
                      className="text-indigo-500 hover:text-indigo-400"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Orders */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Recent Orders</h2>
          {recentOrders.length === 0 ? (
            <EmptyState
              icon={ShoppingBag}
              title="No orders yet"
              description="Browse the marketplace to get started"
            />
          ) : (
            <div className="space-y-3">
              {recentOrders.map(order => (
                <div key={order.id} className="bg-white/[0.03] border border-white/[0.08] rounded-lg p-4">
                  <div className="flex items-start justify-between mb-2">
                    <span className="font-medium">{order.service_name}</span>
                    <Badge variant={order.status === 'completed' ? 'success' : 'secondary'}>
                      {order.status}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/60 text-sm">₦{order.total_price.toLocaleString()}</span>
                    <span className="text-xs text-white/40">
                      {new Date(order.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Brand Alerts */}
      {alerts.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Brand Alerts</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {alerts.map(alert => (
              <div key={alert.id} className="bg-amber-500/[0.1] border border-amber-500/[0.3] rounded-lg p-4">
                <p className="text-sm text-white/80">{alert.findings}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions FAB */}
      <div className="fixed bottom-24 right-6 z-40">
        {fabOpen && (
          <div className="absolute bottom-16 right-0 space-y-3 mb-4">
            <button
              onClick={() => window.location.href = '/content-engine'}
              className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 px-4 py-3 rounded-lg shadow-lg transition-colors"
            >
              <Zap className="w-5 h-5" />
              <span>Generate Content</span>
            </button>
            <button
              onClick={() => window.location.href = '/business-stack'}
              className="flex items-center space-x-2 bg-amber-600 hover:bg-amber-700 px-4 py-3 rounded-lg shadow-lg transition-colors"
            >
              <Plus className="w-5 h-5" />
              <span>New Invoice</span>
            </button>
            <button
              onClick={handleQuickSync}
              className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 px-4 py-3 rounded-lg shadow-lg transition-colors"
            >
              <Clock className="w-5 h-5" />
              <span>Sync Brain</span>
            </button>
          </div>
        )}
        
        <button
          onClick={() => setFabOpen(!fabOpen)}
          className="w-14 h-14 bg-indigo-600 hover:bg-indigo-700 rounded-full shadow-lg flex items-center justify-center transition-all"
        >
          <Plus className={`w-6 h-6 transition-transform ${fabOpen ? 'rotate-45' : ''}`} />
        </button>
      </div>
    </div>
  )
}
