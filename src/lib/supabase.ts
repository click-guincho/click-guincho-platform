import { createClient } from '@supabase/supabase-js'

const supabaseUrl     = import.meta.env.VITE_SUPABASE_URL     || 'https://jfdhkxcdtcaajoxjweas.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_l0ZmdSn8fI8Oq3QcFqqEnA_AR2mOpPa'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// ── Types ───────────────────────────────────────────────────────────────────
export type UserType = 'client' | 'driver'
export type RideStatus = 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled'
export type PaymentMethod = 'pix' | 'card' | 'cash'

export interface Profile {
  id: string
  user_type: UserType | null
  name: string | null
  phone: string | null
  avatar_url: string | null
  vehicle_model: string | null
  vehicle_plate: string | null
  rating: number | null
  is_available: boolean
}

export interface Ride {
  id: string
  client_id: string
  driver_id: string | null
  status: RideStatus
  origin_address: string
  origin_lat: number
  origin_lng: number
  dest_address: string | null
  price: number | null
  distance_km: number | null
  created_at: string
  updated_at: string
  client?: Profile
  driver?: Profile
}

export interface Payment {
  id: string
  ride_id: string
  amount: number
  method: PaymentMethod
  status: 'pending' | 'paid'
  created_at: string
}
