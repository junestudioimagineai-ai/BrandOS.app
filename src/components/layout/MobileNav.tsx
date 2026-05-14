import React, { useState } from 'react'
import { Menu } from 'lucide-react'
import { Sidebar } from './Sidebar'

export const MobileNav: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      {/* Mobile header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-[#080808]/80 backdrop-blur-md border-b border-white/[0.08] z-30 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-gold-600 flex items-center justify-center">
            <span className="text-white font-bold text-sm">B</span>
          </div>
          <span className="text-white font-semibold text-lg">BrandOS</span>
        </div>
        
        <button
          onClick={() => setIsOpen(true)}
          className="p-2 text-white/70 hover:text-white"
          aria-label="Open menu"
        >
          <Menu className="w-6 h-6" />
        </button>
      </header>

      {/* Mobile sidebar drawer */}
      <Sidebar isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  )
}
