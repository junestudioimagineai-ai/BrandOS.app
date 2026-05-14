import React, { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { Calendar as CalendarIcon, Copy, Edit, Trash2, Check } from 'lucide-react'
import Badge from '../components/ui/Badge'
import EmptyState from '../components/ui/EmptyState'

const PLATFORMS = ['All', 'Instagram', 'TikTok', 'LinkedIn', 'X', 'Facebook', 'Blog']

export default function ContentCalendar() {
  const { brandProfile } = useAuth()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDay, setSelectedDay] = useState<Date | null>(null)
  const [contentList, setContentList] = useState<any[]>([])
  const [activeFilter, setActiveFilter] = useState('All')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchContent()
  }, [brandProfile])

  async function fetchContent() {
    if (!brandProfile) return
    try {
      const { data } = await supabase
        .from('content_calendar')
        .select('*')
        .eq('brand_id', brandProfile.id)
        .order('scheduled_date', { ascending: true })
      setContentList(data || [])
    } catch (error) {
      console.error('Fetch error:', error)
    } finally {
      setLoading(false)
    }
  }

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDay = firstDay.getDay()

    const days = []
    for (let i = 0; i < startingDay; i++) {
      days.push(null)
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i))
    }
    return days
  }

  const getContentForDay = (date: Date) => {
    return contentList.filter(c => {
      const contentDate = new Date(c.scheduled_date)
      return contentDate.toDateString() === date.toDateString()
    })
  }

  const filteredContent = activeFilter === 'All' 
    ? contentList 
    : contentList.filter(c => c.platform === activeFilter)

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  const isToday = (date: Date) => {
    const today = new Date()
    return date.toDateString() === today.toDateString()
  }

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December']

  if (loading) {
    return <div className="flex items-center justify-center h-full">Loading...</div>
  }

  return (
    <div className="p-6 space-y-8">
      {/* Calendar Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() - 1)))}
            className="px-4 py-2 bg-white/[0.03] border border-white/[0.08] rounded-lg"
          >
            ←
          </button>
          <h2 className="text-2xl font-bold">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h2>
          <button
            onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + 1)))}
            className="px-4 py-2 bg-white/[0.03] border border-white/[0.08] rounded-lg"
          >
            →
          </button>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setViewMode('grid')}
            className={`px-4 py-2 rounded-lg ${viewMode === 'grid' ? 'bg-indigo-600' : 'bg-white/[0.03]'}`}
          >
            Grid
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`px-4 py-2 rounded-lg ${viewMode === 'list' ? 'bg-indigo-600' : 'bg-white/[0.03]'}`}
          >
            List
          </button>
        </div>
      </div>

      {viewMode === 'grid' ? (
        /* Grid View */
        <div className="grid grid-cols-7 gap-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="text-center text-sm text-white/60 py-2">{day}</div>
          ))}
          {getDaysInMonth(currentDate).map((date, i) => {
            const dayContent = date ? getContentForDay(date) : []
            return (
              <div
                key={i}
                onClick={() => date && setSelectedDay(date)}
                className={`min-h-[100px] p-2 rounded-lg cursor-pointer transition-colors ${
                  !date ? 'bg-transparent' : 
                  isToday(date) ? 'border-2 border-amber-500 bg-white/[0.05]' :
                  'bg-white/[0.03] border border-white/[0.08] hover:bg-white/[0.05]'
                }`}
              >
                {date && (
                  <>
                    <span className={`text-sm ${isToday(date) ? 'text-amber-500 font-bold' : 'text-white/60'}`}>
                      {date.getDate()}
                    </span>
                    {dayContent.length > 0 && (
                      <div className="mt-1 space-y-1">
                        {dayContent.slice(0, 3).map((c, j) => (
                          <div key={j} className="w-2 h-2 bg-indigo-500 rounded-full" />
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            )
          })}
        </div>
      ) : (
        /* List View */
        <div className="space-y-4">
          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-2">
            {PLATFORMS.map(p => (
              <button
                key={p}
                onClick={() => setActiveFilter(p)}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  activeFilter === p
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white/[0.03] border border-white/[0.08]'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          {filteredContent.length === 0 ? (
            <EmptyState
              icon={CalendarIcon}
              title="No content found"
              description="Create your first piece of content"
            />
          ) : (
            <div className="space-y-3">
              {filteredContent.map(item => (
                <div key={item.id} className="bg-white/[0.03] border border-white/[0.08] rounded-lg p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center space-x-3">
                      <Badge>{item.platform}</Badge>
                      <Badge variant="secondary">{item.content_type}</Badge>
                      <Badge variant={item.status === 'published' ? 'success' : 'secondary'}>{item.status}</Badge>
                    </div>
                    <span className="text-sm text-white/60">
                      {new Date(item.scheduled_date).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-white/60 text-sm line-clamp-2 mb-3">{item.caption}</p>
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={() => copyToClipboard(item.caption)}
                      className="flex items-center space-x-1 text-indigo-500 hover:text-indigo-400 text-sm"
                    >
                      <Copy className="w-4 h-4" />
                      <span>Copy Caption</span>
                    </button>
                    <button
                      onClick={() => copyToClipboard(item.hashtags)}
                      className="flex items-center space-x-1 text-indigo-500 hover:text-indigo-400 text-sm"
                    >
                      <Copy className="w-4 h-4" />
                      <span>Copy Hashtags</span>
                    </button>
                    <button className="flex items-center space-x-1 text-green-500 hover:text-green-400 text-sm">
                      <Check className="w-4 h-4" />
                      <span>Mark Posted</span>
                    </button>
                    <button className="text-white/60 hover:text-white">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button className="text-red-500 hover:text-red-400">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Day Detail Panel */}
      {selectedDay && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSelectedDay(null)} />
          <div className="relative w-full max-w-md bg-[#080808] border-l border-white/[0.08] p-6 overflow-y-auto">
            <h3 className="text-xl font-bold mb-6">
              {selectedDay.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </h3>
            
            {getContentForDay(selectedDay).length === 0 ? (
              <p className="text-white/60">No content scheduled for this day.</p>
            ) : (
              <div className="space-y-4">
                {getContentForDay(selectedDay).map(item => (
                  <div key={item.id} className="bg-white/[0.03] border border-white/[0.08] rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <Badge>{item.platform}</Badge>
                      <Badge variant={item.status === 'published' ? 'success' : 'secondary'}>{item.status}</Badge>
                    </div>
                    <p className="text-white/60 text-sm">{item.caption}</p>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={() => setSelectedDay(null)}
              className="w-full mt-6 bg-indigo-600 hover:bg-indigo-700 py-3 rounded-lg"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
