-- شغّله مرة واحدة في SQL Editor : آراء الطلاب مع المراجعة
create table public.reviews (
  id bigint generated always as identity primary key,
  user_id uuid not null unique default auth.uid() references auth.users on delete cascade,
  name text not null,
  body text not null check (char_length(trim(body)) between 10 and 400),
  rating smallint not null default 5 check (rating between 1 and 5),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);
alter table public.reviews enable row level security;
-- الاسم من بيانات التسجيل، وأي إرسال أو تعديل من الطالب بيرجع للمراجعة
create function public.review_guard() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' or not public.is_admin() then
    new.user_id := auth.uid();
    new.name := coalesce((select nullif(split_part(trim(full_name),' ',1),'') from public.students where id = auth.uid()), 'طالب');
    new.status := 'pending';
    new.created_at := now();
  end if;
  return new;
end $$;
create trigger review_guard before insert or update on public.reviews for each row execute function public.review_guard();

create policy "public reads approved" on public.reviews for select to anon, authenticated using (status = 'approved');
create policy "own or admin read" on public.reviews for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "student writes" on public.reviews for insert to authenticated
  with check (user_id = auth.uid() and public.is_active() and not coalesce((auth.jwt()->>'is_anonymous')::boolean, false));
create policy "own or admin update" on public.reviews for update to authenticated
  using (public.is_admin() or (user_id = auth.uid() and public.is_active()))
  with check (public.is_admin() or user_id = auth.uid());
create policy "admin deletes" on public.reviews for delete to authenticated using (public.is_admin());

revoke all on public.reviews from anon, authenticated;
grant select (id,name,body,rating,status,created_at) on public.reviews to anon;
grant select, delete on public.reviews to authenticated;
grant insert (body,rating), update (body,rating,status) on public.reviews to authenticated;
