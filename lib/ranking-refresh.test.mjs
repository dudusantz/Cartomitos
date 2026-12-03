import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calcularEsperaRanking, somarParcialRanking } from './ranking-refresh.ts';

test('soma somente a parcial atual ao acumulado da rodada anterior', () => {
  assert.equal(somarParcialRanking(38, { rodada_atual: 37, pontos_campeonato: 3200.125 }, 82.47), 3282.59);
  assert.equal(somarParcialRanking(38, { rodada_atual: 38, pontos_campeonato: 3282.59 }, 82.47), null);
  assert.equal(somarParcialRanking(38, null, 82.47), null);
  assert.equal(somarParcialRanking(1, null, -1.25), -1.25);
});

test('limita atualizações manuais por sessenta segundos', () => {
  const atualizadoEm = '2026-11-29T20:00:00.000Z';
  assert.equal(calcularEsperaRanking(atualizadoEm, Date.parse('2026-11-29T20:00:15.000Z')), 45);
  assert.equal(calcularEsperaRanking(atualizadoEm, Date.parse('2026-11-29T20:01:00.000Z')), 0);
  assert.equal(calcularEsperaRanking('data-inválida'), 0);
});
