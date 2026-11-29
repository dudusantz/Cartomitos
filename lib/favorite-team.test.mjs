import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lerTimeFavorito, resumirAgendaTime } from './favorite-team.ts';

test('valida a preferência salva no navegador', () => {
  assert.deepEqual(lerTimeFavorito('{"id":7,"nome":"Meu Clube","escudo":"time.png"}'), { id: 7, nome: 'Meu Clube', escudo: 'time.png' });
  assert.equal(lerTimeFavorito('{"id":0,"nome":""}'), null);
  assert.equal(lerTimeFavorito('inválido'), null);
});

test('separa próximos jogos dos resultados mais recentes', () => {
  const partidas = [
    { id: 1, rodada: 4, rodada_cartola: 8, status: 'finalizado', time_visitante: 2, campeonato: { ano: 2026, ativo: true } },
    { id: 2, rodada: 5, rodada_cartola: 10, status: 'agendado', time_visitante: 3, campeonato: { ano: 2026, ativo: true } },
    { id: 3, rodada: 6, rodada_cartola: 9, status: 'agendado', time_visitante: 4, campeonato: { ano: 2026, ativo: true } },
  ];

  const resumo = resumirAgendaTime(partidas, 1);
  assert.deepEqual(resumo.proximos.map((partida) => partida.id), [3, 2]);
  assert.deepEqual(resumo.resultados.map((partida) => partida.id), [1]);
});
