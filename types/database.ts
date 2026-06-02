export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type StickerStatus = 'have' | 'duplicate' | 'need' | 'unmarked'

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          username: string
          display_name: string
          avatar_url: string | null
          city: string | null
          neighborhood: string | null
          bio: string | null
          is_public: boolean
          lat: number | null
          lng: number | null
          geo_radius_km: number
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['profiles']['Row'], 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>
      }
      stickers: {
        Row: {
          id: number
          code: string
          country_code: string
          country_name: string
          flag_emoji: string
          number: number
          player_name: string | null
          sticker_type: string
        }
        Insert: Omit<Database['public']['Tables']['stickers']['Row'], 'id'>
        Update: Partial<Database['public']['Tables']['stickers']['Insert']>
      }
      user_stickers: {
        Row: {
          id: number
          user_id: string
          sticker_id: number
          status: StickerStatus
          quantity: number
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['user_stickers']['Row'], 'id' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['user_stickers']['Insert']>
      }
      matches: {
        Row: {
          id: number
          user_a_id: string
          user_b_id: string
          score: number
          a_gives_b: number
          b_gives_a: number
          last_calculated: string
          status: 'pending' | 'contacted' | 'done'
        }
        Insert: Omit<Database['public']['Tables']['matches']['Row'], 'id' | 'last_calculated'>
        Update: Partial<Database['public']['Tables']['matches']['Insert']>
      }
      conversations: {
        Row: {
          id: number
          user_a_id: string
          user_b_id: string
          match_id: number | null
          created_at: string
          last_msg_at: string | null
        }
        Insert: Omit<Database['public']['Tables']['conversations']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['conversations']['Insert']>
      }
      messages: {
        Row: {
          id: number
          conversation_id: number
          sender_id: string
          content: string
          read_at: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['messages']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['messages']['Insert']>
      }
      swipes: {
        Row: {
          id: number
          swiper_id: string
          swiped_id: string
          action: 'like' | 'skip'
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['swipes']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['swipes']['Insert']>
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: {
      sticker_status: StickerStatus
    }
  }
}

// Tipos de conveniência
export type Profile = Database['public']['Tables']['profiles']['Row']
export type Sticker = Database['public']['Tables']['stickers']['Row']
export type UserSticker = Database['public']['Tables']['user_stickers']['Row']
export type Match = Database['public']['Tables']['matches']['Row']
export type Conversation = Database['public']['Tables']['conversations']['Row']
export type Message = Database['public']['Tables']['messages']['Row']
export type Swipe = Database['public']['Tables']['swipes']['Row']

// Tipo enriquecido para o álbum
export type UserStickerWithDetails = UserSticker & {
  sticker: Sticker
}

// Tipo enriquecido para matches
export type MatchWithProfile = Match & {
  other_user: Profile
}

// Tipo retornado pela função discover_users
export interface DiscoverUser {
  user_id: string
  display_name: string
  username: string
  avatar_url: string | null
  city: string | null
  neighborhood: string | null
  distance_km: number
  i_give: number
  i_receive: number
  score: number
  stickers_i_give: string[]
  stickers_i_receive: string[]
}
