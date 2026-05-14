import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { callGroq } from '../lib/groq'
import { Upload, Palette, Type, Mic, Globe, Instagram, Video, Linkedin, Twitter, Facebook } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import Spinner from '../components/ui/Spinner'

const TONE_OPTIONS = [
  'Bold and Loud',
  'Professional',
  'Warm and Friendly',
  'Edgy and Disruptive',
  'Minimal and Clean'
]

const INDUSTRIES = [
  'Technology', 'Fashion', 'Food & Beverage', 'Health & Wellness',
  'Finance', 'Education', 'Entertainment', 'Real Estate',
  'Travel', 'Beauty', 'Sports', 'Automotive', 'Other'
]

export default function Onboarding() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    brand_name: '',
    industry: '',
    website_url: '',
    tone_of_voice: '',
    primary_color: '#6366F1',
    secondary_color: '#8B5CF6',
    accent_color: '#F59E0B',
    font_primary: 'Inter',
    font_secondary: 'Poppins',
    logo_url: '',
    vision_statement: '',
    mission_statement: '',
    target_audience: '',
    instagram_handle: '',
    tiktok_handle: '',
    linkedin_handle: '',
    x_handle: '',
    facebook_handle: ''
  })

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !user) return

    setLoading(true)
    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `${user.id}.${fileExt}`
      const filePath = `logos/${user.id}/${fileName}`

      const { error: uploadError } = await supabase.storage
        .from('brand-assets')
        .upload(filePath, file)

      if (uploadError) throw uploadError

      const { data } = supabase.storage.from('brand-assets').getPublicUrl(filePath)
      setFormData(prev => ({ ...prev, logo_url: data.publicUrl }))
    } catch (error) {
      console.error('Logo upload error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async () => {
    if (!user) return
    setLoading(true)

    try {
      // Generate AI brand profile
      const prompt = `Create a comprehensive brand AI profile for ${formData.brand_name}, 
      a ${formData.industry} brand with ${formData.tone_of_voice} tone of voice.
      Vision: ${formData.vision_statement}
      Mission: ${formData.mission_statement}
      Target Audience: ${formData.target_audience}
      
      Include sections on: Brand Personality, Content Guidelines, Visual Style, 
      Messaging Framework, and Engagement Approach.`

      const brandAiProfile = await callGroq(prompt)

      // Save brand profile
      const { error: profileError } = await supabase.from('brand_profiles').insert({
        user_id: user.id,
        brand_name: formData.brand_name,
        industry: formData.industry,
        logo_url: formData.logo_url,
        primary_color: formData.primary_color,
        secondary_color: formData.secondary_color,
        accent_color: formData.accent_color,
        font_primary: formData.font_primary,
        font_secondary: formData.font_secondary,
        tone_of_voice: formData.tone_of_voice,
        vision_statement: formData.vision_statement,
        mission_statement: formData.mission_statement,
        target_audience: formData.target_audience,
        website_url: formData.website_url,
        instagram_handle: formData.instagram_handle,
        tiktok_handle: formData.tiktok_handle,
        linkedin_handle: formData.linkedin_handle,
        x_handle: formData.x_handle,
        facebook_handle: formData.facebook_handle,
        brand_ai_profile: brandAiProfile
      })

      if (profileError) throw profileError

      // Create welcome notification
      await supabase.from('notifications').insert({
        user_id: user.id,
        title: 'Welcome to BrandOS!',
        message: `Your brand ${formData.brand_name} has been created successfully.`,
        type: 'success'
      })

      navigate('/dashboard')
    } catch (error) {
      console.error('Onboarding error:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading && step === 4) {
    return (
      <div className="min-h-screen bg-[#080808] flex items-center justify-center">
        <div className="text-center">
          <Spinner size="lg" />
          <p className="mt-4 text-white/60">Generating your brand AI profile...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#080808] text-white">
      {/* Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-white/[0.08]">
        <div 
          className="h-full bg-indigo-600 transition-all duration-300"
          style={{ width: `${(step / 4) * 100}%` }}
        />
      </div>

      <div className="max-w-3xl mx-auto px-4 py-12">
        {/* Step Indicator */}
        <div className="flex justify-between mb-12">
          {[1, 2, 3, 4].map(s => (
            <div key={s} className={`w-10 h-10 rounded-full flex items-center justify-center ${
              s <= step ? 'bg-indigo-600' : 'bg-white/[0.08]'
            }`}>
              {s}
            </div>
          ))}
        </div>

        {/* Step 1: Brand Identity */}
        {step === 1 && (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold">Brand Identity</h2>
            
            <div>
              <label className="block text-sm text-white/60 mb-2">Brand Name *</label>
              <input
                type="text"
                value={formData.brand_name}
                onChange={e => setFormData(prev => ({ ...prev, brand_name: e.target.value }))}
                className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 focus:border-indigo-500 outline-none"
                placeholder="Your brand name"
              />
            </div>

            <div>
              <label className="block text-sm text-white/60 mb-2">Industry</label>
              <select
                value={formData.industry}
                onChange={e => setFormData(prev => ({ ...prev, industry: e.target.value }))}
                className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 focus:border-indigo-500 outline-none"
              >
                <option value="">Select industry</option>
                {INDUSTRIES.map(ind => (
                  <option key={ind} value={ind}>{ind}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm text-white/60 mb-2">Website URL</label>
              <input
                type="url"
                value={formData.website_url}
                onChange={e => setFormData(prev => ({ ...prev, website_url: e.target.value }))}
                className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 focus:border-indigo-500 outline-none"
                placeholder="https://yourbrand.com"
              />
            </div>

            <div>
              <label className="block text-sm text-white/60 mb-2">Tone of Voice</label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {TONE_OPTIONS.map(tone => (
                  <button
                    key={tone}
                    onClick={() => setFormData(prev => ({ ...prev, tone_of_voice: tone }))}
                    className={`p-4 rounded-lg border transition-all ${
                      formData.tone_of_voice === tone
                        ? 'border-indigo-500 bg-indigo-600/20'
                        : 'border-white/[0.08] hover:border-white/[0.2]'
                    }`}
                  >
                    {tone}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => setStep(2)}
              disabled={!formData.brand_name || !formData.tone_of_voice}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed py-4 rounded-lg font-semibold transition-colors"
            >
              Continue
            </button>
          </div>
        )}

        {/* Step 2: Visual Identity */}
        {step === 2 && (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold">Visual Identity</h2>

            <div>
              <label className="block text-sm text-white/60 mb-2">Brand Logo</label>
              <div className="border border-white/[0.08] rounded-lg p-6 text-center">
                {formData.logo_url ? (
                  <img src={formData.logo_url} alt="Logo" className="h-24 mx-auto mb-4" />
                ) : (
                  <Upload className="w-12 h-12 mx-auto mb-4 text-white/40" />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                  id="logo-upload"
                />
                <label htmlFor="logo-upload" className="text-indigo-500 cursor-pointer hover:text-indigo-400">
                  {formData.logo_url ? 'Change Logo' : 'Upload Logo'}
                </label>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm text-white/60 mb-2">Primary Color</label>
                <div className="flex items-center space-x-3">
                  <input
                    type="color"
                    value={formData.primary_color}
                    onChange={e => setFormData(prev => ({ ...prev, primary_color: e.target.value }))}
                    className="w-12 h-12 rounded cursor-pointer"
                  />
                  <span className="text-white/60">{formData.primary_color}</span>
                </div>
              </div>
              <div>
                <label className="block text-sm text-white/60 mb-2">Secondary Color</label>
                <div className="flex items-center space-x-3">
                  <input
                    type="color"
                    value={formData.secondary_color}
                    onChange={e => setFormData(prev => ({ ...prev, secondary_color: e.target.value }))}
                    className="w-12 h-12 rounded cursor-pointer"
                  />
                  <span className="text-white/60">{formData.secondary_color}</span>
                </div>
              </div>
              <div>
                <label className="block text-sm text-white/60 mb-2">Accent Color</label>
                <div className="flex items-center space-x-3">
                  <input
                    type="color"
                    value={formData.accent_color}
                    onChange={e => setFormData(prev => ({ ...prev, accent_color: e.target.value }))}
                    className="w-12 h-12 rounded cursor-pointer"
                  />
                  <span className="text-white/60">{formData.accent_color}</span>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-white/60 mb-2">Primary Font</label>
                <input
                  type="text"
                  value={formData.font_primary}
                  onChange={e => setFormData(prev => ({ ...prev, font_primary: e.target.value }))}
                  className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 focus:border-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm text-white/60 mb-2">Secondary Font</label>
                <input
                  type="text"
                  value={formData.font_secondary}
                  onChange={e => setFormData(prev => ({ ...prev, font_secondary: e.target.value }))}
                  className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 focus:border-indigo-500 outline-none"
                />
              </div>
            </div>

            <div className="flex space-x-4">
              <button
                onClick={() => setStep(1)}
                className="flex-1 bg-white/[0.03] border border-white/[0.08] py-4 rounded-lg font-semibold transition-colors"
              >
                Back
              </button>
              <button
                onClick={() => setStep(3)}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 py-4 rounded-lg font-semibold transition-colors"
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Brand Story & Socials */}
        {step === 3 && (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold">Brand Story & Socials</h2>

            <div>
              <label className="block text-sm text-white/60 mb-2">Vision Statement</label>
              <textarea
                value={formData.vision_statement}
                onChange={e => setFormData(prev => ({ ...prev, vision_statement: e.target.value }))}
                className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 focus:border-indigo-500 outline-none h-24 resize-none"
                placeholder="What future are you creating?"
              />
            </div>

            <div>
              <label className="block text-sm text-white/60 mb-2">Mission Statement</label>
              <textarea
                value={formData.mission_statement}
                onChange={e => setFormData(prev => ({ ...prev, mission_statement: e.target.value }))}
                className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 focus:border-indigo-500 outline-none h-24 resize-none"
                placeholder="How will you achieve your vision?"
              />
            </div>

            <div>
              <label className="block text-sm text-white/60 mb-2">Target Audience</label>
              <textarea
                value={formData.target_audience}
                onChange={e => setFormData(prev => ({ ...prev, target_audience: e.target.value }))}
                className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 focus:border-indigo-500 outline-none h-24 resize-none"
                placeholder="Who are you serving?"
              />
            </div>

            <div className="space-y-3">
              <label className="block text-sm text-white/60">Social Media Handles</label>
              
              <div className="flex items-center space-x-3">
                <Instagram className="w-5 h-5 text-pink-500" />
                <input
                  type="text"
                  value={formData.instagram_handle}
                  onChange={e => setFormData(prev => ({ ...prev, instagram_handle: e.target.value }))}
                  className="flex-1 bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-2 focus:border-indigo-500 outline-none"
                  placeholder="@username"
                />
              </div>

              <div className="flex items-center space-x-3">
                <Video className="w-5 h-5 text-cyan-500" />
                <input
                  type="text"
                  value={formData.tiktok_handle}
                  onChange={e => setFormData(prev => ({ ...prev, tiktok_handle: e.target.value }))}
                  className="flex-1 bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-2 focus:border-indigo-500 outline-none"
                  placeholder="@username"
                />
              </div>

              <div className="flex items-center space-x-3">
                <Linkedin className="w-5 h-5 text-blue-600" />
                <input
                  type="text"
                  value={formData.linkedin_handle}
                  onChange={e => setFormData(prev => ({ ...prev, linkedin_handle: e.target.value }))}
                  className="flex-1 bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-2 focus:border-indigo-500 outline-none"
                  placeholder="username"
                />
              </div>

              <div className="flex items-center space-x-3">
                <Twitter className="w-5 h-5 text-white" />
                <input
                  type="text"
                  value={formData.x_handle}
                  onChange={e => setFormData(prev => ({ ...prev, x_handle: e.target.value }))}
                  className="flex-1 bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-2 focus:border-indigo-500 outline-none"
                  placeholder="@username"
                />
              </div>

              <div className="flex items-center space-x-3">
                <Facebook className="w-5 h-5 text-blue-500" />
                <input
                  type="text"
                  value={formData.facebook_handle}
                  onChange={e => setFormData(prev => ({ ...prev, facebook_handle: e.target.value }))}
                  className="flex-1 bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-2 focus:border-indigo-500 outline-none"
                  placeholder="username"
                />
              </div>
            </div>

            <div className="flex space-x-4">
              <button
                onClick={() => setStep(2)}
                className="flex-1 bg-white/[0.03] border border-white/[0.08] py-4 rounded-lg font-semibold transition-colors"
              >
                Back
              </button>
              <button
                onClick={() => setStep(4)}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 py-4 rounded-lg font-semibold transition-colors"
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Brand Assets */}
        {step === 4 && (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold">Brand Assets</h2>
            <p className="text-white/60">Upload additional brand assets (optional)</p>

            <div className="border border-white/[0.08] rounded-lg p-8 text-center">
              <Upload className="w-12 h-12 mx-auto mb-4 text-white/40" />
              <p className="text-white/60 mb-4">Drag and drop files here or click to upload</p>
              <p className="text-sm text-white/40">Logos, brand guidelines, product images, etc.</p>
            </div>

            <div className="flex space-x-4">
              <button
                onClick={() => setStep(3)}
                className="flex-1 bg-white/[0.03] border border-white/[0.08] py-4 rounded-lg font-semibold transition-colors"
              >
                Back
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 py-4 rounded-lg font-semibold transition-colors"
              >
                {loading ? 'Creating Brand...' : 'Complete Setup'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
