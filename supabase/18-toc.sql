-- فهرس كل كتاب: سطر لكل درس «رقم الصفحة ثم العنوان». شغّله مرة واحدة.
alter table public.books add column if not exists toc text not null default '';
