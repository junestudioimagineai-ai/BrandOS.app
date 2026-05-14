import React from 'react'
import { MessageCircle } from 'lucide-react'

export const WhatsAppButton: React.FC = () => {
  const handleClick = () => {
    window.open('https://wa.me/2348081515375', '_blank')
  }

  return (
    <button
      onClick={handleClick}
      className="fixed bottom-4 right-4 lg:bottom-6 lg:right-6 z-40 
        w-14 h-14 bg-green-600 hover:bg-green-700 
        rounded-full flex items-center justify-center
        shadow-lg shadow-green-600/30
        transition-all duration-200 card-hover
        group"
      aria-label="Contact on WhatsApp"
    >
      <MessageCircle className="w-7 h-7 text-white" />
      
      {/* Tooltip */}
      <span className="absolute right-full mr-3 px-3 py-1.5 
        bg-[#080808] border border-white/[0.08] 
        text-white text-sm font-medium rounded-lg
        opacity-0 group-hover:opacity-100 
        transition-opacity duration-200
        whitespace-nowrap hidden lg:block">
        Chat on WhatsApp
      </span>
    </button>
  )
}
