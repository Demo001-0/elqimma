-- شغّله مرة واحدة بعد 01-setup.sql
alter table public.students add column active boolean not null default true;
insert into public.students (id,full_name,phone,email)
  select id, raw_user_meta_data->>'full_name', raw_user_meta_data->>'phone', email from auth.users on conflict do nothing;

create table public.admins (id uuid primary key references auth.users on delete cascade);
alter table public.admins enable row level security;
create function public.is_admin() returns boolean language sql stable security definer set search_path = '' as
  $$ select exists(select 1 from public.admins where id = auth.uid()) $$;
create function public.is_active() returns boolean language sql stable security definer set search_path = '' as
  $$ select public.is_admin() or exists(select 1 from public.students where id = auth.uid() and active) $$;

create table public.opens (
  id bigint generated always as identity primary key,
  user_id uuid default auth.uid() references auth.users on delete cascade,
  book_id int references public.books on delete cascade,
  created_at timestamptz default now()
);
alter table public.opens enable row level security;
create policy "log own open" on public.opens for insert to authenticated with check (user_id = auth.uid() and public.is_active());
create policy "admin reads opens" on public.opens for select to authenticated using (public.is_admin());

drop policy "students read books" on public.books;
create policy "students read books" on public.books for select to authenticated using (public.is_active());
create policy "admin manages books" on public.books for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "read own or admin" on public.students for select to authenticated using (id = auth.uid() or public.is_admin());
create policy "admin updates students" on public.students for update to authenticated using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets (id,name,public) values ('covers','covers',true);
drop policy "students open pdfs" on storage.objects;
create policy "students open pdfs" on storage.objects for select to authenticated using (bucket_id = 'books' and public.is_active());
create policy "admin manages files" on storage.objects for all to authenticated
  using (bucket_id in ('books','covers') and public.is_admin()) with check (bucket_id in ('books','covers') and public.is_admin());

grant select, insert, update, delete on public.books to authenticated;
grant select, update on public.students to authenticated;
grant select, insert on public.opens to authenticated;
grant execute on function public.is_admin(), public.is_active() to authenticated;

-- غيّر الإيميل لإيميل الأستاذ (بعد ما يعمل حساب من المنصة)
insert into public.admins select id from auth.users where email = 'teacher@example.com';
