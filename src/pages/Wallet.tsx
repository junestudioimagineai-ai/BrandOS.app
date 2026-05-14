import React, { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { CreditCard, Plus, ArrowRightLeft, Download, Wallet } from 'lucide-react'

export default function Wallet() {
  const { user } = useAuth()
  const [showTopUpModal, setShowTopUpModal] = useState(false)
  const [showWithdrawModal, setShowWithdrawModal] = useState(false)
  const [amount, setAmount] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'bank' | 'crypto'>('card')

  return (
    <div className="p-6 space-y-8">
      {/* Balance Card */}
      <div className="bg-gradient-to-br from-indigo-600 to-amber-500 rounded-2xl p-8 text-white">
        <div className="flex items-center justify-between mb-8">
          <Wallet className="w-10 h-10" />
          <span className="text-sm opacity-80">BrandOS Wallet</span>
        </div>
        
        <div className="mb-8">
          <p className="text-sm opacity-80 mb-2">Total Balance</p>
          <h1 className="text-4xl font-bold">₦{(user?.wallet_balance || 0).toLocaleString()}</h1>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => setShowTopUpModal(true)}
            className="flex items-center justify-center space-x-2 bg-white/20 hover:bg-white/30 py-3 rounded-lg transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span>Top Up</span>
          </button>
          <button
            onClick={() => setShowWithdrawModal(true)}
            className="flex items-center justify-center space-x-2 bg-white/20 hover:bg-white/30 py-3 rounded-lg transition-colors"
          >
            <ArrowRightLeft className="w-5 h-5" />
            <span>Withdraw</span>
          </button>
        </div>
      </div>

      {/* Transaction History */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Transaction History</h2>
        <div className="bg-white/[0.03] border border-white/[0.08] rounded-xl divide-y divide-white/[0.08]">
          {[1, 2, 3].map(i => (
            <div key={i} className="p-4 flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  i === 1 ? 'bg-green-500/20 text-green-500' : 
                  i === 2 ? 'bg-red-500/20 text-red-500' : 
                  'bg-indigo-500/20 text-indigo-500'
                }`}>
                  {i === 1 ? <Plus className="w-5 h-5" /> : 
                   i === 2 ? <CreditCard className="w-5 h-5" /> : 
                   <Download className="w-5 h-5" />}
                </div>
                <div>
                  <p className="font-medium">{i === 1 ? 'Wallet Top-up' : i === 2 ? 'Marketplace Order' : 'Withdrawal'}</p>
                  <p className="text-sm text-white/60">{new Date().toLocaleDateString()}</p>
                </div>
              </div>
              <span className={`font-semibold ${i === 1 ? 'text-green-500' : 'text-red-500'}`}>
                {i === 1 ? '+' : '-'}₦{[50000, 15000, 20000][i - 1].toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Payment Methods */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Payment Methods</h2>
        <div className="grid md:grid-cols-3 gap-4">
          <button className="bg-white/[0.03] border border-white/[0.08] rounded-xl p-6 text-center hover:border-indigo-500/30 transition-colors">
            <CreditCard className="w-8 h-8 mx-auto mb-3 text-indigo-500" />
            <p className="font-medium">Debit/Credit Card</p>
            <p className="text-sm text-white/60">Visa, Mastercard</p>
          </button>
          <button className="bg-white/[0.03] border border-white/[0.08] rounded-xl p-6 text-center hover:border-indigo-500/30 transition-colors">
            <div className="w-8 h-8 mx-auto mb-3 text-green-500 text-xl font-bold">B</div>
            <p className="font-medium">Bank Transfer</p>
            <p className="text-sm text-white/60">Direct bank transfer</p>
          </button>
          <button className="bg-white/[0.03] border border-white/[0.08] rounded-xl p-6 text-center hover:border-indigo-500/30 transition-colors">
            <div className="w-8 h-8 mx-auto mb-3 text-orange-500 text-xl font-bold">₿</div>
            <p className="font-medium">Cryptocurrency</p>
            <p className="text-sm text-white/60">BTC, USDT, ETH</p>
          </button>
        </div>
      </div>

      {/* Top Up Modal */}
      {showTopUpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowTopUpModal(false)} />
          <div className="relative bg-[#080808] border border-white/[0.08] rounded-2xl p-8 max-w-md w-full mx-4">
            <h3 className="text-2xl font-bold mb-6">Top Up Wallet</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm text-white/60 mb-2">Amount (₦)</label>
                <input
                  type="number"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 focus:border-indigo-500 outline-none"
                  placeholder="Enter amount"
                />
              </div>

              <div>
                <label className="block text-sm text-white/60 mb-2">Payment Method</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setPaymentMethod('card')}
                    className={`py-3 rounded-lg border transition-colors ${
                      paymentMethod === 'card'
                        ? 'border-indigo-500 bg-indigo-600/20'
                        : 'border-white/[0.08]'
                    }`}
                  >
                    Card
                  </button>
                  <button
                    onClick={() => setPaymentMethod('bank')}
                    className={`py-3 rounded-lg border transition-colors ${
                      paymentMethod === 'bank'
                        ? 'border-indigo-500 bg-indigo-600/20'
                        : 'border-white/[0.08]'
                    }`}
                  >
                    Bank
                  </button>
                  <button
                    onClick={() => setPaymentMethod('crypto')}
                    className={`py-3 rounded-lg border transition-colors ${
                      paymentMethod === 'crypto'
                        ? 'border-indigo-500 bg-indigo-600/20'
                        : 'border-white/[0.08]'
                    }`}
                  >
                    Crypto
                  </button>
                </div>
              </div>
            </div>

            <div className="flex space-x-4 mt-8">
              <button
                onClick={() => setShowTopUpModal(false)}
                className="flex-1 bg-white/[0.03] border border-white/[0.08] py-3 rounded-lg"
              >
                Cancel
              </button>
              <button className="flex-1 bg-indigo-600 hover:bg-indigo-700 py-3 rounded-lg">
                Continue
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Withdraw Modal */}
      {showWithdrawModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowWithdrawModal(false)} />
          <div className="relative bg-[#080808] border border-white/[0.08] rounded-2xl p-8 max-w-md w-full mx-4">
            <h3 className="text-2xl font-bold mb-6">Withdraw Funds</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm text-white/60 mb-2">Amount (₦)</label>
                <input
                  type="number"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 focus:border-indigo-500 outline-none"
                  placeholder="Enter amount"
                />
                <p className="text-xs text-white/40 mt-1">
                  Available: ₦{(user?.wallet_balance || 0).toLocaleString()}
                </p>
              </div>

              <div>
                <label className="block text-sm text-white/60 mb-2">Bank Account</label>
                <select className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 focus:border-indigo-500 outline-none">
                  <option>Add bank account...</option>
                </select>
              </div>
            </div>

            <div className="flex space-x-4 mt-8">
              <button
                onClick={() => setShowWithdrawModal(false)}
                className="flex-1 bg-white/[0.03] border border-white/[0.08] py-3 rounded-lg"
              >
                Cancel
              </button>
              <button className="flex-1 bg-indigo-600 hover:bg-indigo-700 py-3 rounded-lg">
                Withdraw
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
