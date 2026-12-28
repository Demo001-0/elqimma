-- شغّل الملف ده مرة واحدة في Supabase > SQL Editor
do $$
declare t text;
begin
  select format_type(atttypid, atttypmod) into t from pg_attribute
  where attrelid = 'public.books'::regclass and attname = 'id';
  execute format('create table if not exists public.book_ratings (
    user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
    book_id %s not null references public.books(id) on delete cascade,
    stars int not null check (stars between 1 and 5),
    primary key (user_id, book_id))', t);
end $$;

alter table public.book_ratings enable row level security;
drop policy if exists "own ratings" on public.book_ratings;
create policy "own ratings" on public.book_ratings for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
grant select, insert, update on public.book_ratings to authenticated;

-- المتوسط والعدد بس، من غير ما يبان مين قيّم بكام
create or replace function public.book_ratings_summary()
returns table (book_id text, average numeric, total bigint)
language sql stable security definer set search_path = ''
as $$ select r.book_id::text, round(avg(r.stars), 1), count(*) from public.book_ratings r group by r.book_id $$;
revoke all on function public.book_ratings_summary() from public;
grant execute on function public.book_ratings_summary() to anon, authenticated;
