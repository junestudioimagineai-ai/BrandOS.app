import React from 'react'
import { useAuth } from '../hooks/useAuth'
import { Users, TrendingUp, Shield, Settings as SettingsIcon } from 'lucide-react'

export default function Admin() {
  const { user } = useAuth()

  if (user?.role !== 'admin') {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
          <p className="text-white/60">You don't have permission to view this page.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-8">
      <h1 className="text-3xl font-bold">Admin Dashboard</h1>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white/[0.03] border border-white/[0.08] rounded-xl p-6">
          <Users className="w-6 h-6 text-indigo-500 mb-4" />
          <p className="text-sm text-white/60">Total Users</p>
          <p className="text-3xl font-bold">1,234</p>
        </div>
        <div className="bg-white/[0.03] border border-white/[0.08] rounded-xl p-6">
          <TrendingUp className="w-6 h-6 text-green-500 mb-4" />
          <p className="text-sm text-white/60">Active Brands</p>
          <p className="text-3xl font-bold">892</p>
        </div>
        <div className="bg-white/[0.03] border border-white/[0.08] rounded-xl p-6">
          <Shield className="w-6 h-6 text-amber-500 mb-4" />
          <p className="text-sm text-white/60">Pending Orders</p>
          <p className="text-3xl font-bold">47</p>
        </div>
        <div className="bg-white/[0.03] border border-white/[0.08] rounded-xl p-6">
          <SettingsIcon className="w-6 h-6 text-blue-500 mb-4" />
          <p className="text-sm text-white/60">System Status</p>
          <p className="text-lg font-semibold text-green-500">Operational</p>
        </div>
      </div>

      {/* Recent Users Table */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Recent Users</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="text-white/60 border-b border-white/[0.08]">
              <tr>
                <th className="pb-3">User</th>
                <th className="pb-3">Email</th>
                <th className="pb-3">Role</th>
                <th className="pb-3">Joined</th>
                <th className="pb-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.08]">
              {[1, 2, 3].map(i => (
                <tr key={i}>
                  <td className="py-4">User {i}</td>
                  <td className="py-4 text-white/60">user{i}@example.com</td>
                  <td className="py-4">
                    <span className="px-2 py-1 bg-indigo-600/20 text-indigo-400 rounded text-xs">
                      {i === 1 ? 'Admin' : 'User'}
                    </span>
                  </td>
                  <td className="py-4 text-white/60">{new Date().toLocaleDateString()}</td>
                  <td className="py-4">
                    <button className="text-indigo-500 hover:text-indigo-400 text-sm">Edit</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* System Actions */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">System Actions</h2>
        <div className="grid md:grid-cols-3 gap-4">
          <button className="bg-white/[0.03] border border-white/[0.08] p-6 rounded-xl text-left hover:border-indigo-500/30 transition-colors">
            <h3 className="font-semibold mb-2">Clear Cache</h3>
            <p className="text-sm text-white/60">Clear application cache</p>
          </button>
          <button className="bg-white/[0.03] border border-white/[0.08] p-6 rounded-xl text-left hover:border-indigo-500/30 transition-colors">
            <h3 className="font-semibold mb-2">Sync All Brands</h3>
            <p className="text-sm text-white/60">Force sync all brand profiles</p>
          </button>
          <button className="bg-white/[0.03] border border-white/[0.08] p-6 rounded-xl text-left hover:border-indigo-500/30 transition-colors">
            <h3 className="font-semibold mb-2">Export Data</h3>
            <p className="text-sm text-white/60">Download full database export</p>
          </button>
        </div>
      </div>
    </div>
  )
}
