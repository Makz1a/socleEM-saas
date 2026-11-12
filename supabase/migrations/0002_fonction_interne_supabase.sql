-- La fonction rls_auto_enable est créée par Supabase quand l'option
-- « Enable automatic RLS » est cochée à la création du projet. Elle sert de
-- déclencheur interne : elle active les règles d'accès sur chaque nouvelle
-- table. Personne n'a à l'appeler par l'API, on retire donc ce droit aux
-- visiteurs et aux membres. Le déclencheur, lui, continue de fonctionner.

do $$
begin
  if exists (
    select 1
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'rls_auto_enable'
  ) then
    revoke all on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end
$$;
