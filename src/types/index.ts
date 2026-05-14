export interface User {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: 'user' | 'admin';
  wallet_balance: number;
  is_active: boolean;
  created_at: string;
  last_seen: string;
}

export interface BrandProfile {
  id: string;
  user_id: string;
  brand_name: string;
  industry: string;
  logo_url: string | null;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  font_primary: string;
  font_secondary: string;
  tone_of_voice: string;
  vision_statement: string | null;
  mission_statement: string | null;
  target_audience: string | null;
  website_url: string | null;
  instagram_handle: string | null;
  tiktok_handle: string | null;
  linkedin_handle: string | null;
  x_handle: string | null;
  facebook_handle: string | null;
  brand_ai_profile: string | null;
  last_synced_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface BrandAsset {
  id: string;
  brand_id: string;
  user_id: string;
  file_url: string;
  file_type: string;
  category: string;
  label: string;
  created_at: string;
}

export interface BrandSyncLog {
  id: string;
  brand_id: string;
  sync_type: string;
  search_queries: string | null;
  findings: string | null;
  alerts_generated: string | null;
  synced_at: string;
}

export interface ContentCalendarItem {
  id: string;
  brand_id: string;
  user_id: string;
  scheduled_date: string;
  platform: string;
  content_type: string;
  caption: string;
  hashtags: string;
  visual_concept: string;
  generated_image_url: string | null;
  audio_script: string | null;
  engagement_strategy: string;
  risk_rating: 'Low' | 'Medium' | 'High';
  status: 'draft' | 'scheduled' | 'posted' | 'cancelled';
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface BusinessDocument {
  id: string;
  brand_id: string;
  user_id: string;
  document_type: 'proposal' | 'invoice' | 'campaign_brief' | 'content_report';
  title: string;
  recipient_name: string;
  recipient_email: string;
  content_json: Record<string, unknown>;
  pdf_generated: boolean;
  total_amount: number;
  currency: string;
  status: 'draft' | 'sent' | 'viewed' | 'approved' | 'rejected';
  created_at: string;
  updated_at: string;
}

export interface WalletTransaction {
  id: string;
  user_id: string;
  amount: number;
  currency: string;
  payment_method: string;
  payment_reference: string | null;
  confirmed_by: string | null;
  confirmed_at: string | null;
  note: string | null;
  created_at: string;
}

export interface MarketplaceOrder {
  id: string;
  user_id: string;
  brand_id: string;
  service_id: string;
  service_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  wallet_deducted: boolean;
  provider_api: string;
  provider_order_id: string | null;
  status: 'processing' | 'completed' | 'failed' | 'refunded';
  target_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface MarketplaceService {
  id: string;
  provider_name: string;
  provider_service_id: string;
  category: string;
  subcategory: string;
  name: string;
  description: string;
  min_quantity: number;
  max_quantity: number;
  provider_price: number;
  your_price: number;
  is_active: boolean;
  quality_tier: 'Standard' | 'Premium' | 'Ultra';
  last_updated: string;
}

export interface AdminLog {
  id: string;
  admin_id: string;
  action: string;
  target_user_id: string | null;
  details: string | null;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'order' | 'wallet';
  is_read: boolean;
  created_at: string;
}

export interface GeneratedContent {
  caption: string;
  hashtags: string;
  visual_concept: string;
  engagement_strategy: string;
  risk_rating: 'Low' | 'Medium' | 'High';
}

export interface SyncResult {
  opportunities: string[];
  alert: string;
  tactics: string[];
}

export type Theme = 'dark' | 'light' | 'system';

export type Currency = 'NGN' | 'USD' | 'GBP' | 'AUD';

export type Platform = 'Instagram' | 'TikTok' | 'LinkedIn' | 'X' | 'Facebook' | 'Blog' | 'YouTube' | 'Twitter' | 'Telegram' | 'Spotify' | 'Snapchat' | 'SEO' | 'Other';
