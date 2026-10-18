export type EstadoPartidaCartola = 'nao_iniciada' | 'em_andamento' | 'encerrada';

export function deveUsarReservaTemporariamente(
  titularJogou: boolean,
  estadoJogoTitular: EstadoPartidaCartola | undefined,
  reservaJogou: boolean,
  pontosReserva: number
) {
  return !titularJogou
    && estadoJogoTitular !== undefined
    && estadoJogoTitular !== 'nao_iniciada'
    && reservaJogou
    && pontosReserva > 0;
}
