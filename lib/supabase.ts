import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

if (!supabaseUrl || !supabaseAnonKey) {
    console.error("🚨 ERRO CRÍTICO: As variáveis públicas do Supabase não foram carregadas! Verifique o Painel do Netlify.");
}

// 1. CLIENTE PÚBLICO (Frontend)
// Continua igual. Usado em Client Components para buscar dados públicos.
// O RLS vai bloquear tentativas de UPDATE feitas por este cliente.
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
