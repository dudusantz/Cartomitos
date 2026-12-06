import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calcularPodioMataMata, fasesPrevistas, jogosDoChaveamento, ultimaRodadaMataMata, rodadaPodeSerAtualizada, rodadasValidas } from './mata-mata-calendar.ts';

function jogoPodio(id, rodada, casa, visitante, placar_casa, placar_visitante, status = 'finalizado') {
  return { id, rodada, casa, visitante, time_casa: casa, time_visitante: visitante, placar_casa, placar_visitante, status };
}

test('separa a final única das semifinais, do terceiro lugar e de uma fase extra', () => {
  const semi1 = jogoPodio(1, 1, 1, 3, 150, 100);
  const semi2 = jogoPodio(2, 1, 2, 4, 90, 82);
  const final = jogoPodio(3, 3, 1, 2, 51, 68);
  const terceiro = jogoPodio(4, 3, 3, 4, 72, 90);
  const extra = jogoPodio(5, 5, 2, 4, 10, 99);
  assert.deepEqual(calcularPodioMataMata([extra, terceiro, final, semi2, semi1], 0, true), [2, 1, 4]);
  assert.deepEqual(calcularPodioMataMata([semi1, semi2, terceiro, { ...final, status: 'agendado' }], 0, true), []);
});

test('aguarda a volta e usa o desempate com os mandos invertidos', () => {
  const ida = jogoPodio(1, 1, 1, 2, 82, 80);
  const volta = jogoPodio(2, 2, 2, 1, 90, 88);
  assert.deepEqual(calcularPodioMataMata([ida], 0, false), []);
  assert.deepEqual(calcularPodioMataMata([ida, volta], 0, false), []);
  assert.deepEqual(calcularPodioMataMata([ida, { ...volta, desempate_casa: 10, desempate_visitante: 8 }], 0, false), [2, 1]);
});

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
