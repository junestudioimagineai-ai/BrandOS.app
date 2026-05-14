import React, { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { FileText, Plus, Download, Eye, Trash2 } from 'lucide-react'
import jsPDF from 'jspdf'

const SECTIONS = ['Proposals', 'Invoices', 'Campaign Briefs', 'Content Reports']

export default function BusinessStack() {
  const { brandProfile } = useAuth()
  const [activeSection, setActiveSection] = useState('Proposals')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [documents, setDocuments] = useState<any[]>([])

  const generatePDF = (doc: any) => {
    const pdf = new jsPDF()
    
    // Header with brand colors
    if (brandProfile?.primary_color) {
      pdf.setFillColor(brandProfile.primary_color)
      pdf.rect(0, 0, 210, 20, 'F')
    }
    
    pdf.setTextColor(255, 255, 255)
    pdf.setFontSize(20)
    pdf.text(brandProfile?.brand_name || 'BrandOS', 20, 13)
    
    pdf.setTextColor(0, 0, 0)
    pdf.setFontSize(12)
    pdf.text(`Document: ${doc.title}`, 20, 40)
    pdf.text(`Recipient: ${doc.recipient_name}`, 20, 50)
    pdf.text(`Date: ${new Date(doc.created_at).toLocaleDateString()}`, 20, 60)
    
    // Content
    pdf.text('Content:', 20, 80)
    pdf.setFontSize(10)
    const content = JSON.stringify(doc.content_json, null, 2)
    const splitContent = pdf.splitTextToSize(content, 170)
    pdf.text(splitContent, 20, 90)
    
    pdf.save(`${doc.document_type}-${doc.title}.pdf`)
  }

  return (
    <div className="p-6 space-y-8">
      {/* Section Tabs */}
      <div className="flex flex-wrap gap-2">
        {SECTIONS.map(section => (
          <button
            key={section}
            onClick={() => setActiveSection(section)}
            className={`px-6 py-3 rounded-lg font-medium transition-colors ${
              activeSection === section
                ? 'bg-indigo-600 text-white'
                : 'bg-white/[0.03] border border-white/[0.08]'
            }`}
          >
            {section}
          </button>
        ))}
      </div>

      {/* Create Button */}
      <div className="flex justify-end">
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 px-6 py-3 rounded-lg transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>New {activeSection.slice(0, -1)}</span>
        </button>
      </div>

      {/* Documents List */}
      {documents.length === 0 ? (
        <div className="text-center py-12">
          <FileText className="w-16 h-16 mx-auto text-white/20 mb-4" />
          <h3 className="text-xl font-semibold mb-2">No documents yet</h3>
          <p className="text-white/60">Create your first {activeSection.toLowerCase()}</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {documents.map(doc => (
            <div key={doc.id} className="bg-white/[0.03] border border-white/[0.08] rounded-lg p-6">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-lg">{doc.title}</h3>
                  <p className="text-white/60 text-sm">To: {doc.recipient_name}</p>
                  <p className="text-white/40 text-xs mt-1">
                    {new Date(doc.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-lg font-bold">
                    {doc.currency === 'NGN' ? '₦' : doc.currency === 'USD' ? '$' : doc.currency === 'GBP' ? '£' : 'A$'}
                    {doc.total_amount?.toLocaleString()}
                  </span>
                </div>
              </div>
              <div className="flex items-center space-x-4 mt-4">
                <button className="flex items-center space-x-1 text-indigo-500 hover:text-indigo-400 text-sm">
                  <Eye className="w-4 h-4" />
                  <span>Preview</span>
                </button>
                <button 
                  onClick={() => generatePDF(doc)}
                  className="flex items-center space-x-1 text-indigo-500 hover:text-indigo-400 text-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>Export PDF</span>
                </button>
                <button className="text-red-500 hover:text-red-400">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <CreateModal
          type={activeSection}
          onClose={() => setShowCreateModal(false)}
          brandProfile={brandProfile}
        />
      )}
    </div>
  )
}

function CreateModal({ type, onClose, brandProfile }: any) {
  const [formData, setFormData] = useState({
    recipient_name: '',
    recipient_email: '',
    title: '',
    description: '',
    services: [{ description: '', quantity: 1, unit_price: 0 }],
    payment_terms: '50% upfront, 50% on delivery',
    timeline: '',
    notes: '',
    currency: 'NGN'
  })

  const total = formData.services.reduce((sum, s) => sum + (s.quantity * s.unit_price), 0)

  const addServiceRow = () => {
    setFormData(prev => ({
      ...prev,
      services: [...prev.services, { description: '', quantity: 1, unit_price: 0 }]
    }))
  }

  const updateService = (index: number, field: string, value: any) => {
    const newServices = [...formData.services]
    newServices[index] = { ...newServices[index], [field]: value }
    setFormData(prev => ({ ...prev, services: newServices }))
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-[#080808] border border-white/[0.08] rounded-2xl p-8 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <h3 className="text-2xl font-bold mb-6">New {type.slice(0, -1)}</h3>

        <div className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-white/60 mb-2">Recipient Name</label>
              <input
                type="text"
                value={formData.recipient_name}
                onChange={e => setFormData(prev => ({ ...prev, recipient_name: e.target.value }))}
                className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 focus:border-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-white/60 mb-2">Recipient Email</label>
              <input
                type="email"
                value={formData.recipient_email}
                onChange={e => setFormData(prev => ({ ...prev, recipient_email: e.target.value }))}
                className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 focus:border-indigo-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-white/60 mb-2">Title</label>
            <input
              type="text"
              value={formData.title}
              onChange={e => setFormData(prev => ({ ...prev, title: e.target.value }))}
              className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 focus:border-indigo-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm text-white/60 mb-2">Description</label>
            <textarea
              value={formData.description}
              onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 focus:border-indigo-500 outline-none h-24 resize-none"
            />
          </div>

          {/* Services Table */}
          <div>
            <label className="block text-sm text-white/60 mb-2">Services</label>
            <div className="space-y-2">
              {formData.services.map((service, i) => (
                <div key={i} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    placeholder="Description"
                    value={service.description}
                    onChange={e => updateService(i, 'description', e.target.value)}
                    className="col-span-6 bg-white/[0.03] border border-white/[0.08] rounded-lg px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Qty"
                    value={service.quantity}
                    onChange={e => updateService(i, 'quantity', parseInt(e.target.value))}
                    className="col-span-2 bg-white/[0.03] border border-white/[0.08] rounded-lg px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Price"
                    value={service.unit_price}
                    onChange={e => updateService(i, 'unit_price', parseFloat(e.target.value))}
                    className="col-span-3 bg-white/[0.03] border border-white/[0.08] rounded-lg px-3 py-2 text-sm"
                  />
                  <span className="col-span-1 text-right text-sm">
                    ₦{(service.quantity * service.unit_price).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
            <button
              onClick={addServiceRow}
              className="mt-2 text-indigo-500 hover:text-indigo-400 text-sm"
            >
              + Add Service
            </button>
          </div>

          <div className="text-right text-xl font-bold">
            Total: ₦{total.toLocaleString()}
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-white/60 mb-2">Payment Terms</label>
              <select
                value={formData.payment_terms}
                onChange={e => setFormData(prev => ({ ...prev, payment_terms: e.target.value }))}
                className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 focus:border-indigo-500 outline-none"
              >
                <option>50% upfront, 50% on delivery</option>
                <option>100% upfront</option>
                <option>Net 30</option>
                <option>Net 60</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-white/60 mb-2">Timeline</label>
              <input
                type="text"
                value={formData.timeline}
                onChange={e => setFormData(prev => ({ ...prev, timeline: e.target.value }))}
                className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 focus:border-indigo-500 outline-none"
                placeholder="e.g., 2 weeks"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-white/60 mb-2">Notes</label>
            <textarea
              value={formData.notes}
              onChange={e => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              className="w-full bg-white/[0.03] border border-white/[0.08] rounded-lg px-4 py-3 focus:border-indigo-500 outline-none h-20 resize-none"
            />
          </div>
        </div>

        <div className="flex space-x-4 mt-8">
          <button
            onClick={onClose}
            className="flex-1 bg-white/[0.03] border border-white/[0.08] py-3 rounded-lg"
          >
            Cancel
          </button>
          <button className="flex-1 bg-indigo-600 hover:bg-indigo-700 py-3 rounded-lg">
            Create Document
          </button>
        </div>
      </div>
    </div>
  )
}
