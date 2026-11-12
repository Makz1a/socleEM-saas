-- Essais d'attaque du socle.
--
-- À lancer dans l'éditeur SQL de Supabase après chaque changement de la base.
-- Il faut au moins deux comptes. Rien n'est modifié : chaque essai se déroule
-- dans un bloc qui est annulé à la fin, y compris la suppression de compte.
--
-- Pendant les essais, le plus ancien compte (A) joue l'admin et tous les
-- autres jouent des membres. Le second compte (B) joue l'attaquant.
-- Chaque ligne du résultat doit porter le verdict « OK ».

drop table if exists pg_temp.essais_socle;
create temp table essais_socle (
  n int, essai text, attendu text, obtenu text, ok boolean
);

create or replace function pg_temp.essai(
  n int,
  libelle text,
  attendu text,          -- motif attendu (LIKE)
  qui text,              -- 'anon' ou 'authenticated'
  compte uuid,           -- le compte qui agit (null pour un visiteur)
  requete text,          -- une requête qui renvoie un seul texte
  verif text default null -- contrôle fait ensuite avec tous les droits
) returns void language plpgsql as $$
declare
  r text;
  v text;
  a uuid := (select id from auth.users order by created_at limit 1);
begin
  begin
    update public.profils
    set role = case when id = a then 'admin' else 'membre' end;

    perform set_config(
      'request.jwt.claims',
      json_build_object('sub', compte, 'role', qui)::text,
      true
    );
    execute format('set local role %I', qui);
    execute requete into r;

    if verif is not null then
      reset role;
      execute verif into v;
      r := coalesce(r, '') || ' ; ' || coalesce(v, '');
    end if;

    -- On annule tout ce que l'essai a fait, en gardant son résultat.
    raise exception using message = coalesce(r, 'fait'), errcode = 'ZZ001';
  exception when others then
    r := case when sqlstate = 'ZZ001' then sqlerrm else 'refus : ' || sqlerrm end;
  end;

  insert into essais_socle values (n, libelle, attendu, r, r like attendu);
end
$$;

do $$
declare
  a uuid;
  b uuid;
begin
  select id into a from auth.users order by created_at limit 1;
  select id into b from auth.users order by created_at offset 1 limit 1;
  if b is null then
    raise exception 'Il faut au moins deux comptes pour lancer ces essais.';
  end if;

  -- Un visiteur sans compte
  perform pg_temp.essai(1, 'Un visiteur lit les profils', 'refus : %', 'anon', null,
    'select count(*)::text || '' ligne(s) lue(s)'' from public.profils');
  perform pg_temp.essai(2, 'Un visiteur lit le journal', 'refus : %', 'anon', null,
    'select count(*)::text || '' ligne(s) lue(s)'' from public.journal');
  perform pg_temp.essai(3, 'Un visiteur demande la liste des comptes', 'refus : %', 'anon', null,
    'select count(*)::text || '' compte(s) lu(s)'' from public.liste_comptes()');
  perform pg_temp.essai(4, 'Un visiteur change un rôle', 'refus : %', 'anon', null,
    format('select ''fait'' from (select public.changer_role(%L, ''admin'')) x', b));

  -- Un membre contre un autre
  perform pg_temp.essai(5, 'Un membre lit le profil d''un autre', '0 ligne%', 'authenticated', b,
    format('select count(*)::text || '' ligne(s) lue(s)'' from public.profils where id = %L', a));
  perform pg_temp.essai(6, 'Un membre lit tous les profils', '1 ligne%', 'authenticated', b,
    'select count(*)::text || '' ligne(s) lue(s)'' from public.profils');
  perform pg_temp.essai(7, 'Un membre modifie le nom d''un autre', '0 ligne%', 'authenticated', b,
    format('with m as (update public.profils set nom = ''pirate'' where id = %L returning 1) select count(*)::text || '' ligne(s) modifiée(s)'' from m', a));
  perform pg_temp.essai(8, 'Un membre modifie son propre nom', '1 ligne%', 'authenticated', b,
    format('with m as (update public.profils set nom = ''essai'' where id = %L returning 1) select count(*)::text || '' ligne(s) modifiée(s)'' from m', b));
  perform pg_temp.essai(9, 'Un membre lit le journal d''un autre', '0 ligne%', 'authenticated', b,
    format('select count(*)::text || '' ligne(s) lue(s)'' from public.journal where compte = %L', a));
  perform pg_temp.essai(10, 'Un membre écrit dans le journal', 'refus : %', 'authenticated', b,
    format('with m as (insert into public.journal (compte, action) values (%L, ''faux'') returning 1) select count(*)::text || '' ligne(s) écrite(s)'' from m', b));
  perform pg_temp.essai(11, 'Un membre efface son journal', 'refus : %', 'authenticated', b,
    format('with m as (delete from public.journal where compte = %L returning 1) select count(*)::text || '' ligne(s) effacée(s)'' from m', b));
  perform pg_temp.essai(12, 'Un membre efface son profil', 'refus : %', 'authenticated', b,
    format('with m as (delete from public.profils where id = %L returning 1) select count(*)::text || '' ligne(s) effacée(s)'' from m', b));

  -- Se nommer admin
  perform pg_temp.essai(13, 'Un membre écrit « admin » dans sa ligne', 'refus : %', 'authenticated', b,
    format('with m as (update public.profils set role = ''admin'' where id = %L returning 1) select count(*)::text || '' ligne(s) modifiée(s)'' from m', b));
  perform pg_temp.essai(14, 'Un membre se nomme admin par la fonction', 'refus : %', 'authenticated', b,
    format('select ''fait'' from (select public.changer_role(%L, ''admin'')) x', b));
  perform pg_temp.essai(15, 'Un membre change le rôle d''un autre', 'refus : %', 'authenticated', b,
    format('select ''fait'' from (select public.changer_role(%L, ''membre'')) x', a));
  perform pg_temp.essai(16, 'Un membre demande la liste des comptes', 'refus : %', 'authenticated', b,
    'select count(*)::text || '' compte(s) lu(s)'' from public.liste_comptes()');

  -- Ce qu'un admin peut faire, et ce qui lui est refusé
  perform pg_temp.essai(17, 'Un admin lit la liste des comptes', '% compte(s) lu(s)', 'authenticated', a,
    'select count(*)::text || '' compte(s) lu(s)'' from public.liste_comptes()');
  perform pg_temp.essai(18, 'Un admin change son propre rôle', 'refus : %propre rôle%', 'authenticated', a,
    format('select ''fait'' from (select public.changer_role(%L, ''membre'')) x', a));
  perform pg_temp.essai(19, 'Un admin donne un rôle qui n''existe pas', 'refus : %rôle inconnu%', 'authenticated', a,
    format('select ''fait'' from (select public.changer_role(%L, ''roi'')) x', b));
  perform pg_temp.essai(20, 'Un admin écrit un rôle sans passer par la fonction', 'refus : %', 'authenticated', a,
    format('with m as (update public.profils set role = ''admin'' where id = %L returning 1) select count(*)::text || '' ligne(s) modifiée(s)'' from m', b));
  perform pg_temp.essai(21, 'Un admin nomme un autre compte admin', 'fait ; rôle admin, 2 ligne(s) de journal', 'authenticated', a,
    format('select ''fait'' from (select public.changer_role(%L, ''admin'')) x', b),
    format('select ''rôle '' || (select role from public.profils where id = %L) || '', '' || (select count(*) from public.journal where action in (''role_modifie'', ''role_attribue'') and cree_le >= now())::text || '' ligne(s) de journal''', b));

  -- Supprimer son compte
  perform pg_temp.essai(22, 'Le seul admin supprime son compte', 'refus : %dernier admin%', 'authenticated', a,
    'select ''fait'' from (select public.supprimer_mon_compte()) x');
  perform pg_temp.essai(23, 'Un membre supprime son compte', 'fait ; 0 compte, 0 profil, 0 ligne de journal', 'authenticated', b,
    'select ''fait'' from (select public.supprimer_mon_compte()) x',
    format('select (select count(*) from auth.users where id = %1$L)::text || '' compte, '' || (select count(*) from public.profils where id = %1$L)::text || '' profil, '' || (select count(*) from public.journal where compte = %1$L)::text || '' ligne de journal''', b));
end
$$;

select n, essai, obtenu, case when ok then 'OK' else 'ÉCHEC' end as verdict
from essais_socle
order by n;
