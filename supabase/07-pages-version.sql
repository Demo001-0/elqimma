-- شغّله مرة واحدة: رقم نسخة لصفحات كل كتاب
alter table public.books add column if not exists ver bigint not null default 0;
