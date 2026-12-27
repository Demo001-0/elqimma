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
