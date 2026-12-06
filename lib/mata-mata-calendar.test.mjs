import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fasesPrevistas, jogosDoChaveamento, ultimaRodadaMataMata, rodadaPodeSerAtualizada, rodadasValidas } from './mata-mata-calendar.ts';

test('prevê todas as fases, inclusive as ainda não geradas', () => {
  assert.deepEqual(fasesPrevistas(16, [1, 2]), [1, 3, 5, 7]);
  assert.deepEqual(fasesPrevistas(0, [1, 2, 3, 4]), [1, 3]);
});

test('a final da Libertadores continua na rodada interna 13 mesmo com um avanço indevido', () => {
  const jogos = Array.from({ length: 8 }, (_, i) => ({
    rodada: 7, time_casa: i * 2 + 1, time_visitante: i * 2 + 2,
  }));
  const final = { rodada: 13, time_casa: 1, time_visitante: 3 };
  const terceiroLugar = { rodada: 13, time_casa: 5, time_visitante: 7 };
  const faseIndevida = { rodada: 15, time_casa: 1, time_visitante: 5 };
  assert.equal(ultimaRodadaMataMata(jogos, 6), 14);
  assert.deepEqual(fasesPrevistas(16, [1, 7, 9]), [1, 3, 5, 7]);
  assert.deepEqual(jogosDoChaveamento([...jogos, final, terceiroLugar, faseIndevida], 6), [...jogos, final, terceiroLugar]);
});

test('valida ida, volta e desempate sem impedir a regra automática', () => {
  assert.equal(rodadasValidas(28, 30, 32), true);
  assert.equal(rodadasValidas(38, null, 37), true);
  assert.equal(rodadasValidas(28, 30, null), true);
  assert.equal(rodadasValidas(28, 27, 32), false);
  assert.equal(rodadasValidas(28, 30, 30), false);
  assert.equal(rodadasValidas(0, null, null), false);
});

test('não atualiza uma volta que ainda pertence ao futuro', () => {
  assert.equal(rodadaPodeSerAtualizada(29, 29), true);
  assert.equal(rodadaPodeSerAtualizada(31, 29), false);
});
