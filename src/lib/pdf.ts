// PDF Generation for BrandOS using jsPDF

import jsPDF from 'jspdf'
import type { BusinessDocument } from '@/types'

interface PDFOptions {
  brandName: string
  logoUrl?: string
  primaryColor: string
  secondaryColor: string
  accentColor: string
}

/**
 * Generate a proposal PDF
 */
export async function generateProposalPDF(
  doc: BusinessDocument,
  options: PDFOptions
): Promise<Blob> {
  const pdf = new jsPDF({
    format: 'a4',
    unit: 'mm',
  })
  
  const pageWidth = pdf.internal.pageSize.getWidth()
  const pageHeight = pdf.internal.pageSize.getHeight()
  
  // Header with brand color
  pdf.setFillColor(hexToRgb(options.primaryColor))
  pdf.rect(0, 0, pageWidth, 40, 'F')
  
  // Title
  pdf.setTextColor(255, 255, 255)
  pdf.setFontSize(24)
  pdf.setFont('helvetica', 'bold')
  pdf.text('PROPOSAL', 20, 25)
  
  pdf.setFontSize(12)
  pdf.setFont('helvetica', 'normal')
  pdf.text(options.brandName, 20, 35)
  
  // Document info
  pdf.setTextColor(60, 60, 60)
  pdf.setFontSize(11)
  pdf.text(`Title: ${doc.title}`, 20, 55)
  pdf.text(`Date: ${new Date(doc.created_at).toLocaleDateString()}`, 20, 62)
  pdf.text(`Status: ${doc.status.charAt(0).toUpperCase() + doc.status.slice(1)}`, 20, 69)
  
  // Recipient info
  pdf.setFillColor(hexToRgb(options.secondaryColor))
  pdf.rect(20, 80, pageWidth - 40, 25, 'F')
  
  pdf.setTextColor(255, 255, 255)
  pdf.setFontSize(12)
  pdf.setFont('helvetica', 'bold')
  pdf.text('Prepared For:', 25, 90)
  
  pdf.setFontSize(10)
  pdf.setFont('helvetica', 'normal')
  pdf.text(doc.recipient_name, 25, 98)
  pdf.text(doc.recipient_email, 25, 103)
  
  // Content
  let yPos = 120
  
  if (doc.content_json.description) {
    pdf.setTextColor(40, 40, 40)
    pdf.setFontSize(12)
    pdf.setFont('helvetica', 'bold')
    pdf.text('Project Description', 20, yPos)
    
    yPos += 10
    pdf.setFontSize(10)
    pdf.setFont('helvetica', 'normal')
    
    const description = splitTextToSize(pdf, String(doc.content_json.description), pageWidth - 40)
    pdf.text(description, 20, yPos)
    yPos += description.length * 5 + 10
  }
  
  // Services table
  if (doc.content_json.services && Array.isArray(doc.content_json.services)) {
    pdf.setTextColor(40, 40, 40)
    pdf.setFontSize(12)
    pdf.setFont('helvetica', 'bold')
    pdf.text('Services', 20, yPos)
    
    yPos += 10
    
    // Table header
    pdf.setFillColor(hexToRgb(options.accentColor))
    pdf.rect(20, yPos - 7, pageWidth - 40, 7, 'F')
    
    pdf.setTextColor(255, 255, 255)
    pdf.setFontSize(10)
    pdf.setFont('helvetica', 'bold')
    pdf.text('Description', 25, yPos - 2)
    pdf.text('Qty', 120, yPos - 2)
    pdf.text('Price', 140, yPos - 2)
    pdf.text('Total', 165, yPos - 2)
    
    yPos += 5
    
    // Table rows
    pdf.setTextColor(40, 40, 40)
    pdf.setFontSize(9)
    pdf.setFont('helvetica', 'normal')
    
    const services = doc.content_json.services as Array<{
      description: string
      quantity: number
      unitPrice: number
    }>
    
    services.forEach((service, index) => {
      const rowY = yPos + index * 10
      
      if (rowY > pageHeight - 40) {
        pdf.addPage()
        yPos = 20
      }
      
      const total = service.quantity * service.unitPrice
      
      pdf.text(service.description.substring(0, 40), 25, rowY)
      pdf.text(String(service.quantity), 120, rowY)
      pdf.text(formatCurrency(service.unitPrice, doc.currency), 140, rowY)
      pdf.text(formatCurrency(total, doc.currency), 165, rowY)
    })
    
    yPos += services.length * 10 + 10
    
    // Total
    pdf.setFontSize(12)
    pdf.setFont('helvetica', 'bold')
    pdf.text(`Total: ${formatCurrency(doc.total_amount, doc.currency)}`, 140, yPos)
  }
  
  // Terms and signature
  yPos += 20
  
  if (doc.content_json.paymentTerms) {
    pdf.setFontSize(10)
    pdf.setFont('helvetica', 'normal')
    pdf.text(`Payment Terms: ${doc.content_json.paymentTerms}`, 20, yPos)
    yPos += 7
  }
  
  if (doc.content_json.timeline) {
    pdf.text(`Timeline: ${doc.content_json.timeline}`, 20, yPos)
    yPos += 15
  }
  
  // Signature line
  pdf.line(20, yPos, 80, yPos)
  pdf.text('Signature', 20, yPos + 5)
  
  pdf.line(140, yPos, 200, yPos)
  pdf.text('Date', 140, yPos + 5)
  
  // Footer
  pdf.setFillColor(hexToRgb(options.primaryColor))
  pdf.rect(0, pageHeight - 15, pageWidth, 15, 'F')
  
  pdf.setTextColor(255, 255, 255)
  pdf.setFontSize(8)
  pdf.text(options.brandName, 20, pageHeight - 7)
  pdf.text('Thank you for your consideration', pageWidth - 60, pageHeight - 7)
  
  return pdf.output('blob')
}

/**
 * Generate an invoice PDF
 */
export async function generateInvoicePDF(
  doc: BusinessDocument,
  options: PDFOptions
): Promise<Blob> {
  const pdf = new jsPDF({
    format: 'a4',
    unit: 'mm',
  })
  
  const pageWidth = pdf.internal.pageSize.getWidth()
  const pageHeight = pdf.internal.pageSize.getHeight()
  
  // Header with accent color
  pdf.setFillColor(hexToRgb(options.accentColor))
  pdf.rect(0, 0, pageWidth, 50, 'F')
  
  // Invoice title
  pdf.setTextColor(255, 255, 255)
  pdf.setFontSize(28)
  pdf.setFont('helvetica', 'bold')
  pdf.text('INVOICE', 20, 25)
  
  pdf.setFontSize(14)
  pdf.setFont('helvetica', 'normal')
  pdf.text(doc.title, 20, 40)
  
  // Invoice details
  pdf.setTextColor(60, 60, 60)
  pdf.setFontSize(10)
  pdf.text(`Invoice #: ${doc.id.substring(0, 8).toUpperCase()}`, 140, 25)
  pdf.text(`Date: ${new Date(doc.created_at).toLocaleDateString()}`, 140, 32)
  pdf.text(`Due Date: ${new Date(doc.updated_at).toLocaleDateString()}`, 140, 39)
  
  // From/To sections
  pdf.setFontSize(11)
  pdf.setFont('helvetica', 'bold')
  pdf.text('From:', 20, 65)
  pdf.text('To:', 120, 65)
  
  pdf.setFontSize(10)
  pdf.setFont('helvetica', 'normal')
  pdf.text(options.brandName, 20, 73)
  pdf.text(doc.recipient_name, 120, 73)
  pdf.text(doc.recipient_email, 120, 80)
  
  // Amount box
  pdf.setFillColor(hexToRgb(options.primaryColor))
  pdf.roundedRect(120, 90, 70, 25, 3, 3, 'F')
  
  pdf.setTextColor(255, 255, 255)
  pdf.setFontSize(18)
  pdf.setFont('helvetica', 'bold')
  pdf.text(formatCurrency(doc.total_amount, doc.currency), 155, 107, { align: 'center' })
  
  // Services table
  let yPos = 135
  
  if (doc.content_json.services && Array.isArray(doc.content_json.services)) {
    pdf.setTextColor(40, 40, 40)
    pdf.setFontSize(11)
    pdf.setFont('helvetica', 'bold')
    pdf.text('Itemized Services', 20, yPos)
    
    yPos += 8
    
    // Table header
    pdf.setFillColor(240, 240, 240)
    pdf.rect(20, yPos - 7, pageWidth - 40, 7, 'F')
    
    pdf.setTextColor(40, 40, 40)
    pdf.setFontSize(10)
    pdf.setFont('helvetica', 'bold')
    pdf.text('Description', 25, yPos - 2)
    pdf.text('Quantity', 110, yPos - 2)
    pdf.text('Unit Price', 140, yPos - 2)
    pdf.text('Amount', 175, yPos - 2)
    
    yPos += 3
    
    // Table rows
    pdf.setFontSize(9)
    pdf.setFont('helvetica', 'normal')
    
    const services = doc.content_json.services as Array<{
      description: string
      quantity: number
      unitPrice: number
    }>
    
    services.forEach((service, index) => {
      const rowY = yPos + index * 10
      
      if (rowY > pageHeight - 40) {
        pdf.addPage()
        yPos = 20
      }
      
      const total = service.quantity * service.unitPrice
      
      pdf.text(service.description.substring(0, 35), 25, rowY)
      pdf.text(String(service.quantity), 110, rowY)
      pdf.text(formatCurrency(service.unitPrice, doc.currency), 140, rowY)
      pdf.text(formatCurrency(total, doc.currency), 175, rowY)
    })
  }
  
  // Payment info
  yPos += 40
  
  pdf.setFontSize(11)
  pdf.setFont('helvetica', 'bold')
  pdf.text('Payment Information', 20, yPos)
  
  yPos += 8
  pdf.setFontSize(10)
  pdf.setFont('helvetica', 'normal')
  
  if (doc.content_json.paymentInfo) {
    const paymentInfo = String(doc.content_json.paymentInfo)
    const lines = splitTextToSize(pdf, paymentInfo, pageWidth - 40)
    pdf.text(lines, 20, yPos)
  }
  
  // Footer
  pdf.setFillColor(hexToRgb(options.secondaryColor))
  pdf.rect(0, pageHeight - 20, pageWidth, 20, 'F')
  
  pdf.setTextColor(255, 255, 255)
  pdf.setFontSize(9)
  pdf.text('Thank you for your business!', 20, pageHeight - 10)
  pdf.text(`© ${new Date().getFullYear()} ${options.brandName}. All rights reserved.`, pageWidth - 80, pageHeight - 10)
  
  return pdf.output('blob')
}

/**
 * Helper: Convert hex color to RGB values
 */
function hexToRgb(hex: string): [number, number, number] {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  if (!result) return [99, 102, 241] // Default indigo
  
  return [
    parseInt(result[1], 16),
    parseInt(result[2], 16),
    parseInt(result[3], 16),
  ]
}

/**
 * Helper: Format currency
 */
function formatCurrency(amount: number, currency: string): string {
  const roundedAmount = Math.round(amount * 100) / 100
  
  switch (currency) {
    case 'NGN':
      return `₦${roundedAmount.toLocaleString('en-NG', { minimumFractionDigits: 2 })}`
    case 'USD':
      return `$${roundedAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}`
    case 'GBP':
      return `£${roundedAmount.toLocaleString('en-GB', { minimumFractionDigits: 2 })}`
    case 'AUD':
      return `A$${roundedAmount.toLocaleString('en-AU', { minimumFractionDigits: 2 })}`
    default:
      return `${currency} ${roundedAmount.toFixed(2)}`
  }
}

/**
 * Helper: Split text to fit width
 */
function splitTextToSize(pdf: jsPDF, text: string, maxWidth: number): string[] {
  const words = String(text).split(' ')
  const lines: string[] = []
  let currentLine = ''
  
  words.forEach(word => {
    const testLine = currentLine ? `${currentLine} ${word}` : word
    const testWidth = pdf.getTextWidth(testLine)
    
    if (testWidth <= maxWidth) {
      currentLine = testLine
    } else {
      if (currentLine) lines.push(currentLine)
      currentLine = word
    }
  })
  
  if (currentLine) lines.push(currentLine)
  
  return lines
}
