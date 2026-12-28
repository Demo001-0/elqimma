// أدوات المذاكرة: علامات وملاحظات على الصفحات، آخر صفحة، وضع القراءة، ووقت المذاكرة
let notePage = 1, study = null, studyKey = '', studyUser = '', saveTimer;
const el$ = id => document.getElementById(id);

async function studyLoad(uid, saved) {
  studyUser = uid; studyKey = `study-${uid}-${id}`;
  let local;
  try { local = JSON.parse(localStorage.getItem(studyKey)); } catch {}
  const { data, error } = await db.from('study').select('page,marks,updated_at').eq('book_id', id).maybeSingle();
  const remote = data && { page: data.page, marks: data.marks, t: Date.parse(data.updated_at) };
  study = (local && (!remote || local.t > remote.t) ? local : remote) || { page: saved, marks: {}, t: 0 };
  el$('study').hidden = false;
  if (error) el$('saved').textContent = 'الحفظ على هذا الجهاز فقط حاليًا.';
  return study.marks.stop || study.page;
}

function studyStore() {
  study.t = Date.now();
  try { localStorage.setItem(studyKey, JSON.stringify(study)); } catch {}
  clearTimeout(saveTimer);
  saveTimer = setTimeout(studyPush, 800);
}

async function studyPush() {
  clearTimeout(saveTimer); saveTimer = 0;
  if (!studyUser) return void (el$('saved').textContent = 'الحفظ على هذا الجهاز فقط.');
  const { error } = await db.from('study').upsert({ user_id: studyUser, book_id: id, page: study.page, marks: study.marks, updated_at: new Date(study.t).toISOString() });
  el$('saved').textContent = error ? 'الحفظ على هذا الجهاز فقط حاليًا.' : 'تم الحفظ.';
}

// بتتنادى مع كل تغيير صفحة
function studyPage() {
  if (!study) return;
  if (study.page !== page) { study.page = page; studyStore(); }
  studyShow();
}

function studyShow() {
  const stop = study.marks.stop;
  document.querySelectorAll('.pg').forEach(s => s.classList.toggle('stopped', +s.dataset.n === stop));
  el$('stop').setAttribute('aria-pressed', stop === page);
  const marked = page in study.marks;
  el$('mark').textContent = marked ? '★ أزل العلامة' : '☆ ضع علامة';
  if (document.activeElement !== el$('note')) {
    notePage = page;
    el$('note').value = study.marks[page] || '';
    el$('note').placeholder = `ملاحظتك على صفحة ${page}`;
  }
  el$('marks').replaceChildren(...Object.keys(study.marks).filter(k => /^\d+$/.test(k)).map(Number).sort((a, b) => a - b).map(n => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = `صفحة ${n}${study.marks[n] ? `: ${study.marks[n].slice(0, 30)}` : ''}`;
    b.onclick = () => go(n);
    return b;
  }));
}

el$('mark').onclick = () => {
  if (page in study.marks) {
    if (study.marks[page] && !confirm('ستُحذف الملاحظة المكتوبة على هذه الصفحة. هل أنت متأكد؟')) return;
    delete study.marks[page]; if (notePage === page) el$('note').value = '';
  } else study.marks[page] = '';
  studyStore(); studyShow();
};
// علامة واحدة «توقفت هنا»: بتتنقل للصفحة اللي الطالب يختارها
el$('stop').onclick = () => {
  if (study.marks.stop === page) delete study.marks.stop;
  else study.marks.stop = page;
  studyStore(); studyShow();
};
el$('note').oninput = e => { study.marks[notePage] = e.target.value; studyStore(); studyShow(); };

const modes = [['', 'إضاءة عادية'], ['sepia(.5)', 'ورق دافئ'], ['invert(.9) hue-rotate(180deg)', 'وضع ليلي']];
let mode = 0;
try { mode = +localStorage.getItem('paper') % 3 || 0; } catch {}
const paintMode = () => { el$('view').style.setProperty('--paper', modes[mode][0] || 'none'); el$('mode').textContent = modes[mode][1]; };
el$('mode').onclick = () => { mode = (mode + 1) % 3; try { localStorage.setItem('paper', mode); } catch {} paintMode(); };
paintMode();

let minutes = 0;
setInterval(() => {
  if (document.hidden || !(study || guest)) return;   // تذكير الصلاة على النبي شغال للزائر كمان
  minutes++;
  dispatchEvent(new CustomEvent('study:minute', { detail: minutes }));
  el$('time').textContent = `أنت تذاكر منذ ${minutes} دقيقة.${minutes % 30 ? '' : ' خذ استراحة 5 دقائق.'}`;
}, 60000);
addEventListener('visibilitychange', () => { if (document.hidden && saveTimer) studyPush(); });
