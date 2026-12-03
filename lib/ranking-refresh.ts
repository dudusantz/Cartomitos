export const RANKING_REFRESH_COOLDOWN_MS = 60_000;
export const RANKING_REFRESH_INTERVAL_MS = 180_000;

export function somarParcialRanking(rodada: number, anterior: { rodada_atual?: unknown; pontos_campeonato?: unknown } | null, parcial: number) {
  const acumulado = rodada === 1 ? 0 : anterior?.pontos_campeonato;
  if ((rodada > 1 && Number(anterior?.rodada_atual) !== rodada - 1) ||
      typeof acumulado !== 'number' || !Number.isFinite(acumulado) || !Number.isFinite(parcial)) return null;
  return Number((acumulado + parcial).toFixed(2));
}

export function calcularEsperaRanking(atualizadoEm: string, agora = Date.now()) {
  const atualizadoEmMs = Date.parse(atualizadoEm);
  if (!Number.isFinite(atualizadoEmMs)) return 0;
  return Math.max(0, Math.ceil((RANKING_REFRESH_COOLDOWN_MS - (agora - atualizadoEmMs)) / 1000));
}
