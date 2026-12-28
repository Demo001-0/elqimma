-- شغّله مرة واحدة: المواد الأزهرية اللي ظاهرة في الرئيسية ومش في ملفات قاعدة البيانات
insert into public.books (title,color,cover,file_path)
select * from (values
  ('النحو','#c9975a','assets/nahw.webp','nahw.pdf'),
  ('الصرف','#4fae9f','assets/sarf.webp','sarf.pdf'),
  ('البلاغة','#c08a5a','assets/balagha.webp','balagha.pdf'),
  ('الأدب والنصوص','#6f9fd0','assets/adab.webp','adab.pdf')
) as n(title,color,cover,file_path)
where not exists (select 1 from public.books b where b.title = n.title);
