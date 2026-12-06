export function fasesPrevistas(participantes: number, rodadasExistentes: number[]) {
  const total = participantes >= 2
    ? Math.ceil(Math.log2(participantes))
    : Math.max(0, ...rodadasExistentes.map((rodada) => Math.ceil(rodada / 2)));
  return Array.from({ length: total }, (_, indice) => indice * 2 + 1);
}

type JogoCalendario = { rodada: number; time_casa: number | null; time_visitante: number | null };

export function participantesMataMata(jogos: JogoCalendario[], primeiraIda: number) {
  const times = new Set<number>();
  for (const jogo of jogos) {
    if (jogo.rodada !== primeiraIda) continue;
    if (jogo.time_casa) times.add(jogo.time_casa);
    if (jogo.time_visitante) times.add(jogo.time_visitante);
  }
  return times.size;
}

export function ultimaRodadaMataMata(jogos: JogoCalendario[], rodadasCorte: number) {
  const participantes = participantesMataMata(jogos, rodadasCorte + 1);
  return participantes >= 2 ? rodadasCorte + 2 * Math.ceil(Math.log2(participantes)) : Infinity;
}

export function jogosDoChaveamento<T extends JogoCalendario>(jogos: T[], rodadasCorte: number): T[] {
  const ultimaRodada = ultimaRodadaMataMata(jogos, rodadasCorte);
  return jogos.filter((jogo) => jogo.rodada > rodadasCorte && jogo.rodada <= ultimaRodada);
}

export function rodadasValidas(ida: number, volta: number | null, desempate: number | null) {
  const valida = (valor: number) => Number.isInteger(valor) && valor >= 1 && valor <= 38;
  return valida(ida) &&
    (volta === null || (valida(volta) && volta > ida)) &&
    (desempate === null || (valida(desempate) && desempate !== ida && desempate !== volta));
}

export function rodadaPodeSerAtualizada(rodada: number, rodadaAtual: number) {
  return Number.isInteger(rodada) && rodada > 0 && Number.isInteger(rodadaAtual) && rodada <= rodadaAtual;
}
