-- النقاط والسلسلة والشارات. شغّله مرة واحدة (بعد 05-study.sql)
create table if not exists public.page_reads (
  user_id uuid not null references auth.users on delete cascade,
  book_id int not null references public.books on delete cascade,
  page int not null, day date not null,
  primary key (user_id, book_id, page)
);
create table if not exists public.game_days (
  user_id uuid not null references auth.users on delete cascade,
  day date not null, primary key (user_id, day)
);
create table if not exists public.game_last (
  user_id uuid primary key references auth.users on delete cascade, at timestamptz not null
);
-- مفيش وصول مباشر للجداول: الكتابة والقراءة من الدالتين بس
alter table public.page_reads enable row level security;
alter table public.game_days enable row level security;
alter table public.game_last enable row level security;
revoke all on public.page_reads, public.game_days, public.game_last from anon, authenticated;

create or replace function public.read_page(p_book int, p_page int) returns boolean
language plpgsql security definer set search_path = '' as $$
declare today date := (now() at time zone 'Africa/Cairo')::date; n int;
begin
  if auth.uid() is null or not public.is_active() then return false; end if;
  if not exists (select 1 from public.books where id = p_book and p_page between 1 and pages) then return false; end if;
  -- صفحة واحدة كل 25 ثانية على الأكثر
  insert into public.game_last as g values (auth.uid(), now())
    on conflict (user_id) do update set at = now() where g.at < now() - interval '25 seconds';
  get diagnostics n = row_count;
  if n = 0 then return false; end if;
  insert into public.game_days values (auth.uid(), today) on conflict do nothing;
  insert into public.page_reads values (auth.uid(), p_book, p_page, today) on conflict do nothing;
  get diagnostics n = row_count;
  return n > 0;
end $$;

create or replace function public.my_game() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  today date := (now() at time zone 'Africa/Cairo')::date;
  d date; prev date; rest date; run int := 0; best int := 0; days int := 0; pages int;
begin
  for d in select g.day from public.game_days g where g.user_id = auth.uid() order by g.day loop
    days := days + 1;
    if d - prev = 1 then run := run + 1;
    elsif d - prev = 2 and (rest is null or d - rest >= 7) then run := run + 1; rest := d;   -- يوم راحة في الأسبوع
    else run := 1; rest := null;
    end if;
    best := greatest(best, run); prev := d;
  end loop;
  if prev is null or today - prev > 2 or (today - prev = 2 and today - rest < 7) then run := 0; end if;
  select count(*) into pages from public.page_reads r where r.user_id = auth.uid();
  return jsonb_build_object(
    'points', pages * 10 + days * 20, 'pages', pages, 'streak', run, 'best', best,
    'week', (select count(*) from public.page_reads r where r.user_id = auth.uid() and r.day > today - 7),
    'finished', (select count(*) from public.books b where b.pages > 0 and
      (select count(*) from public.page_reads r where r.user_id = auth.uid() and r.book_id = b.id) >= b.pages * 0.9),
    'notes', exists (select 1 from public.study s where s.user_id = auth.uid() and s.marks - 'stop' <> '{}'::jsonb));
end $$;
revoke all on function public.read_page(int,int), public.my_game() from public, anon;
grant execute on function public.read_page(int,int), public.my_game() to authenticated;
