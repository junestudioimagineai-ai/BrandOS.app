import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { callGroq } from '../lib/groq'
import { Edit, RefreshCw, Clock, Instagram, Video, Linkedin, Twitter, Facebook, Globe } from 'lucide-react'
import Spinner from '../components/ui/Spinner'
import Badge from '../components/ui/Badge'

export default function BrandBrain() {
  const { brandProfile } = useAuth()
  const [loading, setLoading] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [syncResults, setSyncResults] = useState<any>(null)
  const [syncHistory, setSyncHistory] = useState<any[]>([])
  const [editPanelOpen, setEditPanelOpen] = useState(false)

  useEffect(() => {
    fetchSyncHistory()
  }, [])

  async function fetchSyncHistory() {
    if (!brandProfile) return
    try {
      const { data } = await supabase
        .from('brand_sync_logs')
        .select('*')
        .eq('brand_id', brandProfile.id)
        .order('synced_at', { ascending: false })
        .limit(5)
      setSyncHistory(data || [])
    } catch (error) {
      console.error('Fetch sync history error:', error)
    }
  }

  async function handleSync() {
    if (!brandProfile) return
    setSyncing(true)

    try {
      // Fetch DuckDuckGo trends
      const query = `${brandProfile.industry} trends 2026`
      const response = await fetch(
        `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1`
      )
      const data = await response.json()
      
      const findings = data.AbstractText || ''
      const relatedTopics = data.RelatedTopics?.map((t: any) => t.Text).join(', ') || ''

      // Call Groq for analysis
      const prompt = `Based on these industry trends: ${findings} ${relatedTopics}
For brand ${brandProfile.brand_name} in ${brandProfile.industry} industry
with tone ${brandProfile.tone_of_voice}:

Generate exactly this format:

OPPORTUNITY 1: [specific content idea]
OPPORTUNITY 2: [specific content idea]  
OPPORTUNITY 3: [specific content idea]
ALERT: [one brand recommendation or warning]
TACTIC 1: [specific engagement action]
TACTIC 2: [specific engagement action]`

      const aiResponse = await callGroq(prompt)

      // Parse response
      const opportunities = []
      let alert = ''
      const tactics = []

      const lines = aiResponse.split('\n')
      for (const line of lines) {
        if (line.startsWith('OPPORTUNITY')) {
          opportunities.push(line.replace(/^OPPORTUNITY \d+:\s*/, ''))
        } else if (line.startsWith('ALERT:')) {
          alert = line.replace(/^ALERT:\s*/, '')
        } else if (line.startsWith('TACTIC')) {
          tactics.push(line.replace(/^TACTIC \d+:\s*/, ''))
        }
      }

      const results = { opportunities, alert, tactics }
      setSyncResults(results)

      // Save to sync logs
      await supabase.from('brand_sync_logs').insert({
        brand_id: brandProfile.id,
        sync_type: 'trend_analysis',
        findings: aiResponse,
        synced_at: new Date().toISOString()
      })

      // Update last_synced_at
      await supabase
        .from('brand_profiles')
        .update({ last_synced_at: new Date().toISOString() })
        .eq('id', brandProfile.id)

    } catch (error) {
      console.error('Sync error:', error)
    } finally {
      setSyncing(false)
    }
  }

  if (!brandProfile) {
    return (
      <div className="flex items-center justify-center h-full">
        <Spinner size="lg" />
      </div>
    )
  }

  const socialHandles = [
    { platform: 'Instagram', handle: brandProfile.instagram_handle, icon: Instagram, color: 'text-pink-500' },
    { platform: 'TikTok', handle: brandProfile.tiktok_handle, icon: Video, color: 'text-cyan-500' },
    { platform: 'LinkedIn', handle: brandProfile.linkedin_handle, icon: Linkedin, color: 'text-blue-600' },
    { platform: 'X', handle: brandProfile.x_handle, icon: Twitter, color: 'text-white' },
    { platform: 'Facebook', handle: brandProfile.facebook_handle, icon: Facebook, color: 'text-blue-500' }
  ].filter(s => s.handle)

  return (
    <div className="p-6 space-y-8">
      {/* Brand Card */}
      <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-8">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center space-x-6">
            {brandProfile.logo_url ? (
              <img src={brandProfile.logo_url} alt="Logo" className="w-20 h-20 object-contain" />
            ) : (
              <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-amber-500 rounded-xl" />
            )}
            <div>
              <h1 className="text-3xl font-bold mb-2">{brandProfile.brand_name}</h1>
              <p className="text-white/60">{brandProfile.industry} • {brandProfile.tone_of_voice}</p>
            </div>
          </div>
          <button
            onClick={() => setEditPanelOpen(true)}
            className="flex items-center space-x-2 bg-white/[0.05] border border-white/[0.08] px-4 py-2 rounded-lg hover:bg-white/[0.1] transition-colors"
          >
            <Edit className="w-4 h-4" />
            <span>Edit Brand</span>
          </button>
        </div>

        {/* Color Swatches */}
        <div className="flex space-x-4 mb-6">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded" style={{ backgroundColor: brandProfile.primary_color }} />
            <span className="text-sm text-white/60">Primary</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded" style={{ backgroundColor: brandProfile.secondary_color }} />
            <span className="text-sm text-white/60">Secondary</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded" style={{ backgroundColor: brandProfile.accent_color }} />
            <span className="text-sm text-white/60">Accent</span>
          </div>
        </div>

        {/* Social Handles */}
        <div className="flex flex-wrap gap-4">
          {socialHandles.map((social, i) => (
            <a
              key={i}
              href={`https://${social.platform.toLowerCase()}.com/${social.handle}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center space-x-2 bg-white/[0.03] border border-white/[0.08] px-4 py-2 rounded-lg hover:border-white/[0.2] transition-colors"
            >
              <social.icon className={`w-5 h-5 ${social.color}`} />
              <span className="text-sm">{social.handle}</span>
            </a>
          ))}
        </div>
      </div>

      {/* AI Report */}
      <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-8">
        <h2 className="text-xl font-semibold mb-4">AI Brand Report</h2>
        <div className="prose prose-invert max-w-none">
          <div className="whitespace-pre-wrap text-white/80">
            {brandProfile.brand_ai_profile || 'No AI profile generated yet.'}
          </div>
        </div>
        <button
          onClick={async () => {
            setLoading(true)
            // Regenerate logic here
            setLoading(false)
          }}
          className="mt-4 flex items-center space-x-2 text-indigo-500 hover:text-indigo-400"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Regenerate Report</span>
        </button>
      </div>

      {/* Sync Section */}
      <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold">Brand Sync</h2>
          <button
            onClick={handleSync}
            disabled={syncing}
            className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 px-6 py-3 rounded-lg transition-colors"
          >
            <RefreshCw className={`w-5 h-5 ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'Syncing...' : 'Sync Now'}</span>
          </button>
        </div>

        {brandProfile.last_synced_at && (
          <p className="text-white/60 mb-6">
            Last synced: {new Date(brandProfile.last_synced_at).toLocaleString()}
          </p>
        )}

        {syncResults && (
          <div className="space-y-4">
            {syncResults.opportunities.map((opp: string, i: number) => (
              <div key={i} className="bg-green-500/[0.1] border border-green-500/[0.3] rounded-lg p-4">
                <Badge variant="success">Opportunity {i + 1}</Badge>
                <p className="mt-2 text-white/80">{opp}</p>
              </div>
            ))}
            {syncResults.alert && (
              <div className="bg-amber-500/[0.1] border border-amber-500/[0.3] rounded-lg p-4">
                <Badge variant="warning">Alert</Badge>
                <p className="mt-2 text-white/80">{syncResults.alert}</p>
              </div>
            )}
            {syncResults.tactics.map((tactic: string, i: number) => (
              <div key={i} className="bg-indigo-500/[0.1] border border-indigo-500/[0.3] rounded-lg p-4">
                <Badge>Tactic {i + 1}</Badge>
                <p className="mt-2 text-white/80">{tactic}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Sync History */}
      {syncHistory.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Sync History</h2>
          <div className="space-y-2">
            {syncHistory.map(log => (
              <div key={log.id} className="flex items-center space-x-4 bg-white/[0.03] border border-white/[0.08] rounded-lg p-4">
                <Clock className="w-5 h-5 text-white/40" />
                <div className="flex-1">
                  <p className="text-sm font-medium">{log.sync_type}</p>
                  <p className="text-xs text-white/40">{new Date(log.synced_at).toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Edit Panel Slide-over */}
      {editPanelOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/50" onClick={() => setEditPanelOpen(false)} />
          <div className="relative w-full max-w-md bg-[#080808] border-l border-white/[0.08] p-6 overflow-y-auto">
            <h2 className="text-2xl font-bold mb-6">Edit Brand</h2>
            {/* Edit form would go here */}
            <button
              onClick={() => setEditPanelOpen(false)}
              className="w-full bg-indigo-600 hover:bg-indigo-700 py-3 rounded-lg mt-6"
            >
              Save Changes
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
