import React from 'react'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'indigo' | 'gold' | 'green' | 'red' | 'gray' | 'blue'
  size?: 'sm' | 'md'
}

export const Badge: React.FC<BadgeProps> = ({ 
  children, 
  variant = 'gray', 
  size = 'sm' 
}) => {
  const variants = {
    indigo: 'bg-indigo-600/20 text-indigo-400 border-indigo-600/30',
    gold: 'bg-gold-600/20 text-gold-400 border-gold-600/30',
    green: 'bg-green-600/20 text-green-400 border-green-600/30',
    red: 'bg-red-600/20 text-red-400 border-red-600/30',
    gray: 'bg-white/10 text-white/70 border-white/20',
    blue: 'bg-blue-600/20 text-blue-400 border-blue-600/30',
  }

  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
  }

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full border ${variants[variant]} ${sizes[size]}`}
    >
      {children}
    </span>
  )
}
