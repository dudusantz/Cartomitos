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

type JogoPodio<T> = {
  id: number;
  rodada: number;
  time_casa: number | null;
  time_visitante: number | null;
  status: string;
  placar_casa: number | null;
  placar_visitante: number | null;
  desempate_casa?: number | null;
  desempate_visitante?: number | null;
  casa: T | null;
  visitante: T | null;
};

export function calcularPodioMataMata<T>(jogos: JogoPodio<T>[], corte: number, finalUnica: boolean): T[] {
  const ultimaRodada = ultimaRodadaMataMata(jogos, corte);
  if (!Number.isFinite(ultimaRodada)) return [];

  const ida = jogos.filter(jogo => jogo.rodada === ultimaRodada - 1 && jogo.time_visitante && jogo.status !== 'bye')
    .sort((a, b) => a.id - b.id);
  const voltas = jogos.filter(jogo => jogo.rodada === ultimaRodada);

  function resolver(jogo: JogoPodio<T> | undefined): [T, T] | null {
    if (!jogo || jogo.status !== 'finalizado' || !jogo.casa || !jogo.visitante ||
        jogo.placar_casa == null || jogo.placar_visitante == null) return null;

    const volta = voltas.find(item =>
      (item.time_casa === jogo.time_visitante && item.time_visitante === jogo.time_casa) ||
      (item.time_casa === jogo.time_casa && item.time_visitante === jogo.time_visitante));
    if ((!volta && !finalUnica) ||
        (volta && (volta.status !== 'finalizado' || volta.placar_casa == null || volta.placar_visitante == null))) return null;

    const invertido = volta?.time_casa === jogo.time_visitante;
    const casa = jogo.placar_casa + (invertido ? volta?.placar_visitante ?? 0 : volta?.placar_casa ?? 0);
    const visitante = jogo.placar_visitante + (invertido ? volta?.placar_casa ?? 0 : volta?.placar_visitante ?? 0);
    let saldo = Math.round((casa - visitante) * 100);
    if (saldo === 0) {
      const decisivo = volta ?? jogo;
      if (decisivo.desempate_casa == null || decisivo.desempate_visitante == null) return null;
      saldo = (decisivo.desempate_casa - decisivo.desempate_visitante) * (invertido ? -1 : 1);
    }
    if (saldo === 0) return null;
    return saldo > 0 ? [jogo.casa, jogo.visitante] : [jogo.visitante, jogo.casa];
  }

  // O gerador insere a decisão do título antes da disputa de terceiro lugar.
  const final = resolver(ida[0]);
  if (!final) return [];
  const terceiro = resolver(ida[1]);
  return terceiro ? [...final, terceiro[0]] : final;
}
