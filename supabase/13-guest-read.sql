-- شغّله مرة واحدة: الزائر من غير حساب يشوف الكتب من غير ما يقراها
grant select on public.books to anon;
drop policy if exists "guests read books" on public.books;
create policy "guests read books" on public.books for select to anon using (true);
