-- شغّله مرة واحدة: الطالب يشوف سجل فتحه للكتب (لصفحة حسابي)
create policy "read own opens" on public.opens for select to authenticated using (user_id = auth.uid());
