import React from 'react'
import { Sun, Moon, Monitor } from 'lucide-react'
import { useTheme } from '@/hooks/useTheme'

export const ThemeToggle: React.FC = () => {
  const { theme, changeTheme } = useTheme()

  const themes: Array<{ value: 'dark' | 'light' | 'system'; icon: React.ComponentType; label: string }> = [
    { value: 'dark', icon: Moon, label: 'Dark' },
    { value: 'light', icon: Sun, label: 'Light' },
    { value: 'system', icon: Monitor, label: 'System' },
  ]

  return (
    <div className="flex items-center gap-1 p-1 bg-white/[0.03] rounded-lg border border-white/[0.08]">
      {themes.map(({ value, icon: Icon, label }) => {
        const isActive = theme === value
        
        return (
          <button
            key={value}
            onClick={() => changeTheme(value)}
            className={`
              flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md text-xs font-medium transition-all
              ${isActive 
                ? 'bg-indigo-600 text-white' 
                : 'text-white/60 hover:text-white hover:bg-white/[0.05]'
              }
            `}
            title={label}
          >
            <Icon className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">{label}</span>
          </button>
        )
      })}
    </div>
  )
}
