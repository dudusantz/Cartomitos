import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calcularEsperaRanking } from './ranking-refresh.ts';

test('limita atualizações manuais por sessenta segundos', () => {
  const atualizadoEm = '2026-11-29T20:00:00.000Z';
  assert.equal(calcularEsperaRanking(atualizadoEm, Date.parse('2026-11-29T20:00:15.000Z')), 45);
  assert.equal(calcularEsperaRanking(atualizadoEm, Date.parse('2026-11-29T20:01:00.000Z')), 0);
  assert.equal(calcularEsperaRanking('data-inválida'), 0);
});
