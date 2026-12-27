-- شغّله مرة واحدة: كابتشا التسجيل. قاعدة البيانات بتولّد الرقم وبتتأكد منه.
-- ارفع الموقع الأول، وبعدين شغّل الملف، وإلا التسجيل هيقف لحد ما الرفع يخلص.
-- ملحوظة: بعده «Add user» من لوحة Supabase مش هيشتغل، اعمل الحساب من المنصة.
begin;

create table if not exists public.captchas (
  id uuid primary key default gen_random_uuid(),
  answer text not null,
  solved boolean not null default false,
  expires_at timestamptz not null default now() + interval '10 minutes'
);
alter table public.captchas enable row level security;   -- من غير أي policy: محدش يقراه
revoke all on public.captchas from public, anon, authenticated;

-- رقم جديد من 5 خانات، مرسوم خطوط (مش نص) ومعاه خطوط تشويش
create or replace function public.new_captcha() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  glyphs jsonb := '[
    [[3,0,7,0,10,3,10,13,7,16,3,16,0,13,0,3,3,0]],
    [[2,4,6,0,6,16],[2,16,10,16]],
    [[0,3,3,0,7,0,10,3,10,6,0,16,10,16]],
    [[0,0,10,0,4,7,8,7,10,10,10,13,7,16,3,16,0,13]],
    [[7,16,7,0,0,11,10,11]],
    [[10,0,1,0,0,7,7,7,10,10,10,13,7,16,0,16]],
    [[9,0,4,0,0,6,0,13,3,16,7,16,10,13,10,10,7,8,0,9]],
    [[0,0,10,0,4,16]],
    [[3,0,7,0,10,2,10,5,7,8,3,8,0,5,0,2,3,0],[3,8,0,11,0,13,3,16,7,16,10,13,10,11,7,8]],
    [[10,7,3,8,0,6,0,3,3,0,7,0,10,3,10,10,6,16,1,16]]
  ]';
  code text := lpad((('x' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 7))::bit(28)::int % 100000)::text, 5, '0');
  parts text[] := '{}';
  stroke jsonb;
  a float; x float; y float; px float; py float; ox float; oy float;
  new_id uuid;
  prev text; point text;
begin
  delete from public.captchas where expires_at < now();

  for d in 1..5 loop
    a := (random() - .5) * .45;                       -- ميل كل رقم
    ox := 24 + (d - 1) * 38 + (random() - .5) * 6;
    oy := 30 + (random() - .5) * 10;
    for stroke in select * from jsonb_array_elements(glyphs -> substr(code, d, 1)::int) loop
      for i in 0 .. jsonb_array_length(stroke) / 2 - 1 loop
        x := ((stroke ->> (i * 2))::float - 5) * 2.4;
        y := ((stroke ->> (i * 2 + 1))::float - 8) * 2.3;
        px := ox + x * cos(a) - y * sin(a) + (random() - .5) * 1.8;
        py := oy + x * sin(a) + y * cos(a) + (random() - .5) * 1.8;
        point := format('%s %s', round(px::numeric, 1), round(py::numeric, 1));
        if i > 0 then parts := parts || format('M%s L%s', prev, point); end if;
        prev := point;
      end loop;
    end loop;
  end loop;

  for i in 1..7 loop                                   -- تشويش
    x := random() * 190; y := random() * 54 + 3;
    parts := parts || format('M%s %s L%s %s', round(x::numeric, 1), round(y::numeric, 1),
      round((x + (random() - .5) * 44)::numeric, 1), round((y + (random() - .5) * 26)::numeric, 1));
  end loop;

  insert into public.captchas (answer) values (code) returning id into new_id;
  return jsonb_build_object('id', new_id, 'd', (select string_agg(p, ' ' order by random()) from unnest(parts) p));
end $$;

-- محاولة واحدة بس لكل رقم: الصح بيتعلّم عليه، والغلط بيتمسح
create or replace function public.check_captcha(p_id uuid, p_answer text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  real_answer text;
begin
  delete from public.captchas where id = p_id and not solved and expires_at > now()
    returning answer into real_answer;
  if real_answer is null
     or real_answer is distinct from translate(trim(p_answer), '٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹', '01234567890123456789') then
    return false;
  end if;
  insert into public.captchas (id, answer, solved) values (p_id, real_answer, true);
  return true;
end $$;

-- ده اللي بيمنع البوتات فعلاً: مفيش حساب جديد من غير رقم محلول، حتى لو الطلب جه من برّه الموقع
create or replace function public.require_captcha() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.is_anonymous then return new; end if;   -- دخول الزائر من غير كابتشا
  delete from public.captchas
    where id::text = new.raw_user_meta_data ->> 'captcha_id' and solved and expires_at > now();
  if not found then raise exception 'captcha required'; end if;
  return new;
end $$;

drop trigger if exists require_captcha on auth.users;
create trigger require_captcha before insert on auth.users for each row execute function public.require_captcha();

revoke all on function public.new_captcha(), public.check_captcha(uuid, text), public.require_captcha() from public, anon, authenticated;
grant execute on function public.new_captcha(), public.check_captcha(uuid, text) to anon, authenticated;

commit;

-- لو عايز توقف الكابتشا:  drop trigger require_captcha on auth.users;
