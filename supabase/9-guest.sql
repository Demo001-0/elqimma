-- شغّله مرة واحدة: بيسمح بدخول الزائر من غير ما الكابتشا ترفضه
create or replace function public.require_captcha() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.is_anonymous then return new; end if;   -- دخول الزائر من غير كابتشا
  delete from public.captchas
    where id::text = new.raw_user_meta_data ->> 'captcha_id' and solved and expires_at > now();
  if not found then raise exception 'captcha required'; end if;
  return new;
end $$;
