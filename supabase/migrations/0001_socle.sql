-- Socle : profils, rôles et journal d'activité.
--
-- Principes :
--   1. Fermé par défaut. Aucun droit pour un visiteur (anon). Un membre
--      (authenticated) ne reçoit que les droits écrits ici, un par un.
--   2. Le rôle ne se change jamais depuis le site ni depuis l'API en écrivant
--      dans la table : seule la fonction changer_role le fait, pour un admin,
--      et jamais sur son propre compte.
--   3. Le journal n'est écrit que par la base elle-même (déclencheurs et
--      fonctions). Personne ne peut y ajouter ou y effacer une ligne.

-- Schéma non exposé par l'API : fonctions internes des déclencheurs.
create schema if not exists prive;
revoke all on schema prive from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.profils (
  id uuid primary key references auth.users (id) on delete cascade,
  nom text not null default '' check (char_length(nom) <= 60),
  -- Pour ajouter un rôle : l'ajouter à cette liste, et à lib/site.ts.
  role text not null default 'membre' check (role in ('membre', 'admin')),
  cree_le timestamptz not null default now()
);
comment on table public.profils is 'Une ligne par compte : nom affiché et rôle.';

create table public.journal (
  id bigint generated always as identity primary key,
  compte uuid not null references auth.users (id) on delete cascade,
  action text not null check (char_length(action) <= 60),
  detail jsonb not null default '{}'::jsonb,
  cree_le timestamptz not null default now()
);
comment on table public.journal is 'Événements d''un compte, écrits par la base seulement.';
create index journal_compte_cree_le_idx on public.journal (compte, cree_le desc);

-- ---------------------------------------------------------------------------
-- Droits et règles d'accès
-- ---------------------------------------------------------------------------

alter table public.profils enable row level security;
alter table public.journal enable row level security;

revoke all on table public.profils from public, anon, authenticated;
revoke all on table public.journal from public, anon, authenticated;

-- Un membre lit sa ligne et ne peut modifier que son nom.
grant select on table public.profils to authenticated;
grant update (nom) on table public.profils to authenticated;
-- Un membre lit ses propres événements.
grant select on table public.journal to authenticated;

create policy profils_lire_le_sien on public.profils
  for select to authenticated
  using (id = (select auth.uid()));

create policy profils_modifier_le_sien on public.profils
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy journal_lire_le_sien on public.journal
  for select to authenticated
  using (compte = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Déclencheurs : le profil et le journal se remplissent tout seuls
-- ---------------------------------------------------------------------------

create function prive.sur_nouveau_compte() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profils (id, nom)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'name', ''), 60))
  on conflict (id) do nothing;
  insert into public.journal (compte, action) values (new.id, 'compte_cree');
  return new;
end
$$;

create trigger socle_nouveau_compte
  after insert on auth.users
  for each row execute function prive.sur_nouveau_compte();

create function prive.sur_compte_modifie() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.last_sign_in_at is not null
     and new.last_sign_in_at is distinct from old.last_sign_in_at then
    insert into public.journal (compte, action) values (new.id, 'connexion');
  end if;
  if coalesce(old.encrypted_password, '') <> ''
     and new.encrypted_password is distinct from old.encrypted_password then
    insert into public.journal (compte, action) values (new.id, 'mot_de_passe_modifie');
  end if;
  if new.email is distinct from old.email then
    insert into public.journal (compte, action) values (new.id, 'email_modifie');
  end if;
  return new;
exception when others then
  -- Le journal ne doit jamais empêcher une connexion.
  raise log 'socle : journal non écrit pour le compte % (%)', new.id, sqlerrm;
  return new;
end
$$;

create trigger socle_compte_modifie
  after update on auth.users
  for each row execute function prive.sur_compte_modifie();

create function prive.sur_profil_modifie() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.nom is distinct from old.nom then
    insert into public.journal (compte, action) values (new.id, 'nom_modifie');
  end if;
  return new;
end
$$;

create trigger socle_profil_modifie
  after update on public.profils
  for each row execute function prive.sur_profil_modifie();

revoke all on function prive.sur_nouveau_compte() from public, anon, authenticated;
revoke all on function prive.sur_compte_modifie() from public, anon, authenticated;
revoke all on function prive.sur_profil_modifie() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Fonctions appelées par le site (elles revérifient tout elles-mêmes)
-- ---------------------------------------------------------------------------

-- La liste des comptes, pour un admin seulement.
create function public.liste_comptes()
returns table (
  id uuid,
  email text,
  nom text,
  role text,
  cree_le timestamptz,
  derniere_connexion timestamptz
)
language plpgsql stable security definer set search_path = ''
as $$
declare
  moi uuid := (select auth.uid());
begin
  if moi is null or not exists (
    select 1 from public.profils p where p.id = moi and p.role = 'admin'
  ) then
    raise exception 'réservé aux admins' using errcode = '42501';
  end if;

  return query
    select p.id, u.email::text, p.nom, p.role, p.cree_le, u.last_sign_in_at
    from public.profils p
    join auth.users u on u.id = p.id
    order by p.cree_le
    limit 500;
end
$$;

-- Changer le rôle d'un autre compte. Personne ne change son propre rôle.
create function public.changer_role(cible uuid, nouveau_role text) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  moi uuid := (select auth.uid());
begin
  if moi is null or not exists (
    select 1 from public.profils p where p.id = moi and p.role = 'admin'
  ) then
    raise exception 'réservé aux admins' using errcode = '42501';
  end if;
  if cible is null or cible = moi then
    raise exception 'personne ne change son propre rôle' using errcode = '42501';
  end if;
  if not exists (select 1 from public.profils p where p.id = cible) then
    raise exception 'compte introuvable' using errcode = 'P0002';
  end if;

  begin
    update public.profils p set role = nouveau_role
    where p.id = cible and p.role is distinct from nouveau_role;
  exception when check_violation or not_null_violation then
    raise exception 'rôle inconnu' using errcode = '22023';
  end;

  if found then
    insert into public.journal (compte, action, detail)
    values (cible, 'role_modifie', jsonb_build_object('role', nouveau_role));
    insert into public.journal (compte, action, detail)
    values (moi, 'role_attribue', jsonb_build_object('role', nouveau_role, 'compte', cible));
  end if;
end
$$;

-- Supprimer son propre compte. Le dernier admin ne peut pas partir.
create function public.supprimer_mon_compte() returns void
language plpgsql security definer set search_path = ''
as $$
declare
  moi uuid := (select auth.uid());
begin
  if moi is null then
    raise exception 'connexion requise' using errcode = '42501';
  end if;
  if exists (select 1 from public.profils p where p.id = moi and p.role = 'admin')
     and (select count(*) from public.profils p where p.role = 'admin') = 1 then
    raise exception 'le dernier admin ne peut pas supprimer son compte'
      using errcode = '42501';
  end if;

  delete from auth.users u where u.id = moi;
end
$$;

revoke all on function public.liste_comptes() from public, anon;
revoke all on function public.changer_role(uuid, text) from public, anon;
revoke all on function public.supprimer_mon_compte() from public, anon;
grant execute on function public.liste_comptes() to authenticated;
grant execute on function public.changer_role(uuid, text) to authenticated;
grant execute on function public.supprimer_mon_compte() to authenticated;

-- ---------------------------------------------------------------------------
-- Comptes créés avant cette migration
-- ---------------------------------------------------------------------------

insert into public.profils (id, nom, cree_le)
select u.id, left(coalesce(u.raw_user_meta_data ->> 'name', ''), 60), u.created_at
from auth.users u
on conflict (id) do nothing;

insert into public.journal (compte, action, cree_le)
select u.id, 'compte_cree', u.created_at
from auth.users u
where not exists (
  select 1 from public.journal j where j.compte = u.id and j.action = 'compte_cree'
);
