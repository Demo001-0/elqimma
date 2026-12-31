// مزامنة ملاحظات الطالب مع حسابه. localStorage نسخة على الجهاز علشان يشتغل من غير نت
// synced: اتحفظت في الحساب · deleted: اتمسحت ولسه المسح ما وصلش للسيرفر
window.syncNotes = (() => {
  let running = null;
  const load = key => { try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; } };
  const save = (key, all) => localStorage.setItem(key, JSON.stringify(all));
  const same = (a, b) => a && a.body === b.body && !!a.deleted === !!b.deleted;

  async function run(api, uid) {
    const key = `notes-${uid}`;
    // ١) نرفع اللي اتغير على الجهاز
    for (const n of load(key).filter(n => n.deleted || !n.synced)) {
      const { error } = n.deleted
        ? await api.from('student_notes').delete().eq('user_id', uid).eq('client_id', n.id)
        : await api.from('student_notes').upsert({
            user_id: uid, client_id: n.id, book_id: n.book_id, page: n.page,
            x: n.x ?? null, y: n.y ?? null, body: n.body, created_at: n.created_at
          }, { onConflict: 'user_id,client_id' });
      if (error) continue;   // هنحاول تاني المرة الجاية
      // بنقرا من جديد: ممكن الطالب عدّل وإحنا بنرفع
      const all = load(key), now = all.find(x => x.id === n.id);
      if (!same(now, n)) continue;
      save(key, n.deleted ? all.filter(x => x.id !== n.id) : all.map(x => x.id === n.id ? { ...x, synced: true } : x));
    }
    // ٢) ننزّل كل ملاحظات الحساب (1000 في المرة)
    const rows = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await api.from('student_notes').select('*').eq('user_id', uid).order('id').range(from, from + 999);
      if (error) return false;
      rows.push(...data);
      if (data.length < 1000) break;
    }
    // ٣) ندمج: اللي لسه ما اترفعش بيكسب، والباقي من الحساب
    const pending = load(key).filter(n => n.deleted || !n.synced);
    const skip = new Set(pending.map(n => n.id));
    const remote = rows.filter(r => !skip.has(r.client_id)).map(r => ({
      id: r.client_id, book_id: String(r.book_id), page: r.page, body: r.body, created_at: r.created_at, synced: true,
      ...(r.x != null && { x: r.x, y: r.y })
    }));
    save(key, [...pending, ...remote].sort((a, b) => String(b.created_at).localeCompare(String(a.created_at))));
    return !pending.length;
  }

  // مزامنة واحدة في المرة، واللي يطلب وإحنا شغالين تتعمل له مزامنة بعدها
  return (api, uid) => {
    const next = (running || Promise.resolve()).then(() => run(api, uid)).catch(() => false);
    running = next;
    return next;
  };
})();
