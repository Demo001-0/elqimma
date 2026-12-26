// بيحوّل الـ PDF لصور على جهاز الأستاذ، والملف الأصلي ما بيترفعش
async function uploadPages(bookId, file) {
  const base = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/';
  const lib = await import(`${base}build/pdf.min.mjs`);
  lib.GlobalWorkerOptions.workerSrc = `${base}build/pdf.worker.min.mjs`;
  const pdf = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false,
    cMapUrl: `${base}cmaps/`, cMapPacked: true, standardFontDataUrl: `${base}standard_fonts/` }).promise;
  const canvas = document.createElement('canvas'), g = canvas.getContext('2d');
  for (let n = 1; n <= pdf.numPages; n++) {
    say(`بنرفع صفحة ${n} من ${pdf.numPages}، ما تقفلش الصفحة`);
    const p = await pdf.getPage(n);
    const viewport = p.getViewport({ scale: 1400 / p.getViewport({ scale: 1 }).width });
    canvas.width = viewport.width; canvas.height = viewport.height;
    await p.render({ canvasContext: g, viewport }).promise;
    const blob = await new Promise(done => canvas.toBlob(done, 'image/jpeg', .82));
    ok(await db.storage.from('pages').upload(`${bookId}/${n}.jpg`, blob, { upsert: true, contentType: 'image/jpeg' }));
  }
  ok(await db.from('books').update({ pages: pdf.numPages }).eq('id', bookId));
}
