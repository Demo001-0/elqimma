-- كل حاجة مرة واحدة: لمشروع Supabase جديد. انسخ الملف كله في SQL Editor واضغط Run.

-- ===== 01-setup =====
-- شغّل الملف كله مرة واحدة في SQL Editor
create table public.books (
  id int generated always as identity primary key,
  title text not null, color text not null, cover text not null, file_path text not null
);
alter table public.books enable row level security;
create policy "students read books" on public.books for select to authenticated using (true);

insert into public.books (title,color,cover,file_path) values
('اللغة الإنجليزية','#5fc3a0','assets/english.webp','english.pdf'),
('الجغرافيا','#d2ae7c','assets/geography.webp','geography.pdf'),
('الأحياء','#a35fe0','assets/biology.webp','biology.pdf'),
('التاريخ','#c98a45','assets/history.webp','history.pdf'),
('الفيزياء','#4fc0c8','assets/physics.webp','physics.pdf'),
('الكيمياء','#7fbf6a','assets/chemistry.webp','chemistry.pdf');

-- مكان ملفات الـ PDF (خاص، مش متاح للعامة)
insert into storage.buckets (id,name,public) values ('books','books',false);
create policy "students open pdfs" on storage.objects for select to authenticated using (bucket_id = 'books');

-- جدول بيانات الطلاب علشان الأستاذ يشوفهم
create table public.students (
  id uuid primary key references auth.users on delete cascade,
  full_name text, phone text, email text, created_at timestamptz default now()
);
alter table public.students enable row level security;  -- محدش يقراه غير من لوحة التحكم
create function public.add_student() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.students (id,full_name,phone,email)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'phone', new.email);
  return new;
end $$;
create trigger on_signup after insert on auth.users for each row execute function public.add_student();


-- ===== 04-new-books =====
-- شغّله مرة واحدة: بيضيف الكتب الجديدة
insert into public.books (title,color,cover,file_path) values
('اللغة العربية','#c99a5b','assets/arabic.webp','arabic.pdf'),
('التفسير','#74abd9','assets/tafsir.webp','tafsir.pdf'),
('التوحيد','#d98cae','assets/tawhid.webp','tawhid.pdf'),
('الحديث','#d6b27e','assets/hadith.webp','hadith.pdf'),
('الفقه الشافعي','#7cc487','assets/fiqh.webp','fiqh.pdf'),
('الميراث','#62c2bd','assets/mirath.webp','mirath.pdf');


-- ===== 02-dashboard =====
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


-- ===== 03-protect =====
-- شغّله مرة واحدة بعد 02-dashboard.sql : الطلاب يشوفوا صور الصفحات بس، مش ملف PDF
alter table public.books add column pages int not null default 0;
insert into storage.buckets (id,name,public) values ('pages','pages',false);
drop policy "students open pdfs" on storage.objects;
create policy "students read pages" on storage.objects for select to authenticated using (bucket_id = 'pages' and public.is_active());
drop policy "admin manages files" on storage.objects;
create policy "admin manages files" on storage.objects for all to authenticated
  using (bucket_id in ('books','covers','pages') and public.is_admin())
  with check (bucket_id in ('books','covers','pages') and public.is_admin());


-- ===== 05-study =====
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
