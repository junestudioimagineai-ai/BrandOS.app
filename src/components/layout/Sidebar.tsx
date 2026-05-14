import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Brain, 
  PenTool, 
  Calendar, 
  FileText, 
  ShoppingBag, 
  BarChart3, 
  Wallet, 
  Settings, 
  Shield,
  LogOut,
  Menu,
  X
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { ThemeToggle } from '../ThemeToggle'
import { NotificationBell } from '../NotificationBell'

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/brand-brain', label: 'Brand Brain', icon: Brain },
  { path: '/content-engine', label: 'Content Engine', icon: PenTool },
  { path: '/content-calendar', label: 'Calendar', icon: Calendar },
  { path: '/business-stack', label: 'Business Stack', icon: FileText },
  { path: '/marketplace', label: 'Marketplace', icon: ShoppingBag },
  { path: '/analytics', label: 'Analytics', icon: BarChart3 },
  { path: '/wallet', label: 'Wallet', icon: Wallet },
  { path: '/settings', label: 'Settings', icon: Settings },
]

interface SidebarProps {
  isOpen?: boolean
  onClose?: () => void
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen = true, onClose }) => {
  const location = useLocation()
  const { user, isAdmin } = useAuth()

  const handleSignOut = async () => {
    const { supabase } = await import('@/lib/supabase')
    await supabase.auth.signOut()
    window.location.href = '/'
  }

  return (
    <>
      {/* Mobile overlay */}
      {onClose && !isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-50
          w-64 bg-[#080808] border-r border-white/[0.08]
          flex flex-col
          transform transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          lg:transform-none
        `}
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-white/[0.08]">
          <Link to="/dashboard" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-gold-600 flex items-center justify-center">
              <span className="text-white font-bold text-sm">B</span>
            </div>
            <span className="text-white font-semibold text-lg">BrandOS</span>
          </Link>
          {onClose && (
            <button
              onClick={onClose}
              className="lg:hidden text-white/60 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {navItems.map(item => {
            const isActive = location.pathname === item.path
            const Icon = item.icon
            
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={`
                  flex items-center gap-3 px-4 py-2.5 rounded-lg
                  transition-all duration-200
                  ${
                    isActive
                      ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-600/30'
                      : 'text-white/70 hover:text-white hover:bg-white/[0.05]'
                  }
                `}
              >
                <Icon className="w-5 h-5" />
                <span className="text-sm font-medium">{item.label}</span>
              </Link>
            )
          })}

          {/* Admin link */}
          {isAdmin && (
            <Link
              to="/admin"
              onClick={onClose}
              className={`
                flex items-center gap-3 px-4 py-2.5 rounded-lg
                transition-all duration-200
                ${
                  location.pathname === '/admin'
                    ? 'bg-gold-600/20 text-gold-400 border border-gold-600/30'
                    : 'text-white/70 hover:text-white hover:bg-white/[0.05]'
                }
              `}
            >
              <Shield className="w-5 h-5" />
              <span className="text-sm font-medium">Admin</span>
            </Link>
          )}
        </nav>

        {/* Bottom section */}
        <div className="p-4 border-t border-white/[0.08] space-y-3">
          {/* Theme toggle */}
          <ThemeToggle />

          {/* Notifications */}
          {user && <NotificationBell userId={user.id} />}

          {/* User info */}
          {user && (
            <div className="flex items-center gap-3 px-4 py-3 bg-white/[0.03] rounded-lg">
              {user.avatar_url ? (
                <img
                  src={user.avatar_url}
                  alt={user.full_name || user.email}
                  className="w-8 h-8 rounded-full object-cover"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-indigo-600/20 flex items-center justify-center">
                  <span className="text-indigo-400 text-sm font-medium">
                    {user.email?.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">
                  {user.full_name || 'User'}
                </p>
                <p className="text-xs text-white/50 truncate">{user.email}</p>
              </div>
            </div>
          )}

          {/* Sign out */}
          <button
            onClick={handleSignOut}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm text-white/70 hover:text-white hover:bg-white/[0.05] rounded-lg transition-all"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  )
}
