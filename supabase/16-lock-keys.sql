-- شغّله مرة واحدة: مفاتيح الكتب للحسابات المفعّلة بس
do $$ begin
  if to_regclass('public.book_keys') is not null then
    revoke all on public.book_keys from public, anon;
    grant select on public.book_keys to authenticated;
    drop policy if exists "guests read keys" on public.book_keys;
    drop policy if exists "active students read keys" on public.book_keys;
    create policy "active students read keys" on public.book_keys
      for select to authenticated using (public.is_active());
  end if;
end $$;

-- اختياري: أي حساب جديد يستنى تفعيل الأستاذ. شيل الشرطتين من السطر اللي تحت لو عايز كده
-- alter table public.students alter column active set default false;
