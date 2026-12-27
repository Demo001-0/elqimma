-- شغّله مرة واحدة بعد 02-dashboard.sql : الطلاب يشوفوا صور الصفحات بس، مش ملف PDF
alter table public.books add column pages int not null default 0;
insert into storage.buckets (id,name,public) values ('pages','pages',false);
drop policy "students open pdfs" on storage.objects;
create policy "students read pages" on storage.objects for select to authenticated using (bucket_id = 'pages' and public.is_active());
drop policy "admin manages files" on storage.objects;
create policy "admin manages files" on storage.objects for all to authenticated
  using (bucket_id in ('books','covers','pages') and public.is_admin())
  with check (bucket_id in ('books','covers','pages') and public.is_admin());
