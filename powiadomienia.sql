-- Powiadomienia dla administratora o nowym wpisie. Uruchomić raz, po baza.sql.
-- Powiadomienie nie zawiera żadnych danych fachowca. Klucze wytwarza sama funkcja „powiadom” i trzyma je tylko w bazie.
create extension if not exists pg_net;
create table public.push_klucze (id int primary key default 1 check (id = 1), pub text not null, priv jsonb not null);
create table public.push_adresy (endpoint text primary key, uid uuid not null references auth.users(id) on delete cascade, probne boolean not null default true, utworzono timestamptz not null default now());
alter table public.push_klucze enable row level security;
alter table public.push_adresy enable row level security;
revoke all on public.push_klucze, public.push_adresy from anon, authenticated;
alter table public.fachowcy add column powiadomiono timestamptz;

create function public.push_wezwij() returns void language plpgsql security definer set search_path = '' as $$
begin perform net.http_post(url := 'https://xgwrzpciknskbmhgnnoz.supabase.co/functions/v1/powiadom', body := '{}'::jsonb);
exception when others then null; end $$; -- kłopot z powiadomieniem nigdy nie blokuje zapisu wpisu

create function public.push_przed() returns trigger language plpgsql security definer set search_path = '' as $$
begin if new.status = 'czeka' and (tg_op = 'INSERT' or old.status <> 'czeka') then new.powiadomiono := null; end if; return new; end $$;
create function public.push_po() returns trigger language plpgsql security definer set search_path = '' as $$
begin if new.status = 'czeka' and new.powiadomiono is null then perform public.push_wezwij(); end if; return null; end $$;
create trigger push_przed before insert or update on public.fachowcy for each row execute function public.push_przed();
create trigger push_po after insert or update of status on public.fachowcy for each row execute function public.push_po();

create function public.push_klucz() returns text language plpgsql stable security definer set search_path = '' as $$
begin if not public.jestem_adminem() then raise exception 'Brak uprawnień'; end if; return (select pub from public.push_klucze); end $$;

create function public.push_zapisz(p_endpoint text) returns void language plpgsql security definer set search_path = '' as $$
begin if not public.jestem_adminem() then raise exception 'Brak uprawnień'; end if;
  if p_endpoint !~ '^https://([a-z0-9-]+\.)*(googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)/' or length(p_endpoint) > 1000 then raise exception 'Zły adres powiadomień'; end if;
  insert into public.push_adresy (endpoint, uid) values (p_endpoint, auth.uid()) on conflict (endpoint) do update set uid = excluded.uid, probne = true;
  perform public.push_wezwij(); end $$;

create function public.push_usun(p_endpoint text) returns void language sql security definer set search_path = '' as
$$ delete from public.push_adresy where endpoint = p_endpoint and uid = (select auth.uid()) $$;

-- tylko dla funkcji „powiadom”
create function public.push_ustaw_klucze(p_pub text, p_priv jsonb) returns void language sql security definer set search_path = '' as
$$ insert into public.push_klucze (pub, priv) values (p_pub, p_priv) on conflict (id) do nothing $$;
create function public.push_pobierz() returns jsonb language plpgsql security definer set search_path = '' as $$
declare k jsonb; n int; a jsonb;
begin
  select jsonb_build_object('pub', pub, 'priv', priv) into k from public.push_klucze;
  if k is null then return null; end if;
  with z as (update public.fachowcy set powiadomiono = now() where status = 'czeka' and powiadomiono is null and exists (select 1 from public.push_adresy) returning 1) select count(*) into n from z;
  select coalesce(jsonb_agg(p.endpoint), '[]') into a from public.push_adresy p join public.admini ad on ad.id = p.uid where n > 0 or p.probne;
  update public.push_adresy set probne = false where probne;
  return jsonb_build_object('klucze', k, 'adresy', a);
end $$;
create function public.push_martwy(p_endpoint text) returns void language sql security definer set search_path = '' as
$$ delete from public.push_adresy where endpoint = p_endpoint $$;

revoke execute on function public.push_wezwij(), public.push_przed(), public.push_po(), public.push_klucz(), public.push_zapisz(text), public.push_usun(text), public.push_ustaw_klucze(text,jsonb), public.push_pobierz(), public.push_martwy(text) from public, anon, authenticated;
grant execute on function public.push_klucz(), public.push_zapisz(text), public.push_usun(text) to authenticated;
grant execute on function public.push_ustaw_klucze(text,jsonb), public.push_pobierz(), public.push_martwy(text) to service_role;
