-- شغّله مرة واحدة: الزائر من غير حساب يشوف الكتب ويقراها
grant select on public.books, public.book_keys to anon;
drop policy if exists "guests read books" on public.books;
create policy "guests read books" on public.books for select to anon using (true);
drop policy if exists "guests read keys" on public.book_keys;
create policy "guests read keys" on public.book_keys for select to anon using (true);
