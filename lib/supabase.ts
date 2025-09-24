import { createClient } from "@supabase/supabase-js"
import { getSupabaseEnv } from "./utils"

export const createSupabaseClient = () => {
  const { url, anonKey } = getSupabaseEnv()
  return createClient(url, anonKey)
}

export type { SupabaseClient } from "@supabase/supabase-js"




