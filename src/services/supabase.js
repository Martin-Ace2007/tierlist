import { createClient } from '@supabase/supabase-js'

console.log('SUPABASE.JS SE EJECUTÓ')

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

console.log('URL cargada:', !!url)
console.log('KEY cargada:', !!key)

export const supabase = createClient(
  url || 'https://placeholder.supabase.co',
  key || 'placeholder'
)
