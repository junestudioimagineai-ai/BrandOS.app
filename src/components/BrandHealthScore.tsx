import React from 'react'
import { Activity, TrendingUp, Shield } from 'lucide-react'

interface BrandHealthScoreProps {
  brand: {
    logo_url?: string | null
    instagram_handle?: string | null
    tiktok_handle?: string | null
    linkedin_handle?: string | null
    x_handle?: string | null
    facebook_handle?: string | null
    last_synced_at?: string | null
  } | null
  contentCount: number
  hasOrders: boolean
}

export const BrandHealthScore: React.FC<BrandHealthScoreProps> = ({
  brand,
  contentCount,
  hasOrders,
}) => {
  // Calculate score
  let score = 0
  const checklist: Array<{ label: string; done: boolean }> = []

  // +20 logo uploaded
  const hasLogo = !!brand?.logo_url
  score += hasLogo ? 20 : 0
  checklist.push({ label: 'Logo uploaded', done: hasLogo })

  // +20 all 5 social handles filled
  const hasAllSocials = !!(
    brand?.instagram_handle &&
    brand?.tiktok_handle &&
    brand?.linkedin_handle &&
    brand?.x_handle &&
    brand?.facebook_handle
  )
  score += hasAllSocials ? 20 : 0
  checklist.push({ label: 'All social handles added', done: hasAllSocials })

  // +20 synced within 7 days
  const lastSync = brand?.last_synced_at ? new Date(brand.last_synced_at) : null
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
  const recentlySynced = lastSync ? lastSync > sevenDaysAgo : false
  score += recentlySynced ? 20 : 0
  checklist.push({ label: 'Synced within 7 days', done: recentlySynced })

  // +20 content added this week
  const hasContentThisWeek = contentCount > 0
  score += hasContentThisWeek ? 20 : 0
  checklist.push({ label: 'Content added this week', done: hasContentThisWeek })

  // +20 any order placed
  score += hasOrders ? 20 : 0
  checklist.push({ label: 'Order placed', done: hasOrders })

  // Determine color
  let colorClass = 'text-red-500'
  if (score >= 80) colorClass = 'text-green-500'
  else if (score >= 40) colorClass = 'text-amber-500'

  // SVG circle calculations
  const radius = 36
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (score / 100) * circumference

  return (
    <div className="bg-white/[0.03] border border-white/[0.08] rounded-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <Activity className="w-5 h-5 text-indigo-400" />
          Brand Health Score
        </h3>
        <span className={`text-3xl font-bold ${colorClass}`}>{score}/100</span>
      </div>

      {/* Circular progress */}
      <div className="flex justify-center mb-6">
        <div className="relative w-32 h-32">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            {/* Background circle */}
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="8"
            />
            {/* Progress circle */}
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
              className={colorClass}
              style={{
                strokeDasharray: circumference,
                strokeDashoffset: strokeDashoffset,
                transition: 'stroke-dashoffset 0.5s ease-in-out',
              }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <TrendingUp className={`w-8 h-8 ${colorClass}`} />
          </div>
        </div>
      </div>

      {/* Checklist */}
      <div className="space-y-2">
        {checklist.map((item, index) => (
          <div key={index} className="flex items-center gap-3">
            <div
              className={`w-5 h-5 rounded-full flex items-center justify-center ${
                item.done ? 'bg-green-600' : 'bg-white/10'
              }`}
            >
              {item.done && <Shield className="w-3 h-3 text-white" />}
            </div>
            <span className={`text-sm ${item.done ? 'text-white/80' : 'text-white/40'}`}>
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
