import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { ArrowRight, Check, Zap, Shield, Globe, TrendingUp, Users, BarChart3 } from 'lucide-react'

export default function Landing() {
  const navigate = useNavigate()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleLogin = async () => {
    try {
      await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin + '/dashboard'
        }
      })
    } catch (error) {
      console.error('Login error:', error)
    }
  }

  return (
    <div className="min-h-screen bg-[#080808] text-white overflow-x-hidden">
      {/* Navbar */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-[#080808]/80 backdrop-blur-lg border-b border-white/[0.08]' : ''}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-amber-500 rounded-lg"></div>
              <span className="text-xl font-bold">BrandOS</span>
            </div>
            
            <div className="hidden md:flex items-center space-x-8">
              <a href="#features" className="text-white/60 hover:text-white transition-colors">Features</a>
              <a href="#how-it-works" className="text-white/60 hover:text-white transition-colors">How It Works</a>
              <a href="#pricing" className="text-white/60 hover:text-white transition-colors">Pricing</a>
            </div>
            
            <button
              onClick={handleLogin}
              className="bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-lg font-medium transition-colors"
            >
              Get Started Free
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-16">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute inset-0 bg-[linear-gradient(rgba(99,102,241,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(99,102,241,0.03)_1px,transparent_1px)] bg-[size:40px_40px]"></div>
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-amber-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Badge */}
          <div className="inline-flex items-center space-x-2 bg-white/[0.03] border border-white/[0.08] rounded-full px-4 py-2 mb-8">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-white/60">Now serving 1M+ brands worldwide</span>
          </div>

          {/* Headline */}
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
            Build Your Brand<br />
            With Intelligence<br />
            <span className="bg-gradient-to-r from-indigo-500 to-amber-500 bg-clip-text text-transparent">Powered by AI</span>
          </h1>

          {/* Subheadline */}
          <p className="text-xl text-white/60 max-w-3xl mx-auto mb-10">
            The complete operating system for modern brands. Generate content, manage social media, 
            track analytics, and scale your presence—all in one place.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
            <button
              onClick={handleLogin}
              className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 px-8 py-4 rounded-xl font-semibold text-lg transition-all transform hover:scale-105 flex items-center justify-center space-x-2"
            >
              <span>Start Building Free</span>
              <ArrowRight className="w-5 h-5" />
            </button>
            <a
              href="#features"
              className="w-full sm:w-auto bg-white/[0.03] border border-white/[0.08] hover:bg-white/[0.05] px-8 py-4 rounded-xl font-semibold text-lg transition-all"
            >
              See How It Works
            </a>
          </div>

          {/* Trust Text */}
          <p className="text-white/40 text-sm">
            No credit card required • Free forever plan • Setup in 2 minutes
          </p>
        </div>
      </section>

      {/* Problem Section */}
      <section className="py-24 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">The Brand Building Problem</h2>
            <p className="text-xl text-white/60 max-w-2xl mx-auto">
              Most brands struggle because they're using disconnected tools and guesswork.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-12">
            {[
              { icon: Zap, title: 'Inconsistent Content', desc: 'Posting randomly without strategy or brand voice' },
              { icon: Shield, title: 'No Brand Guidelines', desc: 'Every post looks different, confusing your audience' },
              { icon: Globe, title: 'Platform Overwhelm', desc: 'Too many platforms, not enough time or resources' }
            ].map((item, i) => (
              <div key={i} className="bg-red-500/[0.05] border border-red-500/[0.2] rounded-2xl p-8">
                <item.icon className="w-12 h-12 text-red-500 mb-4" />
                <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                <p className="text-white/60">{item.desc}</p>
              </div>
            ))}
          </div>

          {/* Resolution Box */}
          <div className="bg-gradient-to-r from-indigo-600/[0.2] to-amber-500/[0.2] border border-indigo-500/[0.3] rounded-2xl p-8 md:p-12 text-center">
            <h3 className="text-2xl md:text-3xl font-bold mb-4">
              BrandOS solves all of this with one unified platform
            </h3>
            <p className="text-white/60 max-w-2xl mx-auto">
              AI-powered content generation, automated scheduling, brand guidelines enforcement, 
              and real-time analytics—everything you need to build a powerful brand.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">How BrandOS Works</h2>
            <p className="text-xl text-white/60">Four simple steps to brand dominance</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {[
              { step: '01', title: 'Define Your Brand', desc: 'Complete our guided onboarding to establish your brand identity, voice, and visual style.' },
              { step: '02', title: 'Generate Content', desc: 'Our AI creates on-brand content for every platform in seconds, not hours.' },
              { step: '03', title: 'Schedule & Publish', desc: 'Plan your content calendar and auto-publish across all your social channels.' },
              { step: '04', title: 'Analyze & Optimize', desc: 'Track performance, get AI insights, and continuously improve your strategy.' }
            ].map((item, i) => (
              <div key={i} className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-amber-500 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity blur"></div>
                <div className="relative bg-[#080808] border border-white/[0.08] rounded-2xl p-8">
                  <span className="text-6xl font-bold text-white/[0.05] absolute top-4 right-4">{item.step}</span>
                  <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center mb-6">
                    <span className="text-xl font-bold">{item.step}</span>
                  </div>
                  <h3 className="text-2xl font-semibold mb-3">{item.title}</h3>
                  <p className="text-white/60">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Everything You Need</h2>
            <p className="text-xl text-white/60">A complete toolkit for modern brand building</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Zap, title: 'AI Content Engine', desc: 'Generate posts, captions, and visuals in seconds with dual-AI verification.' },
              { icon: BarChart3, title: 'Smart Analytics', desc: 'Real-time insights into performance, engagement, and growth metrics.' },
              { icon: Globe, title: 'Multi-Platform', desc: 'Manage Instagram, TikTok, LinkedIn, X, Facebook, and more from one dashboard.' },
              { icon: Shield, title: 'Brand Guidelines', desc: 'Enforce consistent colors, fonts, and voice across all content.' },
              { icon: Users, title: 'Marketplace', desc: 'Order followers, likes, and engagement services at wholesale prices.' },
              { icon: TrendingUp, title: 'Growth Tools', desc: 'Automated scheduling, optimal posting times, and engagement strategies.' }
            ].map((item, i) => (
              <div key={i} className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-8 hover:border-indigo-500/[0.3] transition-colors">
                <item.icon className="w-12 h-12 text-indigo-500 mb-4" />
                <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                <p className="text-white/60">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Data Ownership */}
      <section className="py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <blockquote className="text-center">
            <div className="text-6xl mb-8">🏠</div>
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Your Brand, Your Data, Your Control
            </h2>
            <p className="text-xl text-white/60 mb-8">
              Think of BrandOS as the house you own—not a rented apartment. 
              Every piece of content, every insight, every follower is yours. 
              Export anytime, leave anytime, own everything.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              {['Full Data Export', 'No Vendor Lock-in', 'GDPR Compliant', 'Your IP'].map((item, i) => (
                <span key={i} className="bg-white/[0.05] border border-white/[0.08] px-4 py-2 rounded-full text-sm">
                  ✓ {item}
                </span>
              ))}
            </div>
          </blockquote>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Simple, Transparent Pricing</h2>
            <p className="text-xl text-white/60">Start free, upgrade when you're ready</p>
          </div>

          <div className="max-w-md mx-auto">
            <div className="bg-gradient-to-b from-indigo-600/[0.2] to-amber-500/[0.2] border border-indigo-500/[0.3] rounded-3xl p-8 md:p-12 text-center">
              <div className="text-6xl font-bold mb-2">₦0</div>
              <p className="text-white/60 mb-8">Free Forever</p>
              
              <div className="space-y-4 mb-8">
                {[
                  'Unlimited brand profiles',
                  'AI content generation (50/month)',
                  'Content calendar',
                  'Basic analytics',
                  '1 connected social account',
                  'Community support',
                  'Data export',
                  'Mobile responsive'
                ].map((feature, i) => (
                  <div key={i} className="flex items-center space-x-3">
                    <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <span className="text-left">{feature}</span>
                  </div>
                ))}
              </div>

              <button
                onClick={handleLogin}
                className="w-full bg-indigo-600 hover:bg-indigo-700 px-8 py-4 rounded-xl font-semibold text-lg transition-all"
              >
                Get Started Free
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Ready to Build Your Brand?
          </h2>
          <p className="text-xl text-white/60 mb-10">
            Join thousands of brands already growing with BrandOS
          </p>
          <button
            onClick={handleLogin}
            className="bg-indigo-600 hover:bg-indigo-700 px-12 py-5 rounded-xl font-semibold text-xl transition-all transform hover:scale-105"
          >
            Start Building Free Today
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.08] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-amber-500 rounded-lg"></div>
              <span className="text-xl font-bold">BrandOS</span>
            </div>
            
            <div className="flex items-center space-x-8 text-sm text-white/60">
              <a href="#" className="hover:text-white transition-colors">Privacy</a>
              <a href="#" className="hover:text-white transition-colors">Terms</a>
              <a href="#" className="hover:text-white transition-colors">Contact</a>
            </div>
          </div>
          
          <div className="mt-8 text-center text-white/40 text-sm">
            © 2026 BrandOS. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  )
}
