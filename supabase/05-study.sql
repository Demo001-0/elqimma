-- شغّله مرة واحدة بعد 03-protect.sql : علامات وملاحظات كل طالب وآخر صفحة وصلها
create table public.study (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  book_id int not null references public.books on delete cascade,
  page int not null default 1,
  marks jsonb not null default '{}',
  updated_at timestamptz not null default now(),
  primary key (user_id, book_id)
);
alter table public.study enable row level security;
create policy "own study" on public.study for all to authenticated
  using (user_id = auth.uid() and public.is_active())
  with check (user_id = auth.uid() and public.is_active());
grant select, insert, update on public.study to authenticated;
