-- Consulta de leitura para o SQL Editor do Supabase.
select
  c.relname as tabela,
  c.relrowsecurity as rls_ativo,
  r.rolname as papel,
  has_table_privilege(r.oid, c.oid, 'SELECT') as pode_ler,
  has_any_column_privilege(r.oid, c.oid, 'INSERT') as pode_inserir,
  has_any_column_privilege(r.oid, c.oid, 'UPDATE') as pode_atualizar,
  has_table_privilege(r.oid, c.oid, 'DELETE') as pode_excluir,
  has_table_privilege(r.oid, c.oid, 'TRUNCATE') as pode_truncar
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
cross join pg_roles r
where n.nspname = 'public'
  and c.relkind in ('r', 'p')
  and r.rolname in ('anon', 'authenticated')
order by c.relname, r.rolname;

select tablename, policyname, permissive, roles, cmd, qual, with_check
from pg_policies
where schemaname = 'public'
order by tablename, policyname;
