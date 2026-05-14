import React, { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { callGroq } from '../lib/groq'
import { callGemini } from '../lib/gemini'
import { Zap, Copy, Download, Calendar, Check } from 'lucide-react'
import Spinner from '../components/ui/Spinner'
import Badge from '../components/ui/Badge'

const PLATFORMS = ['Instagram', 'TikTok', 'LinkedIn', 'X', 'Facebook', 'Blog']
const CONTENT_TYPES = ['Post', 'Reel', 'Story', 'Blog Post', 'Campaign']
const IMAGE_STYLES = ['Photorealistic', 'Illustration', 'Minimal', 'Bold Graphic', 'Cinematic', 'Abstract']

export default function ContentEngine() {
  const { brandProfile, user } = useAuth()
  const [platform, setPlatform] = useState('Instagram')
  const [contentType, setContentType] = useState('Post')
  const [topic, setTopic] = useState('')
  const [generating, setGenerating] = useState(false)
  const [results, setResults] = useState<{groq: any, gemini: any} | null>(null)
  const [selectedVersion, setSelectedVersion] = useState<'A' | 'B' | null>(null)
  const [generatedImages, setGeneratedImages] = useState<{a: string, b: string} | null>(null)
  const [imageStyle, setImageStyle] = useState('Photorealistic')
  const [generatingImage, setGeneratingImage] = useState(false)
  const [showSaveModal, setShowSaveModal] = useState(false)
  const [scheduledDate, setScheduledDate] = useState('')

  async function handleGenerate() {
    if (!brandProfile || !topic) return
    setGenerating(true)

    try {
      const prompt = `You are an expert brand content strategist for ${brandProfile.brand_name}, 
      a ${brandProfile.industry} brand.
Brand tone of voice: ${brandProfile.tone_of_voice}
Target audience: ${brandProfile.target_audience}
Platform: ${platform}
Content type: ${contentType}
Topic/Brief: ${topic}

Generate the following with EXACTLY these labels:

CAPTION:
[Write a powerful, engaging, platform-optimized caption. Match brand tone exactly. Include emotional hook. Call to action at end.]

HASHTAGS:
[15 targeted hashtags mixing broad and niche. No spaces within hashtags.]

VISUAL CONCEPT:
[Describe the ideal image or video in detail. Include: composition, colors, mood, subjects, text overlays, style. Make it actionable for a designer or AI image generator.]

ENGAGEMENT STRATEGY:
[3 specific actions to take on ${platform} today:
1. What type of content to comment on
2. Which communities or hashtags to engage in
3. Best posting time and frequency this week]

RISK RATING: [Low/Medium/High]
[One sentence explaining content risk level for this brand.]`

      const [groqResult, geminiResult] = await Promise.all([
        callGroq(prompt),
        callGemini(prompt)
      ])

      // Parse results
      const parseResult = (text: string) => {
        const sections: any = {}
        const lines = text.split('\n')
        let currentSection = ''
        
        for (const line of lines) {
          if (line.startsWith('CAPTION:')) currentSection = 'caption'
          else if (line.startsWith('HASHTAGS:')) currentSection = 'hashtags'
          else if (line.startsWith('VISUAL CONCEPT:')) currentSection = 'visual'
          else if (line.startsWith('ENGAGEMENT STRATEGY:')) currentSection = 'engagement'
          else if (line.startsWith('RISK RATING:')) {
            sections.riskRating = line.replace('RISK RATING:', '').trim()
          } else if (currentSection) {
            sections[currentSection] = (sections[currentSection] || '') + line + '\n'
          }
        }
        return sections
      }

      setResults({
        groq: parseResult(groqResult),
        gemini: parseResult(geminiResult)
      })
    } catch (error) {
      console.error('Generation error:', error)
    } finally {
      setGenerating(false)
    }
  }

  async function generateImages() {
    if (!results || !brandProfile) return
    setGeneratingImage(true)

    try {
      const visualA = results.groq.visual || ''
      const visualB = results.gemini.visual || ''

      const imageUrlA = `https://image.pollinations.ai/prompt/${encodeURIComponent(
        visualA + `, ${brandProfile.brand_name} brand aesthetic, ${imageStyle}, professional marketing visual, high quality`
      )}?width=1024&height=1024&nologo=true&enhance=true`

      const imageUrlB = `https://image.pollinations.ai/prompt/${encodeURIComponent(
        visualB + `, ${brandProfile.brand_name} brand aesthetic, ${imageStyle}, professional marketing visual, high quality`
      )}?width=1024&height=1024&nologo=true&enhance=true`

      setGeneratedImages({ a: imageUrlA, b: imageUrlB })
    } catch (error) {
      console.error('Image generation error:', error)
    } finally {
      setGeneratingImage(false)
    }
  }

  async function saveToCalendar(version: 'A' | 'B') {
    if (!brandProfile || !results) return

    const content = version === 'A' ? results.groq : results.gemini

    try {
      await supabase.from('content_calendar').insert({
        brand_id: brandProfile.id,
        user_id: user?.id,
        scheduled_date: scheduledDate || new Date().toISOString(),
        platform,
        content_type: contentType,
        caption: content.caption,
        hashtags: content.hashtags,
        visual_concept: content.visual,
        generated_image_url: generatedImages?.[version.toLowerCase() as 'a' | 'b'],
        engagement_strategy: content.engagement,
        risk_rating: content.riskRating,
        status: 'draft'
      })

      setShowSaveModal(false)
      alert('Content saved to calendar!')
    } catch (error) {
      console.error('Save error:', error)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  const ResultCard = ({ version, data, color }: { version: string, data: any, color: string }) => (
    <div className={`bg-white/[0.03] border rounded-xl p-6 transition-opacity ${
      selectedVersion && selectedVersion !== version ? 'opacity-30' : ''
    } ${color}`}>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold">Version {version}</h3>
        <Badge>{version === 'A' ? 'Groq' : 'Gemini'}</Badge>
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-white/60">CAPTION</span>
            <button onClick={() => copyToClipboard(data.caption)} className="text-indigo-500 hover:text-indigo-400">
              <Copy className="w-4 h-4" />
            </button>
          </div>
          <p className="text-white/80 whitespace-pre-wrap">{data.caption}</p>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-white/60">HASHTAGS</span>
            <button onClick={() => copyToClipboard(data.hashtags)} className="text-indigo-500 hover:text-indigo-400">
              <Copy className="w-4 h-4" />
            </button>
          </div>
          <p className="text-white/80 text-sm">{data.hashtags}</p>
        </div>

        <div>
          <span className="text-sm text-white/60">VISUAL CONCEPT</span>
          <p className="text-white/80 text-sm mt-1">{data.visual}</p>
        </div>

        <div>
          <span className="text-sm text-white/60">ENGAGEMENT STRATEGY</span>
          <p className="text-white/80 text-sm mt-1">{data.engagement}</p>
        </div>

        <div className="flex items-center justify-between">
          <Badge variant={data.riskRating?.includes('Low') ? 'success' : data.riskRating?.includes('Medium') ? 'warning' : 'danger'}>
            {data.riskRating}
          </Badge>
        </div>
      </div>

      <button
        onClick={() => setSelectedVersion(version as 'A' | 'B')}
        className={`w-full mt-6 py-3 rounded-lg font-semibold transition-colors ${
          selectedVersion === version
            ? 'bg-green-600 hover:bg-green-700'
            : 'bg-indigo-600 hover:bg-indigo-700'
        }`}
      >
        {selectedVersion === version ? '✓ Selected' : 'Use This Version'}
      </button>
    </div>
  )

  return (
    <div className="p-6 space-y-8">
      {/* Input Section */}
      <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-8">
        <h2 className="text-2xl font-bold mb-6">Generate Content</h2>

        <div className="mb-6">
          <label className="block text-sm text-white/60 mb-2">Platform</label>
          <div className="flex flex-wrap gap-2">
            {PLATFORMS.map(p => (
              <button
                key={p}
                onClick={() => setPlatform(p)}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  platform === p
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white/[0.03] border border-white/[0.08] hover:border-white/[0.2]'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <label className="block text-sm text-white/60 mb-2">Content Type</label>
          <div className="flex flex-wrap gap-2">
            {CONTENT_TYPES.map(t => (
              <button
                key={t}
                onClick={() => setContentType(t)}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  contentType === t
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white/[0.03] border border-white/[0.08] hover:border-white/[0.2]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <label className="block text-sm text-white/60 mb-2">Topic / Brief</label>
          <textarea
            value={topic}
            onChange={e => setTopic(e.target.value)}
            className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 focus:border-indigo-500 outline-none h-32 resize-none"
            placeholder="What do you want to create content about?"
            maxLength={500}
          />
          <p className="text-right text-xs text-white/40 mt-1">{topic.length}/500</p>
        </div>

        <button
          onClick={handleGenerate}
          disabled={generating || !topic}
          className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 py-4 rounded-xl font-semibold text-lg transition-colors flex items-center justify-center space-x-2"
        >
          {generating ? (
            <>
              <Spinner size="sm" />
              <span>Two AI minds crafting your content...</span>
            </>
          ) : (
            <>
              <Zap className="w-5 h-5" />
              <span>Generate Content</span>
            </>
          )}
        </button>
      </div>

      {/* Results */}
      {results && (
        <>
          <div className="grid md:grid-cols-2 gap-8">
            <ResultCard version="A" data={results.groq} color="border-indigo-500/[0.3]" />
            <ResultCard version="B" data={results.gemini} color="border-amber-500/[0.3]" />
          </div>

          {selectedVersion && (
            <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-8">
              <h3 className="text-xl font-bold mb-6">Generate Visual</h3>
              
              <div className="mb-6">
                <label className="block text-sm text-white/60 mb-2">Style</label>
                <div className="flex flex-wrap gap-2">
                  {IMAGE_STYLES.map(s => (
                    <button
                      key={s}
                      onClick={() => setImageStyle(s)}
                      className={`px-4 py-2 rounded-lg transition-colors ${
                        imageStyle === s
                          ? 'bg-indigo-600 text-white'
                          : 'bg-white/[0.03] border border-white/[0.08] hover:border-white/[0.2]'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={generateImages}
                disabled={generatingImage}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 py-4 rounded-xl font-semibold transition-colors"
              >
                {generatingImage ? 'Generating...' : 'Generate Visual'}
              </button>

              {generatedImages && (
                <div className="grid md:grid-cols-2 gap-6 mt-8">
                  <div>
                    <img src={generatedImages.a} alt="Version A" className="w-full rounded-lg mb-4" />
                    <a href={generatedImages.a} download className="flex items-center justify-center space-x-2 text-indigo-500 hover:text-indigo-400">
                      <Download className="w-4 h-4" />
                      <span>Download</span>
                    </a>
                  </div>
                  <div>
                    <img src={generatedImages.b} alt="Version B" className="w-full rounded-lg mb-4" />
                    <a href={generatedImages.b} download className="flex items-center justify-center space-x-2 text-indigo-500 hover:text-indigo-400">
                      <Download className="w-4 h-4" />
                      <span>Download</span>
                    </a>
                  </div>
                </div>
              )}
            </div>
          )}

          <button
            onClick={() => setShowSaveModal(true)}
            disabled={!selectedVersion}
            className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-50 py-4 rounded-xl font-semibold transition-colors flex items-center justify-center space-x-2"
          >
            <Calendar className="w-5 h-5" />
            <span>Save to Calendar</span>
          </button>
        </>
      )}

      {/* Save Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowSaveModal(false)} />
          <div className="relative bg-[#080808] border border-white/[0.08] rounded-2xl p-8 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold mb-6">Save to Calendar</h3>
            
            <div className="mb-6">
              <label className="block text-sm text-white/60 mb-2">Scheduled Date</label>
              <input
                type="date"
                value={scheduledDate}
                onChange={e => setScheduledDate(e.target.value)}
                className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 focus:border-indigo-500 outline-none"
              />
            </div>

            <div className="flex space-x-4">
              <button
                onClick={() => setShowSaveModal(false)}
                className="flex-1 bg-white/[0.03] border border-white/[0.08] py-3 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={() => saveToCalendar(selectedVersion!)}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 py-3 rounded-lg"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
