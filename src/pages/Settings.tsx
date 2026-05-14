import React, { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { User, Bell, Shield, Palette, CreditCard, LogOut } from 'lucide-react'

export default function Settings() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('profile')

  return (
    <div className="p-6 space-y-8">
      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'profile', label: 'Profile', icon: User },
          { id: 'notifications', label: 'Notifications', icon: Bell },
          { id: 'security', label: 'Security', icon: Shield },
          { id: 'branding', label: 'Branding', icon: Palette },
          { id: 'billing', label: 'Billing', icon: CreditCard }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
              activeTab === tab.id
                ? 'bg-indigo-600 text-white'
                : 'bg-white/[0.03] border border-white/[0.08]'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="max-w-2xl space-y-6">
          <h2 className="text-xl font-semibold">Profile Settings</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-white/60 mb-2">Full Name</label>
              <input
                type="text"
                defaultValue={user?.full_name}
                className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 focus:border-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-white/60 mb-2">Email</label>
              <input
                type="email"
                defaultValue={user?.email}
                disabled
                className="w-full bg-white/[0.05] border border-white/[0.08] rounded-lg px-4 py-3 opacity-60 cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-sm text-white/60 mb-2">Phone Number</label>
              <input
                type="tel"
                placeholder="+234..."
                className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 focus:border-indigo-500 outline-none"
              />
            </div>
          </div>

          <button className="bg-indigo-600 hover:bg-indigo-700 px-6 py-3 rounded-lg">
            Save Changes
          </button>
        </div>
      )}

      {/* Notifications Tab */}
      {activeTab === 'notifications' && (
        <div className="max-w-2xl space-y-6">
          <h2 className="text-xl font-semibold">Notification Preferences</h2>
          
          <div className="space-y-4">
            {[
              { label: 'Email Notifications', desc: 'Receive updates via email' },
              { label: 'Push Notifications', desc: 'Browser push notifications' },
              { label: 'Content Reminders', desc: 'Get reminded to post content' },
              { label: 'Order Updates', desc: 'Marketplace order status changes' },
              { label: 'Weekly Reports', desc: 'Weekly analytics summary' }
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-white/[0.03] border border-white/[0.08] rounded-lg">
                <div>
                  <p className="font-medium">{item.label}</p>
                  <p className="text-sm text-white/60">{item.desc}</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" defaultChecked={i < 3} className="sr-only peer" />
                  <div className="w-11 h-6 bg-white/[0.1] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                </label>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Security Tab */}
      {activeTab === 'security' && (
        <div className="max-w-2xl space-y-6">
          <h2 className="text-xl font-semibold">Security Settings</h2>
          
          <div className="space-y-4">
            <div className="p-4 bg-white/[0.03] border border-white/[0.08] rounded-lg">
              <h3 className="font-medium mb-2">Change Password</h3>
              <div className="space-y-3">
                <input
                  type="password"
                  placeholder="Current password"
                  className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 focus:border-indigo-500 outline-none"
                />
                <input
                  type="password"
                  placeholder="New password"
                  className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 focus:border-indigo-500 outline-none"
                />
                <input
                  type="password"
                  placeholder="Confirm new password"
                  className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 focus:border-indigo-500 outline-none"
                />
              </div>
              <button className="mt-4 bg-indigo-600 hover:bg-indigo-700 px-6 py-2 rounded-lg">
                Update Password
              </button>
            </div>

            <div className="p-4 bg-white/[0.03] border border-white/[0.08] rounded-lg">
              <h3 className="font-medium mb-2">Two-Factor Authentication</h3>
              <p className="text-sm text-white/60 mb-4">Add an extra layer of security to your account</p>
              <button className="bg-white/[0.05] border border-white/[0.08] px-6 py-2 rounded-lg">
                Enable 2FA
              </button>
            </div>

            <div className="p-4 bg-red-500/[0.1] border border-red-500/[0.3] rounded-lg">
              <h3 className="font-medium text-red-500 mb-2">Danger Zone</h3>
              <p className="text-sm text-white/60 mb-4">Once you delete your account, there is no going back.</p>
              <button className="bg-red-600 hover:bg-red-700 px-6 py-2 rounded-lg">
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Branding Tab */}
      {activeTab === 'branding' && (
        <div className="max-w-2xl space-y-6">
          <h2 className="text-xl font-semibold">Brand Customization</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-white/60 mb-2">Primary Color</label>
              <input type="color" className="w-20 h-10 rounded cursor-pointer" />
            </div>
            <div>
              <label className="block text-sm text-white/60 mb-2">Secondary Color</label>
              <input type="color" className="w-20 h-10 rounded cursor-pointer" />
            </div>
            <div>
              <label className="block text-sm text-white/60 mb-2">Accent Color</label>
              <input type="color" className="w-20 h-10 rounded cursor-pointer" />
            </div>
          </div>

          <button className="bg-indigo-600 hover:bg-indigo-700 px-6 py-3 rounded-lg">
            Save Brand Colors
          </button>
        </div>
      )}

      {/* Billing Tab */}
      {activeTab === 'billing' && (
        <div className="max-w-2xl space-y-6">
          <h2 className="text-xl font-semibold">Billing & Subscription</h2>
          
          <div className="p-6 bg-gradient-to-br from-indigo-600 to-amber-500 rounded-xl text-white">
            <h3 className="text-2xl font-bold mb-2">Free Plan</h3>
            <p className="opacity-80 mb-4">You're currently on the free plan</p>
            <button className="bg-white text-indigo-600 px-6 py-2 rounded-lg font-semibold">
              Upgrade to Pro
            </button>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold">Payment Methods</h3>
            <div className="p-4 bg-white/[0.03] border border-white/[0.08] rounded-lg flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <CreditCard className="w-6 h-6 text-indigo-500" />
                <div>
                  <p className="font-medium">No payment methods</p>
                  <p className="text-sm text-white/60">Add a card for easy payments</p>
                </div>
              </div>
              <button className="text-indigo-500 hover:text-indigo-400">
                Add Card
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
