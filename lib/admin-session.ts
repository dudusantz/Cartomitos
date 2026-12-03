import 'server-only';
import { ADMIN_COOKIE, criarTokenAdmin, validarTokenAdmin } from './admin-token';

function segredoAdmin() {
  const senha = process.env.ADMIN_PASSWORD;
  const chave = process.env.ADMIN_SESSION_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
  return senha && chave ? JSON.stringify([chave, senha]) : undefined;
}

export async function iniciarSessaoAdmin() {
  const segredo = segredoAdmin();
  return segredo ? criarTokenAdmin(segredo) : null;
}

export async function sessaoAdminValida(cookies: { get(name: string): { value: string } | undefined }) {
  return validarTokenAdmin(cookies.get(ADMIN_COOKIE)?.value, segredoAdmin());
}
