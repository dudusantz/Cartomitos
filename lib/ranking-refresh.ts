export const RANKING_REFRESH_COOLDOWN_MS = 60_000;

export function calcularEsperaRanking(atualizadoEm: string, agora = Date.now()) {
  const atualizadoEmMs = Date.parse(atualizadoEm);
  if (!Number.isFinite(atualizadoEmMs)) return 0;
  return Math.max(0, Math.ceil((RANKING_REFRESH_COOLDOWN_MS - (agora - atualizadoEmMs)) / 1000));
}
