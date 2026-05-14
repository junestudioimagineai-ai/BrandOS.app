// SMM API Integration for BrandOS
// 4 providers with simultaneous fetching

const PROVIDERS = {
  JAP: {
    name: 'Just Another Panel',
    url: import.meta.env.VITE_JAP_API_URL,
    key: import.meta.env.VITE_JAP_API_KEY,
  },
  MTP: {
    name: 'More Than Panel',
    url: import.meta.env.VITE_MTP_API_URL,
    key: import.meta.env.VITE_MTP_API_KEY,
  },
  SMMRAJA: {
    name: 'SMMRaja',
    url: import.meta.env.VITE_SMMRAJA_API_URL,
    key: import.meta.env.VITE_SMMRAJA_API_KEY,
  },
  MEGABOOST: {
    name: 'Megaboost',
    url: import.meta.env.VITE_MEGABOOST_API_URL,
    key: import.meta.env.VITE_MEGABOOST_API_KEY,
  },
}

export interface SMMService {
  id: string
  provider_name: string
  provider_service_id: string
  category: string
  subcategory: string
  name: string
  description: string
  min_quantity: number
  max_quantity: number
  provider_price: number
  your_price: number
  is_active: boolean
  quality_tier: 'Standard' | 'Premium' | 'Ultra'
  last_updated: string
}

export interface ProviderService {
  service: number
  name: string
  category: string
  rate: number
  min: number
  max: number
  type?: string
  description?: string
}

/**
 * Detect category from service name
 */
function detectCategory(serviceName: string): string {
  const name = serviceName.toLowerCase()
  
  if (name.includes('instagram') || name.includes('ig')) return 'Instagram'
  if (name.includes('tiktok') || name.includes('tik tok')) return 'TikTok'
  if (name.includes('youtube') || name.includes('yt')) return 'YouTube'
  if (name.includes('facebook') || name.includes('fb')) return 'Facebook'
  if (name.includes('twitter') || name.includes(' x ')) return 'X'
  if (name.includes('linkedin')) return 'LinkedIn'
  if (name.includes('telegram')) return 'Telegram'
  if (name.includes('spotify')) return 'Spotify'
  if (name.includes('snapchat')) return 'Snapchat'
  if (name.includes('seo') || name.includes('website') || name.includes('google')) return 'SEO'
  
  return 'Other'
}

/**
 * Detect quality tier from price per 1000
 */
function detectQualityTier(ratePer1000: number): 'Standard' | 'Premium' | 'Ultra' {
  if (ratePer1000 < 0.5) return 'Standard'
  if (ratePer1000 <= 2) return 'Premium'
  return 'Ultra'
}

/**
 * Clean service name by removing provider mentions
 */
function cleanServiceName(name: string): string {
  const patterns = [
    /\[.*?\]/g,
    /\(.*?\)/g,
    /⚡/g,
    /🔥/g,
    /⭐/g,
    /VIP/gi,
    /HQ/gi,
    /Fast/gi,
    /Instant/gi,
    /Real/gi,
    /Non-Drop/gi,
    /Refill/gi,
  ]
  
  let cleaned = name
  patterns.forEach(pattern => {
    cleaned = cleaned.replace(pattern, '').trim()
  })
  
  // Remove extra spaces
  cleaned = cleaned.replace(/\s+/g, ' ').trim()
  
  return cleaned
}

/**
 * Fetch services from a single provider
 */
async function fetchProviderServices(
  providerKey: keyof typeof PROVIDERS
): Promise<{ success: boolean; services: SMMService[]; error?: string }> {
  const provider = PROVIDERS[providerKey]
  
  if (!provider.url || !provider.key) {
    return {
      success: false,
      services: [],
      error: `Provider ${provider.name} not configured`,
    }
  }
  
  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 10000)
    
    const response = await fetch(provider.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        key: provider.key,
        action: 'services',
      }),
      signal: controller.signal,
    })
    
    clearTimeout(timeoutId)
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }
    
    const data = await response.json()
    
    if (!Array.isArray(data)) {
      return {
        success: false,
        services: [],
        error: 'Invalid response format',
      }
    }
    
    const services: SMMService[] = data.map((service: ProviderService) => ({
      id: `${providerKey}-${service.service}`,
      provider_name: provider.name,
      provider_service_id: String(service.service),
      category: detectCategory(service.name),
      subcategory: service.category || 'General',
      name: cleanServiceName(service.name),
      description: service.description || '',
      min_quantity: service.min || 10,
      max_quantity: service.max || 100000,
      provider_price: service.rate,
      your_price: service.rate * 2, // 100% markup
      is_active: true,
      quality_tier: detectQualityTier(service.rate),
      last_updated: new Date().toISOString(),
    }))
    
    return {
      success: true,
      services,
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error(`Error fetching from ${provider.name}:`, errorMessage)
    
    return {
      success: false,
      services: [],
      error: errorMessage,
    }
  }
}

/**
 * Fetch all services from all providers simultaneously
 */
export async function fetchAllServices(): Promise<{
  services: SMMService[]
  errors: Record<string, string>
}> {
  const results = await Promise.allSettled([
    fetchProviderServices('JAP'),
    fetchProviderServices('MTP'),
    fetchProviderServices('SMMRAJA'),
    fetchProviderServices('MEGABOOST'),
  ])
  
  const allServices: SMMService[] = []
  const errors: Record<string, string> = {}
  
  const providerKeys = Object.keys(PROVIDERS) as Array<keyof typeof PROVIDERS>
  
  results.forEach((result, index) => {
    const providerKey = providerKeys[index]
    const providerName = PROVIDERS[providerKey].name
    
    if (result.status === 'fulfilled') {
      const providerResult = result.value
      
      if (providerResult.success) {
        allServices.push(...providerResult.services)
      } else {
        errors[providerName] = providerResult.error || 'Unknown error'
      }
    } else {
      errors[providerName] = result.reason instanceof Error 
        ? result.reason.message 
        : 'Request failed'
    }
  })
  
  return {
    services: allServices,
    errors,
  }
}

/**
 * Place an order with a provider
 */
export async function placeOrder(
  provider: keyof typeof PROVIDERS,
  serviceId: string,
  link: string,
  quantity: number
): Promise<{ success: boolean; orderId?: string; error?: string }> {
  const providerConfig = PROVIDERS[provider]
  
  if (!providerConfig.url || !providerConfig.key) {
    return {
      success: false,
      error: `Provider ${providerConfig.name} not configured`,
    }
  }
  
  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 10000)
    
    const response = await fetch(providerConfig.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        key: providerConfig.key,
        action: 'add',
        service: serviceId,
        link: link,
        quantity: quantity,
      }),
      signal: controller.signal,
    })
    
    clearTimeout(timeoutId)
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }
    
    const data = await response.json()
    
    if (data.order) {
      return {
        success: true,
        orderId: String(data.order),
      }
    }
    
    if (data.error) {
      return {
        success: false,
        error: data.error,
      }
    }
    
    return {
      success: false,
      error: 'Unknown response from provider',
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error(`Error placing order with ${providerConfig.name}:`, errorMessage)
    
    return {
      success: false,
      error: errorMessage,
    }
  }
}

/**
 * Check order status with a provider
 */
export async function checkOrderStatus(
  provider: keyof typeof PROVIDERS,
  orderId: string
): Promise<{ success: boolean; status?: string; error?: string }> {
  const providerConfig = PROVIDERS[provider]
  
  if (!providerConfig.url || !providerConfig.key) {
    return {
      success: false,
      error: `Provider ${providerConfig.name} not configured`,
    }
  }
  
  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 10000)
    
    const response = await fetch(providerConfig.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        key: providerConfig.key,
        action: 'status',
        order: orderId,
      }),
      signal: controller.signal,
    })
    
    clearTimeout(timeoutId)
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }
    
    const data = await response.json()
    
    if (data.status) {
      return {
        success: true,
        status: data.status,
      }
    }
    
    if (data.error) {
      return {
        success: false,
        error: data.error,
      }
    }
    
    return {
      success: false,
      error: 'Unknown response from provider',
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error(`Error checking order status with ${providerConfig.name}:`, errorMessage)
    
    return {
      success: false,
      error: errorMessage,
    }
  }
}

/**
 * Get provider info
 */
export function getProviderInfo(provider: keyof typeof PROVIDERS) {
  return {
    name: PROVIDERS[provider].name,
    configured: !!(PROVIDERS[provider].url && PROVIDERS[provider].key),
  }
}

/**
 * Get all provider names
 */
export function getAllProviders() {
  return Object.entries(PROVIDERS).map(([key, value]) => ({
    key: key as keyof typeof PROVIDERS,
    name: value.name,
  }))
}
