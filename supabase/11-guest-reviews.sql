-- شغّله مرة واحدة في SQL Editor (بعد 10-reviews.sql): أي حد يقدر يكتب رأيه من غير تسجيل
alter table public.reviews alter column user_id drop not null;

create or replace function public.review_guard() returns trigger language plpgsql security definer set search_path = '' as $$
declare guest boolean := auth.uid() is null or coalesce((auth.jwt()->>'is_anonymous')::boolean, false);
begin
  if tg_op = 'INSERT' or not public.is_admin() then
    if guest then
      -- حد أقصى للآراء المعلّقة من الزوار علشان محدش يغرق الجدول
      if (select count(*) from public.reviews where user_id is null and status = 'pending') >= 100 then
        raise exception 'too many pending reviews';
      end if;
      new.user_id := null;
      new.name := coalesce(nullif(left(trim(new.name), 30), ''), 'زائر');
    else
      new.user_id := auth.uid();
      new.name := coalesce((select nullif(split_part(trim(full_name),' ',1),'') from public.students where id = auth.uid()), 'طالب');
    end if;
    new.status := 'pending';
    new.created_at := now();
  end if;
  return new;
end $$;

drop policy if exists "guest writes" on public.reviews;
create policy "guest writes" on public.reviews for insert to anon, authenticated
  with check (user_id is null and status = 'pending');
grant insert (name, body, rating) on public.reviews to anon, authenticated;
