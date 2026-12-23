-- „Mam awarię!” – baza fachowców. Uruchomić raz w nowym projekcie Supabase (SQL Editor).
-- W Authentication wyłączyć potwierdzanie e-mail (loginy są techniczne).
create table public.fachowcy (
  id uuid primary key references auth.users(id) on delete cascade,
  nazwa text not null, telefon text not null, branze text[] not null, zasieg text not null default '',
  godziny text not null default '', opis text not null default '',
  noc boolean not null default false, aktywny boolean not null default true,
  status text not null default 'czeka' check (status in ('czeka','ok','odrzucony')),
  zgoda_at timestamptz not null default now(), utworzono timestamptz not null default now(), zmieniono timestamptz not null default now()
);
create table public.admini (id uuid primary key references auth.users(id) on delete cascade);
alter table public.fachowcy enable row level security;
alter table public.admini enable row level security;
-- brak zasad (policies): do tabel nikt nie sięga wprost, tylko przez funkcje poniżej
revoke all on public.fachowcy, public.admini from anon, authenticated;

create function public.jestem_adminem() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.admini where id = (select auth.uid())) $$;

create function public.lista_fachowcow() returns table (nazwa text, telefon text, branze text[], zasieg text, godziny text, opis text, noc boolean)
language sql stable security definer set search_path = '' as
$$ select nazwa, telefon, branze, zasieg, godziny, opis, noc from public.fachowcy where status = 'ok' and aktywny order by noc desc, nazwa $$;

create function public.moj_wpis() returns setof public.fachowcy language sql stable security definer set search_path = '' as
$$ select * from public.fachowcy where id = (select auth.uid()) $$;

-- zapis własnego wpisu; zmiana nazwy, telefonu, branży albo opisu wymaga ponownego zatwierdzenia
create function public.zapisz_wpis(p_nazwa text, p_telefon text, p_branze text[], p_zasieg text, p_godziny text, p_opis text, p_noc boolean, p_zgoda boolean)
returns text language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); t text := regexp_replace(coalesce(p_telefon,''), '\D', '', 'g'); s text;
begin
  if u is null then raise exception 'Zaloguj się'; end if;
  if p_zgoda is not true then raise exception 'Potrzebna jest zgoda'; end if;
  if length(t) = 11 and left(t,2) = '48' then t := substr(t,3); end if;
  if t !~ '^[1-9][0-9]{8}$' then raise exception 'Podaj telefon: 9 cyfr'; end if;
  if length(btrim(coalesce(p_nazwa,''))) not between 3 and 60 then raise exception 'Podaj nazwę (3–60 znaków)'; end if;
  if coalesce(cardinality(p_branze),0) not between 1 and 5 or not p_branze <@ array['hydraulik','elektryk','slusarz','piece','kominiarz','dekarz','szklarz','agd','zlota'] then raise exception 'Wybierz od 1 do 5 branż'; end if;
  if length(coalesce(p_zasieg,'')) > 80 or length(coalesce(p_godziny,'')) > 60 or length(coalesce(p_opis,'')) > 200 then raise exception 'Tekst jest za długi'; end if;
  insert into public.fachowcy as f (id, nazwa, telefon, branze, zasieg, godziny, opis, noc)
  values (u, btrim(p_nazwa), t, p_branze, btrim(coalesce(p_zasieg,'')), btrim(coalesce(p_godziny,'')), btrim(coalesce(p_opis,'')), coalesce(p_noc,false))
  on conflict (id) do update set
    status = case when f.status = 'ok' and f.nazwa = excluded.nazwa and f.telefon = excluded.telefon and f.branze = excluded.branze and f.opis = excluded.opis and f.zasieg = excluded.zasieg and f.godziny = excluded.godziny then 'ok' else 'czeka' end,
    nazwa = excluded.nazwa, telefon = excluded.telefon, branze = excluded.branze, zasieg = excluded.zasieg, godziny = excluded.godziny, opis = excluded.opis, noc = excluded.noc, zmieniono = now()
  returning status into s;
  return s;
end $$;

create function public.ustaw_aktywny(p boolean) returns void language sql security definer set search_path = '' as
$$ update public.fachowcy set aktywny = coalesce(p, false), zmieniono = now() where id = (select auth.uid()) $$;

create function public.usun_konto() returns void language sql security definer set search_path = '' as
$$ delete from auth.users where id = (select auth.uid()) $$;

create function public.admin_lista() returns setof public.fachowcy language plpgsql stable security definer set search_path = '' as $$
begin if not public.jestem_adminem() then raise exception 'Brak uprawnień'; end if;
  return query select * from public.fachowcy order by (status = 'czeka') desc, zmieniono desc; end $$;

-- p_zmieniono: zatwierdza się dokładnie tę wersję wpisu, którą widać na ekranie
create function public.admin_status(p_id uuid, p_status text, p_zmieniono timestamptz) returns void language plpgsql security definer set search_path = '' as $$
begin if not public.jestem_adminem() then raise exception 'Brak uprawnień'; end if;
  if p_status not in ('ok','odrzucony','czeka') then raise exception 'Zły status'; end if;
  update public.fachowcy set status = p_status where id = p_id and zmieniono = p_zmieniono;
  if not found then raise exception 'Wpis się zmienił. Odśwież listę'; end if; end $$;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.lista_fachowcow() to anon, authenticated;
grant execute on function public.jestem_adminem(), public.moj_wpis(), public.zapisz_wpis(text,text,text[],text,text,text,boolean,boolean), public.ustaw_aktywny(boolean), public.usun_konto(), public.admin_lista(), public.admin_status(uuid,text,timestamptz) to authenticated;
-- administrator: po założeniu własnego konta w aplikacji: insert into public.admini select id from auth.users where email = 'LOGIN@fachowcy.radomskolastminute.pl';
