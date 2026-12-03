export const ADMIN_COOKIE = 'admin_session';
export const ADMIN_SESSION_SECONDS = 60 * 60 * 24 * 7;

function assinatura(expiracao: number, segredo: string) {
  const encoder = new TextEncoder();
  return crypto.subtle.importKey(
    'raw', encoder.encode(segredo), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify'],
  ).then((key) => ({
    key,
    mensagem: encoder.encode(`cartomitos:admin:v1:${expiracao}`),
  }));
}

export async function criarTokenAdmin(segredo: string, agora = Date.now()) {
  const expiracao = Math.floor(agora / 1000) + ADMIN_SESSION_SECONDS;
  const { key, mensagem } = await assinatura(expiracao, segredo);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, mensagem));
  return `${expiracao}.${Array.from(mac, (byte) => byte.toString(16).padStart(2, '0')).join('')}`;
}

export async function validarTokenAdmin(token: string | undefined, segredo: string | undefined, agora = Date.now()) {
  if (!token || !segredo) return false;
  const partes = /^(\d{1,12})\.([a-f0-9]{64})$/.exec(token);
  if (!partes) return false;
  const expiracao = Number(partes[1]);
  if (expiracao <= Math.floor(agora / 1000)) return false;

  const mac = Uint8Array.from(partes[2].match(/../g)!, (hex) => Number.parseInt(hex, 16));
  const { key, mensagem } = await assinatura(expiracao, segredo);
  return crypto.subtle.verify('HMAC', key, mac, mensagem);
}
