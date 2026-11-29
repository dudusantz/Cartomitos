type TimeCentral = {
  id: number;
  nome?: string | null;
  escudo?: string | null;
};

type JogoCentral = {
  casa?: TimeCentral | null;
  visitante?: TimeCentral | null;
  pontos_casa?: number | null;
  pontos_visitante?: number | null;
  campeonato?: { id?: number } | null;
};

export function montarMaioresPontuacoes(jogos: JogoCentral[], limite = 5) {
  const porTime = new Map<number, {
    time: TimeCentral;
    pontos: number;
    campeonatos: Set<number>;
  }>();

  for (const jogo of jogos) {
    const participantes = [
      { time: jogo.casa, pontos: jogo.pontos_casa },
      { time: jogo.visitante, pontos: jogo.pontos_visitante },
    ];

    for (const participante of participantes) {
      if (!participante.time?.id || !Number.isFinite(Number(participante.pontos))) continue;
      const atual = porTime.get(participante.time.id);
      const campeonatoId = Number(jogo.campeonato?.id);

      if (!atual) {
        porTime.set(participante.time.id, {
          time: participante.time,
          pontos: Number(participante.pontos),
          campeonatos: new Set(Number.isFinite(campeonatoId) ? [campeonatoId] : []),
        });
        continue;
      }

      atual.pontos = Math.max(atual.pontos, Number(participante.pontos));
      if (Number.isFinite(campeonatoId)) atual.campeonatos.add(campeonatoId);
    }
  }

  return Array.from(porTime.values())
    .sort((a, b) => b.pontos - a.pontos)
    .slice(0, limite)
    .map(({ time, pontos, campeonatos }) => ({
      ...time,
      pontos,
      campeonatos: campeonatos.size,
    }));
}

export function ordenarCampeonatosComCopasPrimeiro<T extends { campeonato: { tipo?: string | null } }>(grupos: T[]) {
  const tiposCopa = new Set(['copa', 'mata_mata', 'fase_grupos']);
  return grupos.toSorted((a, b) =>
    Number(tiposCopa.has(b.campeonato.tipo || '')) - Number(tiposCopa.has(a.campeonato.tipo || ''))
  );
}
