import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Please check your .env file.')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Types for our database schema
export interface User {
  id: string
  name: string
  email: string
  phone?: string
  role: 'user' | 'admin'
  created_at: string
}

export interface Book {
  id: string
  title: string
  author: string
  genre: string
  condition: 'new' | 'like-new' | 'good' | 'fair' | 'poor'
  price: number
  description?: string
  image_url?: string
  owner_id: string
  owner?: User
  created_at: string
  updated_at: string
}

export interface Wishlist {
  id: string
  user_id: string
  book_id: string
  created_at: string
  book?: Book
}

export interface AdminAnalytics {
  total_users: number
  total_books: number
  recent_activity: {
    type: 'user_registered' | 'book_listed' | 'book_deleted'
    timestamp: string
    details: Record<string, unknown>
  }[]
}