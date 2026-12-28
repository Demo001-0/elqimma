-- شغّله مرة واحدة: الأستاذ يغيّر باسورد طالب من لوحة التحكم، من غير إيميل
create or replace function public.admin_set_password(p_user uuid, p_password text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  if p_password is null or length(p_password) < 8 then raise exception 'password too short'; end if;
  if exists (select 1 from public.admins where id = p_user) then raise exception 'not allowed'; end if;
  update auth.users set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf')), updated_at = now() where id = p_user;
  delete from auth.sessions where user_id = p_user;   -- يخرّج الأجهزة القديمة
end $$;
revoke all on function public.admin_set_password(uuid, text) from public, anon;
grant execute on function public.admin_set_password(uuid, text) to authenticated;
