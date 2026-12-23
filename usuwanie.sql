-- Administrator usuwa fachowca: wpis razem z kontem. Konto administratora zostaje, znika tylko jego wpis.
create or replace function public.admin_usun(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
begin if not public.jestem_adminem() then raise exception 'Brak uprawnień'; end if;
  if exists (select 1 from public.admini where id = p_id) then delete from public.fachowcy where id = p_id;
  else delete from auth.users where id = p_id and exists (select 1 from public.fachowcy f where f.id = p_id); end if; end $$;
revoke execute on function public.admin_usun(uuid) from public, anon, authenticated;
grant execute on function public.admin_usun(uuid) to authenticated;
