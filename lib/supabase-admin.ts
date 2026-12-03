import 'server-only';
import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const chave = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const supabaseAdmin = url && chave
  ? createClient(url, chave, { auth: { persistSession: false, autoRefreshToken: false } })
  : null;

export async function reservarAtualizacao(tipo: 'login' | 'ranking') {
  if (!supabaseAdmin) throw new Error('Cliente administrativo indisponível.');
  const { data, error } = await supabaseAdmin.rpc('cartomitos_reservar_limite', { escopo: tipo });
  if (error || typeof data !== 'number') throw new Error('Controle de frequência indisponível.');
  return data;
}
