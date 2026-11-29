import assert from 'node:assert/strict';
import { test } from 'node:test';
import { montarMaioresPontuacoes, ordenarCampeonatosComCopasPrimeiro } from './round-center.ts';

test('ordena as maiores pontuações sem repetir o mesmo time', () => {
  const jogos = [
    { campeonato: { id: 1 }, casa: { id: 10, nome: 'A' }, visitante: { id: 20, nome: 'B' }, pontos_casa: 72.4, pontos_visitante: 81.2 },
    { campeonato: { id: 2 }, casa: { id: 10, nome: 'A' }, visitante: { id: 30, nome: 'C' }, pontos_casa: 72.4, pontos_visitante: 65.8 },
  ];

  assert.deepEqual(montarMaioresPontuacoes(jogos, 3).map(({ id, pontos, campeonatos }) => ({ id, pontos, campeonatos })), [
    { id: 20, pontos: 81.2, campeonatos: 1 },
    { id: 10, pontos: 72.4, campeonatos: 2 },
    { id: 30, pontos: 65.8, campeonatos: 1 },
  ]);
});

test('exibe copas antes dos campeonatos de pontos corridos', () => {
  const grupos = [
    { campeonato: { nome: 'Série A', tipo: 'pontos_corridos' } },
    { campeonato: { nome: 'Copa do Brasil', tipo: 'mata_mata' } },
    { campeonato: { nome: 'Série B', tipo: 'pontos_corridos' } },
  ];

  assert.deepEqual(
    ordenarCampeonatosComCopasPrimeiro(grupos).map((grupo) => grupo.campeonato.nome),
    ['Copa do Brasil', 'Série A', 'Série B']
  );
});
