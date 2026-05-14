import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { TrendingUp, ShoppingBag, FileText, Zap } from 'lucide-react'
import Badge from '../components/ui/Badge'

export default function Analytics() {
  const { brandProfile, user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [currency, setCurrency] = useState<'NGN' | 'USD' | 'GBP' | 'AUD'>('NGN')
  const [stats, setStats] = useState({
    contentThisMonth: 0,
    ordersThisMonth: 0,
    totalSpent: 0,
    totalSyncs: 0
  })
  const [contentData, setContentData] = useState<any[]>([])
  const [platformData, setPlatformData] = useState<any[]>([])
  const [orderData, setOrderData] = useState<any[]>([])
  const [spendData, setSpendData] = useState<any[]>([])
  const [healthScore, setHealthScore] = useState(0)
  const [healthChecklist, setHealthChecklist] = useState<any[]>([])

  const currencyRates = {
    NGN: 1,
    USD: 1600,
    GBP: 2050,
    AUD: 1020
  }

  const currencySymbols = {
    NGN: '₦',
    USD: '$',
    GBP: '£',
    AUD: 'A$'
  }

  useEffect(() => {
    fetchAnalytics()
  }, [brandProfile, currency])

  async function fetchAnalytics() {
    if (!brandProfile || !user) return
    
    try {
      // Content this month
      const startOfMonth = new Date()
      startOfMonth.setDate(1)
      startOfMonth.setHours(0, 0, 0, 0)

      const { count: contentCount } = await supabase
        .from('content_calendar')
        .select('*', { count: 'exact', head: true })
        .eq('brand_id', brandProfile.id)
        .gte('created_at', startOfMonth.toISOString())

      // Orders this month
      const { count: ordersCount } = await supabase
        .from('marketplace_orders')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .gte('created_at', startOfMonth.toISOString())

      // Total spent
      const { data: orders } = await supabase
        .from('marketplace_orders')
        .select('total_price')
        .eq('user_id', user.id)
        .eq('wallet_deducted', true)

      const totalSpent = orders?.reduce((sum, o) => sum + (o.total_price || 0), 0) || 0

      // Total syncs
      const { count: syncCount } = await supabase
        .from('brand_sync_logs')
        .select('*', { count: 'exact', head: true })
        .eq('brand_id', brandProfile.id)

      // Daily content for last 30 days
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

      const { data: contentList } = await supabase
        .from('content_calendar')
        .select('created_at, platform')
        .eq('brand_id', brandProfile.id)
        .gte('created_at', thirtyDaysAgo.toISOString())

      // Process content data
      const dailyContent: Record<string, number> = {}
      const byPlatform: Record<string, number> = {}
      
      contentList?.forEach(item => {
        const date = new Date(item.created_at).toLocaleDateString()
        dailyContent[date] = (dailyContent[date] || 0) + 1
        byPlatform[item.platform] = (byPlatform[item.platform] || 0) + 1
      })

      setContentData(Object.entries(dailyContent).map(([date, count]) => ({ date, count })))
      setPlatformData(Object.entries(byPlatform).map(([platform, count]) => ({ platform, count })))

      // Calculate health score
      let score = 0
      const checklist = []

      if (brandProfile.logo_url) {
        score += 20
        checklist.push({ item: 'Logo uploaded', done: true })
      } else {
        checklist.push({ item: 'Upload logo', done: false })
      }

      const hasAllSocials = 
        brandProfile.instagram_handle &&
        brandProfile.tiktok_handle &&
        brandProfile.linkedin_handle &&
        brandProfile.x_handle &&
        brandProfile.facebook_handle

      if (hasAllSocials) {
        score += 20
        checklist.push({ item: 'All social handles filled', done: true })
      } else {
        checklist.push({ item: 'Complete social handles', done: false })
      }

      if (brandProfile.last_synced_at) {
        const lastSync = new Date(brandProfile.last_synced_at)
        const daysSinceSync = (Date.now() - lastSync.getTime()) / (1000 * 60 * 60 * 24)
        if (daysSinceSync <= 7) {
          score += 20
          checklist.push({ item: 'Synced within 7 days', done: true })
        } else {
          checklist.push({ item: 'Sync brand (over 7 days)', done: false })
        }
      } else {
        checklist.push({ item: 'Sync your brand', done: false })
      }

      if ((contentCount || 0) > 0) {
        score += 20
        checklist.push({ item: 'Content added this week', done: true })
      } else {
        checklist.push({ item: 'Add content this week', done: false })
      }

      if ((ordersCount || 0) > 0) {
        score += 20
        checklist.push({ item: 'Order placed', done: true })
      } else {
        checklist.push({ item: 'Place an order', done: false })
      }

      setHealthScore(score)
      setHealthChecklist(checklist)

      setStats({
        contentThisMonth: contentCount || 0,
        ordersThisMonth: ordersCount || 0,
        totalSpent: totalSpent / currencyRates[currency],
        totalSyncs: syncCount || 0
      })

    } catch (error) {
      console.error('Analytics fetch error:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-full">Loading...</div>
  }

  const getHealthColor = (score: number) => {
    if (score >= 80) return 'text-green-500'
    if (score >= 50) return 'text-amber-500'
    return 'text-red-500'
  }

  return (
    <div className="p-6 space-y-8">
      {/* Currency Selector */}
      <div className="flex justify-end">
        <select
          value={currency}
          onChange={e => setCurrency(e.target.value as any)}
          className="bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-2"
        >
          <option value="NGN">₦ NGN</option>
          <option value="USD">$ USD</option>
          <option value="GBP">£ GBP</option>
          <option value="AUD">A$ AUD</option>
        </select>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white/[0.03] border border-white/[0.08] rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <FileText className="w-6 h-6 text-indigo-500" />
            <span className="text-sm text-white/60">Content This Month</span>
          </div>
          <p className="text-3xl font-bold">{stats.contentThisMonth}</p>
        </div>

        <div className="bg-white/[0.03] border border-white/[0.08] rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <ShoppingBag className="w-6 h-6 text-amber-500" />
            <span className="text-sm text-white/60">Orders This Month</span>
          </div>
          <p className="text-3xl font-bold">{stats.ordersThisMonth}</p>
        </div>

        <div className="bg-white/[0.03] border border-white/[0.08] rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <TrendingUp className="w-6 h-6 text-green-500" />
            <span className="text-sm text-white/60">Total Spent</span>
          </div>
          <p className="text-3xl font-bold">
            {currencySymbols[currency]}{stats.totalSpent.toLocaleString(undefined, { maximumFractionDigits: 2 })}
          </p>
        </div>

        <div className="bg-white/[0.03] border border-white/[0.08] rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <Zap className="w-6 h-6 text-blue-500" />
            <span className="text-sm text-white/60">Total Syncs</span>
          </div>
          <p className="text-3xl font-bold">{stats.totalSyncs}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white/[0.03] border border-white/[0.08] rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-4">Daily Content (Last 30 Days)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={contentData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
              <XAxis dataKey="date" stroke="#ffffff60" fontSize={12} />
              <YAxis stroke="#ffffff60" fontSize={12} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#080808', border: '1px solid #ffffff10' }}
              />
              <Line type="monotone" dataKey="count" stroke="#6366F1" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white/[0.03] border border-white/[0.08] rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-4">Content by Platform</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={platformData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
              <XAxis dataKey="platform" stroke="#ffffff60" fontSize={12} />
              <YAxis stroke="#ffffff60" fontSize={12} />
              <Tooltip
                contentStyle={{ backgroundColor: '#080808', border: '1px solid #ffffff10' }}
              />
              <Bar dataKey="count" fill="#F59E0B" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Brand Health Score */}
      <div className="bg-white/[0.03] border border-white/[0.08] rounded-xl p-8">
        <h3 className="text-xl font-semibold mb-6">Brand Health Score</h3>
        
        <div className="flex items-center space-x-8">
          <div className="relative w-32 h-32">
            <svg className="w-32 h-32 transform -rotate-90">
              <circle
                cx="64"
                cy="64"
                r="56"
                stroke="#ffffff10"
                strokeWidth="16"
                fill="none"
              />
              <circle
                cx="64"
                cy="64"
                r="56"
                stroke={healthScore >= 80 ? '#22c55e' : healthScore >= 50 ? '#f59e0b' : '#ef4444'}
                strokeWidth="16"
                fill="none"
                strokeDasharray={`${(healthScore / 100) * 352} 352`}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className={`text-3xl font-bold ${getHealthColor(healthScore)}`}>
                {healthScore}
              </span>
            </div>
          </div>

          <div className="flex-1 space-y-2">
            {healthChecklist.map((item, i) => (
              <div key={i} className="flex items-center space-x-3">
                {item.done ? (
                  <span className="text-green-500">✓</span>
                ) : (
                  <span className="text-white/20">○</span>
                )}
                <span className={item.done ? 'text-white/80' : 'text-white/40'}>{item.item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
