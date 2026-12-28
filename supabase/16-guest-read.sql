-- الزائر يقرا الكتب من غير حساب (شغّله مرة واحدة)
do $$ begin
  if to_regclass('public.book_keys') is not null then
    grant select on public.books, public.book_keys to anon;
    drop policy if exists "guests read books" on public.books;
    create policy "guests read books" on public.books for select to anon using (true);
    drop policy if exists "guests read keys" on public.book_keys;
    create policy "guests read keys" on public.book_keys for select to anon using (true);
  end if;
end $$;
