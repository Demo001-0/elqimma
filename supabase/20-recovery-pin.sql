-- شغّله مرة واحدة: الطالب يغيّر كلمة المرور من الموقع برقم سري من 6 أرقام
create table if not exists public.recovery (
  user_id uuid primary key references auth.users on delete cascade,
  pin_hash text not null, fails int not null default 0, locked_until timestamptz
);
alter table public.recovery enable row level security;   -- من غير policy: محدش يقراه
revoke all on public.recovery from public, anon, authenticated;

create or replace function public.set_recovery_pin(p_pin text) returns void
language plpgsql security definer set search_path = '' as $$
declare v text := translate(p_pin, '٠١٢٣٤٥٦٧٨٩', '0123456789');
begin
  if auth.uid() is null or exists (select 1 from public.admins where id = auth.uid()) then raise exception 'not allowed'; end if;
  if v is null or v !~ '^[0-9]{6}$' or v ~ '^(.)\1{5}$' or v in ('123456', '654321') then raise exception 'weak pin'; end if;
  insert into public.recovery (user_id, pin_hash) values (auth.uid(), extensions.crypt(v, extensions.gen_salt('bf')))
    on conflict (user_id) do update set pin_hash = excluded.pin_hash, fails = 0, locked_until = null;
end $$;

-- 5 محاولات غلط تقفل الحساب ده من الطريقة دي يوم كامل. الأستاذ مستثنى
create or replace function public.reset_with_pin(p_email text, p_pin text, p_password text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare r public.recovery;
begin
  if p_password is null or length(p_password) < 8 then return false; end if;
  select x.* into r from public.recovery x join auth.users u on u.id = x.user_id
    where lower(u.email) = lower(trim(p_email)) and not exists (select 1 from public.admins a where a.id = u.id)
    for update of x;
  if r.user_id is null or r.locked_until > now() then return false; end if;
  if extensions.crypt(translate(coalesce(p_pin, ''), '٠١٢٣٤٥٦٧٨٩', '0123456789'), r.pin_hash) <> r.pin_hash then
    update public.recovery set fails = case when fails >= 4 then 0 else fails + 1 end,
      locked_until = case when fails >= 4 then now() + interval '1 day' end where user_id = r.user_id;
    return false;
  end if;
  update auth.users set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf')), updated_at = now() where id = r.user_id;
  update public.recovery set fails = 0, locked_until = null where user_id = r.user_id;
  delete from auth.sessions where user_id = r.user_id;
  return true;
end $$;
revoke all on function public.set_recovery_pin(text), public.reset_with_pin(text, text, text) from public, anon, authenticated;
grant execute on function public.set_recovery_pin(text) to authenticated;
grant execute on function public.reset_with_pin(text, text, text) to anon, authenticated;
