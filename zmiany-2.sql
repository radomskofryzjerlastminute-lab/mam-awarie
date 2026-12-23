-- Nowe hasło nadawane przez administratora i zgłaszanie złego numeru. Uruchomić raz, po powiadomienia.sql.
alter table public.fachowcy add column if not exists zgloszono timestamptz;

-- losowe hasło tymczasowe: wraca tylko raz do administratora, w bazie jest wyłącznie zaszyfrowane; stare logowania wygasają
create or replace function public.admin_haslo(p_id uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare z text := 'abcdefghjkmnpqrstuvwxyz23456789'; h text := ''; b bytea := extensions.gen_random_bytes(40); i int := 0; l text;
begin
  if not public.jestem_adminem() then raise exception 'Brak uprawnień'; end if;
  if exists (select 1 from public.admini where id = p_id) then raise exception 'To konto administratora. Hasło zmień po zalogowaniu.'; end if;
  while length(h) < 10 and i < 40 loop if get_byte(b, i) < 248 then h := h || substr(z, get_byte(b, i) % 31 + 1, 1); end if; i := i + 1; end loop;
  if length(h) < 10 then raise exception 'Spróbuj jeszcze raz'; end if;
  update auth.users set encrypted_password = extensions.crypt(h, extensions.gen_salt('bf', 10)), updated_at = now()
    where id = p_id and exists (select 1 from public.fachowcy f where f.id = p_id) returning split_part(email, '@', 1) into l;
  if l is null then raise exception 'Nie ma takiego fachowca'; end if;
  delete from auth.sessions where user_id = p_id;
  return jsonb_build_object('login', l, 'haslo', h);
end $$;

-- mieszkaniec zgłasza zły numer: najwyżej jedno otwarte zgłoszenie na wpis, bez danych zgłaszającego
create or replace function public.zglos_numer(p_telefon text) returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.fachowcy set zgloszono = now(), powiadomiono = null where telefon = p_telefon and status = 'ok' and zgloszono is null;
  if found then perform public.push_wezwij(); end if;
end $$;
create or replace function public.admin_sprawdzone(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
begin if not public.jestem_adminem() then raise exception 'Brak uprawnień'; end if; update public.fachowcy set zgloszono = null where id = p_id; end $$;

create or replace function public.push_pobierz() returns jsonb language plpgsql security definer set search_path = '' as $$
declare k jsonb; n int; a jsonb;
begin
  select jsonb_build_object('pub', pub, 'priv', priv) into k from public.push_klucze;
  if k is null then return null; end if;
  with z as (update public.fachowcy set powiadomiono = now() where (status = 'czeka' or zgloszono is not null) and powiadomiono is null and exists (select 1 from public.push_adresy) returning 1) select count(*) into n from z;
  select coalesce(jsonb_agg(p.endpoint), '[]') into a from public.push_adresy p join public.admini ad on ad.id = p.uid where n > 0 or p.probne;
  update public.push_adresy set probne = false where probne;
  return jsonb_build_object('klucze', k, 'adresy', a);
end $$;

revoke execute on function public.admin_haslo(uuid), public.zglos_numer(text), public.admin_sprawdzone(uuid) from public, anon, authenticated;
grant execute on function public.zglos_numer(text) to anon, authenticated;
grant execute on function public.admin_haslo(uuid), public.admin_sprawdzone(uuid) to authenticated;
