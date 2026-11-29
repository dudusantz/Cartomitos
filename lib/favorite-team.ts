export const FAVORITE_TEAM_KEY = 'cartomitos:favorite-team:v1';

export type TimeFavorito = {
  id: number;
  nome: string;
  escudo?: string | null;
};

export function lerTimeFavorito(valor: string | null): TimeFavorito | null {
  if (!valor) return null;
  try {
    const time = JSON.parse(valor);
    if (!Number.isInteger(time?.id) || time.id <= 0 || typeof time?.nome !== 'string' || !time.nome.trim()) return null;
    return { id: time.id, nome: time.nome, escudo: typeof time.escudo === 'string' ? time.escudo : null };
  } catch {
    return null;
  }
}

export function resumirAgendaTime(partidas: any[], timeId: number, limite = 3) {
  const desempacotar = (valor: any) => Array.isArray(valor) ? valor[0] : valor;
  const ordemBase = (a: any, b: any) => {
    const campA = desempacotar(a.campeonato);
    const campB = desempacotar(b.campeonato);
    return Number(Boolean(campB?.ativo)) - Number(Boolean(campA?.ativo))
      || Number(campB?.ano || 0) - Number(campA?.ano || 0);
  };

  const proximos = partidas
    .filter((partida) => partida.status !== 'finalizado' && partida.status !== 'bye' && partida.time_visitante)
    .toSorted((a, b) => ordemBase(a, b)
      || Number(a.rodada_cartola ?? Number.MAX_SAFE_INTEGER) - Number(b.rodada_cartola ?? Number.MAX_SAFE_INTEGER)
      || Number(a.rodada) - Number(b.rodada))
    .slice(0, limite);

  const resultados = partidas
    .filter((partida) => partida.status === 'finalizado')
    .toSorted((a, b) => ordemBase(a, b)
      || Number(b.rodada_cartola ?? -1) - Number(a.rodada_cartola ?? -1)
      || Number(b.rodada) - Number(a.rodada)
      || Number(b.id) - Number(a.id))
    .slice(0, limite);

  return { proximos, resultados, timeId };
}
