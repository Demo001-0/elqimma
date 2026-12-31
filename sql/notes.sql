-- شغّل الملف ده مرة واحدة في Supabase > SQL Editor
do $$
declare t text;
begin
  -- نوع book_id لازم يطابق books.id
  select format_type(atttypid, atttypmod) into t from pg_attribute
  where attrelid = 'public.books'::regclass and attname = 'id';
  execute format('create table if not exists public.student_notes (
    id bigint generated always as identity primary key,
    user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
    book_id %s not null references public.books(id) on delete cascade,
    page int not null check (page > 0),
    body text not null check (char_length(body) between 1 and 1000),
    created_at timestamptz not null default now())', t);
end $$;

-- أعمدة المزامنة: مكان النجمة، ورقم الملاحظة على جهاز الطالب
alter table public.student_notes
  add column if not exists x int check (x between 0 and 1000),
  add column if not exists y int check (y between 0 and 1000),
  add column if not exists client_id text not null default gen_random_uuid()::text;
create unique index if not exists student_notes_client on public.student_notes (user_id, client_id);

create index if not exists student_notes_user on public.student_notes (user_id, book_id);
alter table public.student_notes enable row level security;
drop policy if exists "own notes" on public.student_notes;
create policy "own notes" on public.student_notes for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
grant select, insert, update, delete on public.student_notes to authenticated;

-- نسخ الملاحظات القديمة (القديم بيفضل مكانه)
insert into public.student_notes (user_id, book_id, page, body)
select s.user_id, s.book_id, case when m.key ~ '^\d+$' then m.key::int end, left(trim(m.value), 1000)
from public.study s
cross join lateral jsonb_each_text(coalesce(s.marks::jsonb, '{}'::jsonb)) m
where m.key ~ '^[1-9]\d*$' and trim(coalesce(m.value, '')) <> ''
  and not exists (select 1 from public.student_notes n
    where n.user_id = s.user_id and n.book_id = s.book_id and n.body = left(trim(m.value), 1000)
      and n.page = case when m.key ~ '^\d+$' then m.key::int end);
