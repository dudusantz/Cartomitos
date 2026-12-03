begin;

-- O site lê com a chave pública. As ações administrativas escrevem no servidor.
revoke insert, update, delete, truncate, trigger on table
  public.campeonatos,
  public.classificacao,
  public.historico_recordes,
  public.historico_temporadas,
  public.partidas,
  public.times,
  public.titulos_manuais
from public, anon, authenticated;

commit;
