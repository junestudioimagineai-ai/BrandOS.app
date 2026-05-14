import { useState, useEffect } from 'react'
import type { Theme } from '@/types'

const THEME_STORAGE_KEY = 'brandos-theme'

export function useTheme() {
  const [theme, setTheme] = useState<Theme>('dark')
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    // Load theme from localStorage
    const storedTheme = localStorage.getItem(THEME_STORAGE_KEY) as Theme | null
    
    if (storedTheme) {
      setTheme(storedTheme)
      applyTheme(storedTheme)
    } else {
      // Default to dark mode
      applyTheme('dark')
    }
    
    setIsLoaded(true)
  }, [])

  const applyTheme = (newTheme: Theme) => {
    const html = document.documentElement
    
    if (newTheme === 'system') {
      const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      html.classList.toggle('dark', systemPrefersDark)
    } else {
      html.classList.toggle('dark', newTheme === 'dark')
    }
  }

  const changeTheme = (newTheme: Theme) => {
    setTheme(newTheme)
    localStorage.setItem(THEME_STORAGE_KEY, newTheme)
    applyTheme(newTheme)
  }

  const toggleTheme = () => {
    const newTheme: Theme = theme === 'dark' ? 'light' : 'dark'
    changeTheme(newTheme)
  }

  return {
    theme,
    isLoaded,
    changeTheme,
    toggleTheme,
  }
}
