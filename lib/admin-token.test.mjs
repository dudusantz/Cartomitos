import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ADMIN_SESSION_SECONDS, criarTokenAdmin, validarTokenAdmin } from './admin-token.ts';

test('valida apenas sessões assinadas, vigentes e emitidas com o segredo atual', async () => {
  const agora = 1_800_000_000_000;
  const segredo = 'segredo-exclusivo-deste-teste';
  const token = await criarTokenAdmin(segredo, agora);
  assert.equal(await validarTokenAdmin(token, segredo, agora), true);
  assert.equal(await validarTokenAdmin('authenticated', segredo, agora), false);
  assert.equal(await validarTokenAdmin(token, undefined, agora), false);
  assert.equal(await validarTokenAdmin(token, 'segredo-alterado', agora), false);
  assert.equal(await validarTokenAdmin(token, segredo, agora + ADMIN_SESSION_SECONDS * 1000), false);
  const [expiracao, mac] = token.split('.');
  assert.equal(await validarTokenAdmin(`${Number(expiracao) + 1}.${mac}`, segredo, agora), false);
});
