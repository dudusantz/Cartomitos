create schema if not exists cartomitos_internal;
grant usage on schema cartomitos_internal to service_role;

create table if not exists cartomitos_internal.limites (
  escopo text primary key,
  inicio timestamptz not null,
  tentativas integer not null
);
alter table cartomitos_internal.limites enable row level security;
grant select, insert, update on cartomitos_internal.limites to service_role;

create or replace function public.cartomitos_reservar_limite(escopo text)
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
  agora timestamptz := clock_timestamp();
  maximo integer;
  inicio_atual timestamptz;
begin
  maximo := case $1 when 'login' then 15 when 'ranking' then 1 end;
  if maximo is null then
    raise exception 'Escopo inválido';
  end if;

  insert into cartomitos_internal.limites as limite (escopo, inicio, tentativas)
  values ($1, agora, 1)
  on conflict on constraint limites_pkey do update
  set inicio = case when limite.inicio <= agora - interval '60 seconds' then agora else limite.inicio end,
      tentativas = case when limite.inicio <= agora - interval '60 seconds' then 1 else limite.tentativas + 1 end
  where limite.inicio <= agora - interval '60 seconds' or limite.tentativas < maximo;

  if found then
    return 0;
  end if;

  select limite.inicio into inicio_atual from cartomitos_internal.limites as limite where limite.escopo = $1;
  return greatest(1, ceil(extract(epoch from inicio_atual + interval '60 seconds' - agora))::integer);
end;
$$;

revoke all on function public.cartomitos_reservar_limite(text) from public, anon, authenticated;
grant execute on function public.cartomitos_reservar_limite(text) to service_role;
