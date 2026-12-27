-- شغّله مرة واحدة في SQL Editor: الزائر يتصفح ويقرا من غير ما يتعمل له حساب

-- 1) قاعدة البيانات ترفض أي حساب زائر (anonymous)
create or replace function public.block_anonymous() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.is_anonymous then raise exception 'anonymous accounts are disabled'; end if;
  return new;
end $$;
drop trigger if exists block_anonymous on auth.users;
create trigger block_anonymous before insert on auth.users for each row execute function public.block_anonymous();

-- 2) الزائر من غير حساب يشوف الكتب ويقراها
grant select on public.books, public.book_keys to anon;
drop policy if exists "guests read books" on public.books;
create policy "guests read books" on public.books for select to anon using (true);
drop policy if exists "guests read keys" on public.book_keys;
create policy "guests read keys" on public.book_keys for select to anon using (true);
