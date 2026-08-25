export interface SupabaseConfig {
  supabaseUrl?: string;
  supabaseAnonKey?: string;
}

export function getSupabaseConfig(): SupabaseConfig {
  return {
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://127.0.0.1:54321',
    supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'anon-key-placeholder',
  };
}
