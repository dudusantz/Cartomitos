import assert from 'node:assert/strict';
import { test } from 'node:test';
import { deveUsarReservaTemporariamente } from './live-lineup.ts';

test('mostra o reserva assim que o jogo do titular começa sem ele', () => {
  assert.equal(deveUsarReservaTemporariamente(false, 'em_andamento', true, 6.2), true);
});

test('devolve a vaga ao titular quando ele entra em campo', () => {
  assert.equal(deveUsarReservaTemporariamente(true, 'em_andamento', true, 6.2), false);
});

test('não antecipa a troca nem coloca reserva com pontuação negativa', () => {
  assert.equal(deveUsarReservaTemporariamente(false, 'nao_iniciada', true, 6.2), false);
  assert.equal(deveUsarReservaTemporariamente(false, 'em_andamento', true, -1), false);
});
