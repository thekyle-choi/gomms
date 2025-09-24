import { createClient, type SupabaseClient } from "@supabase/supabase-js"
import { getSupabaseEnv } from "./utils"

export const createSupabaseServerClient = (): SupabaseClient => {
  const { url } = getSupabaseEnv()
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  const key = serviceKey || anonKey
  if (!key) {
    throw new Error("Supabase 키가 설정되지 않았습니다. SUPABASE_SERVICE_ROLE_KEY 또는 NEXT_PUBLIC_SUPABASE_ANON_KEY 필요")
  }
  return createClient(url, key)
}




