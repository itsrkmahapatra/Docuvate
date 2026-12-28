/**
 * ============================================================================
 * DOCUVATE - UNIVERSAL BULK PROCESSOR ENGINE (js/bulk-processor.js)
 * Enables multi-file batch processing with live queue UI & ZIP download
 * across Docuvate PDF and Image tools — 100% locally in browser memory.
 * ============================================================================
 */
(function () {
  'use strict';

  const ALREADY_BULK = new Set(['merge-pdf', 'image-to-pdf', 'scan-to-pdf']);
  const SKIP_PAGES = new Set(['compare-pdf', 'catalog', 'terms', 'disclaimer', 'ai-image-generator', 'qr-code', 'barcode-generator']);

  const ui = () => window.Docuvate?.UI;
  const pdfApi = () => window.Docuvate?.PDF;
  const imgApi = () => window.Docuvate?.Image;
  const toast = (m, ms = 3200) => ui()?.toast(m, ms);
  const fmtBytes = (b) => ui()?.formatBytes(b) || `${b} B`;
  const stripExt = (n) => String(n || 'file').replace(/\.[^/.]+$/, '');
  const getExt = (mime) => mime === 'image/png' ? 'png' : (mime === 'image/webp' ? 'webp' : 'jpg');

  function loadImg(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not decode image')); };
      img.src = url;
    });
  }

  function hexToRgb(hex) {
    const h = String(hex || '#ffffff').replace('#', '');
    return [parseInt(h.slice(0, 2), 16) || 255, parseInt(h.slice(2, 4), 16) || 255, parseInt(h.slice(4, 6), 16) || 255];
  }

  function uniqueName(zip, baseName) {
    if (!zip.files[baseName]) return baseName;
    const dot = baseName.lastIndexOf('.');
    const stem = dot > 0 ? baseName.slice(0, dot) : baseName;
    const ext = dot > 0 ? baseName.slice(dot) : '';
    let i = 2;
    while (zip.files[`${stem}-${i}${ext}`]) i++;
    return `${stem}-${i}${ext}`;
  }

  async function processSingleFile(page, file) {
    const buf = () => file.arrayBuffer();

    // --- PDF TOOLS ---
    if (page === 'compress-pdf') {
      const kb = Math.max(10, parseInt(document.getElementById('targetKbInput')?.value || document.getElementById('targetSizeKb')?.value || '100', 10) || 100);
      return { name: `${stripExt(file.name)}_${kb}KB.pdf`, blob: await pdfApi().compress(await buf(), kb) };
    }
    if (page === 'grayscale-pdf') {
      const hc = document.getElementById('grayscaleContrastSelect')?.value === 'high';
      return { name: `Grayscale-${file.name}`, blob: await pdfApi().toGrayscale(await buf(), hc) };
    }
    if (page === 'invert-pdf') {
      return { name: `DarkMode-${file.name}`, blob: await pdfApi().invertColors(await buf()) };
    }
    if (page === 'rotate-pdf') {
      const angle = parseInt(document.getElementById('rotateAngleSelect')?.value || '90', 10) || 90;
      const range = document.getElementById('rotatePagesSelect')?.value || 'all';
      return { name: `Rotated-${file.name}`, blob: await pdfApi().rotatePages(await buf(), angle, range) };
    }
    if (page === 'repair-pdf') {
      return { name: `Repaired-${file.name}`, blob: await pdfApi().repair(await buf()) };
    }
    if (page === 'pdf-metadata') {
      const title = document.getElementById('metaTitleInput')?.value.trim() || '';
      const author = document.getElementById('metaAuthorInput')?.value.trim() || '';
      const subject = document.getElementById('metaSubjectInput')?.value.trim() || '';
      const rawKw = document.getElementById('metaKeywordsInput')?.value.trim() || '';
      const keywords = rawKw ? rawKw.split(',').map(s => s.trim()) : [];
      const purgeAll = !title && !author && !subject && !keywords.length;
      return { name: `Sanitized-${file.name}`, blob: await pdfApi().editMetadata(await buf(), { purgeAll, title, author, subject, keywords }) };
    }
    if (page === 'watermark-pdf') {
      const text = document.getElementById('watermarkTextInput')?.value.trim() || 'CONFIDENTIAL';
      const cv = document.getElementById('watermarkColorSelect')?.value || 'red';
      const colorRgb = cv === 'grey' ? [0.4, 0.45, 0.5] : (cv === 'blue' ? [0.15, 0.4, 0.85] : (cv === 'black' ? [0.05, 0.05, 0.05] : [0.85, 0.15, 0.15]));
      const fontSize = parseInt(document.getElementById('watermarkSizeInput')?.value || '48', 10) || 48;
      const rotParsed = parseInt(document.getElementById('watermarkRotationSelect')?.value, 10);
      const rotation = Number.isNaN(rotParsed) ? 45 : rotParsed;
      const pageRange = document.getElementById('watermarkPagesSelect')?.value || 'all';
      return { name: `Watermarked-${file.name}`, blob: await pdfApi().watermark(await buf(), { text, fontSize, rotation, opacity: 0.28, colorRgb, pageRange }) };
    }
    if (page === 'page-numbers-pdf') {
      const format = document.getElementById('pageNumberFormatSelect')?.value || 'Page {n} of {total}';
      const position = document.getElementById('pageNumberPositionSelect')?.value || 'bottom-center';
      const fontSize = parseInt(document.getElementById('pageNumberSizeInput')?.value || '11', 10) || 11;
      const startFrom = parseInt(document.getElementById('pageNumberStartInput')?.value || '1', 10) || 1;
      return { name: `Numbered-${file.name}`, blob: await pdfApi().addPageNumbers(await buf(), { format, position, fontSize, margin: 25, startFrom }) };
    }
    if (page === 'extract-text-pdf') {
      const res = await pdfApi().extractText(await buf());
      return { name: `${stripExt(file.name)}.txt`, blob: new Blob([res.fullText], { type: 'text/plain;charset=utf-8' }) };
    }
    if (page === 'pdf-to-word') {
      const res = await pdfApi().extractText(await buf());
      const body = res.pagesText.map(p => `<h2>Page ${p.page}</h2><p>${ui().escapeHtml(p.text).replace(/\n/g, '<br>')}</p>`).join('<hr>');
      const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"></head><body>${body}</body></html>`;
      return { name: `${stripExt(file.name)}.doc`, blob: new Blob([html], { type: 'application/msword' }) };
    }
    if (page === 'pdf-to-excel') {
      const pdf = await pdfjsLib.getDocument({ data: await buf() }).promise;
      const rows = ['Page,Row,Content'];
      for (let i = 1; i <= pdf.numPages; i++) {
        const pg = await pdf.getPage(i);
        const tc = await pg.getTextContent();
        const byY = {};
        tc.items.forEach(it => {
          const y = Math.round((it.transform?.[5] || 0) / 5) * 5;
          if (!byY[y]) byY[y] = [];
          byY[y].push({ x: it.transform?.[4] || 0, str: it.str });
        });
        Object.keys(byY).sort((a, b) => Number(b) - Number(a)).forEach((y, ri) => {
          const line = byY[y].sort((a, b) => a.x - b.x).map(c => c.str).join(' | ').replace(/"/g, '""');
          if (line.trim()) rows.push(`${i},${ri + 1},"${line}"`);
        });
      }
      return { name: `${stripExt(file.name)}.csv`, blob: new Blob([rows.join('\r\n')], { type: 'text/csv;charset=utf-8' }) };
    }
    if (page === 'pdf-to-markdown') {
      const res = await pdfApi().extractText(await buf());
      const md = `# ${stripExt(file.name)}\n\n` + res.pagesText.map(p => `## Page ${p.page}\n\n${p.text}`).join('\n\n');
      return { name: `${stripExt(file.name)}.md`, blob: new Blob([md], { type: 'text/markdown;charset=utf-8' }) };
    }
    if (page === 'pdf-to-pdfa') {
      const doc = await PDFLib.PDFDocument.load(await buf(), { ignoreEncryption: true });
      doc.setTitle(doc.getTitle() || stripExt(file.name));
      doc.setProducer('Docuvate PDF/A-2b Archival Builder');
      doc.setModificationDate(new Date());
      return { name: `${stripExt(file.name)}-PDFA.pdf`, blob: new Blob([await doc.save({ useObjectStreams: false })], { type: 'application/pdf' }) };
    }
    if (page === 'crop-pdf') {
      const t = parseFloat(document.getElementById('cropTop')?.value || '24') || 0;
      const b = parseFloat(document.getElementById('cropBottom')?.value || '24') || 0;
      const l = parseFloat(document.getElementById('cropLeft')?.value || '24') || 0;
      const r = parseFloat(document.getElementById('cropRight')?.value || '24') || 0;
      const doc = await PDFLib.PDFDocument.load(await buf(), { ignoreEncryption: true });
      doc.getPages().forEach(p => {
        const { width, height } = p.getSize();
        p.setCropBox(l, b, Math.max(10, width - l - r), Math.max(10, height - t - b));
      });
      return { name: `Cropped-${file.name}`, blob: new Blob([await doc.save()], { type: 'application/pdf' }) };
    }
    if (page === 'pdf-to-image') {
      const format = document.getElementById('imageFormatSelect')?.value || 'image/jpeg';
      const scale = parseFloat(document.getElementById('imageDpiSelect')?.value || '1.5') || 1.5;
      const imgs = await pdfApi().toImages(await buf(), scale, format);
      const ext = getExt(format);
      return imgs.map(im => ({ name: `${stripExt(file.name)}/page-${im.pageNumber}.${ext}`, blob: im.blob }));
    }
    if (page === 'extract-images-pdf') {
      const imgs = await pdfApi().extractImages(await buf());
      return imgs.map((im, idx) => {
        const b64 = im.dataUrl.split(',')[1];
        const bin = atob(b64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return { name: `${stripExt(file.name)}/image-${idx + 1}-p${im.page}.png`, blob: new Blob([bytes], { type: 'image/png' }) };
      });
    }
    if (page === 'delete-pages-pdf') {
      const raw = document.getElementById('deletePagesInput')?.value.trim() || '1';
      const doc = await PDFLib.PDFDocument.load(await buf(), { ignoreEncryption: true });
      const pages = ui().parseRange(raw, doc.getPageCount());
      if (!pages.length) throw new Error('No valid pages in range');
      return { name: `Cleaned-${file.name}`, blob: await pdfApi().deletePages(await buf(), pages) };
    }
    if (page === 'extract-pages-pdf') {
      const raw = document.getElementById('extractPagesInput')?.value.trim() || '1';
      const doc = await PDFLib.PDFDocument.load(await buf(), { ignoreEncryption: true });
      const pages = ui().parseRange(raw, doc.getPageCount());
      if (!pages.length) throw new Error('No valid pages in range');
      return { name: `Extracted-${file.name}`, blob: await pdfApi().extractPages(await buf(), pages) };
    }
    if (page === 'base64-pdf') {
      const b64 = await new Promise((res, rej) => {
        const r = new FileReader();
        r.onload = () => res(String(r.result || ''));
        r.onerror = () => rej(new Error('Read failed'));
        r.readAsDataURL(file);
      });
      return { name: `${stripExt(file.name)}.b64.txt`, blob: new Blob([b64], { type: 'text/plain;charset=utf-8' }) };
    }
    if (page === 'protect-pdf' || page === 'unlock-pdf') {
      const pass = (document.getElementById('pdfPasswordInput')?.value || document.getElementById('unlockPasswordInput')?.value || '').trim();
      if (!pass) throw new Error('Enter a password first');
      const mode = page === 'unlock-pdf' ? 'decrypt' : (document.getElementById('securityModeSelect')?.value || 'encrypt');
      if (mode === 'decrypt') {
        const pdf = await pdfjsLib.getDocument({ data: await buf(), password: pass }).promise;
        const out = await PDFLib.PDFDocument.create();
        for (let i = 1; i <= pdf.numPages; i++) {
          const pg = await pdf.getPage(i);
          const orig = pg.getViewport({ scale: 1.0 });
          const vp = pg.getViewport({ scale: 1.8 });
          const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
          await pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
          const emb = await out.embedJpg(await (await new Promise(r => c.toBlob(r, 'image/jpeg', 0.9))).arrayBuffer());
          out.addPage([orig.width, orig.height]).drawImage(emb, { x: 0, y: 0, width: orig.width, height: orig.height });
        }
        return { name: `Unlocked-${file.name}`, blob: new Blob([await out.save()], { type: 'application/pdf' }) };
      } else {
        const pdf = await pdfjsLib.getDocument({ data: await buf() }).promise;
        let outPdf = null;
        for (let i = 1; i <= pdf.numPages; i++) {
          const pg = await pdf.getPage(i);
          const orig = pg.getViewport({ scale: 1.0 });
          const vp = pg.getViewport({ scale: 1.8 });
          const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
          await pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
          const orient = orig.width > orig.height ? 'landscape' : 'portrait';
          if (i === 1) {
            outPdf = new window.jspdf.jsPDF({ orientation: orient, unit: 'pt', format: [orig.width, orig.height], encryption: { userPassword: pass, ownerPassword: pass + '_owner', userPermissions: ['print', 'copy'] } });
          } else outPdf.addPage([orig.width, orig.height], orient);
          outPdf.addImage(c.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, orig.width, orig.height);
        }
        return { name: `Protected-${file.name}`, blob: outPdf.output('blob') };
      }
    }
    if (page === 'word-to-pdf') {
      const txt = file.name.toLowerCase().endsWith('.docx') && window.mammoth
        ? (await mammoth.extractRawText({ arrayBuffer: await buf() })).value
        : await file.text();
      const pdf = new window.jspdf.jsPDF('p', 'pt', 'a4');
      pdf.setFontSize(11);
      const lines = pdf.splitTextToSize(txt || ' ', 515);
      let y = 48;
      lines.forEach(line => { if (y > 790) { pdf.addPage(); y = 48; } pdf.text(line, 40, y); y += 15; });
      return { name: `${stripExt(file.name)}.pdf`, blob: pdf.output('blob') };
    }
    if (page === 'ocr-pdf') {
      if (!window.Tesseract) throw new Error('OCR engine not loaded');
      const lang = document.getElementById('ocrLangSelect')?.value || 'eng';
      const { data: { text } } = await Tesseract.recognize(file, lang);
      return { name: `${stripExt(file.name)}-ocr.txt`, blob: new Blob([text], { type: 'text/plain;charset=utf-8' }) };
    }

    // --- IMAGE TOOLS ---
    if (page === 'image-resizer-kb') {
      const kb = Math.max(5, parseInt(document.getElementById('targetKbInput')?.value || '50', 10) || 50);
      return { name: `${stripExt(file.name)}_${kb}KB.jpg`, blob: await imgApi().compressToKb(file, kb) };
    }
    if (page === 'convert-image') {
      const fmt = document.getElementById('targetImageFormatSelect')?.value || 'image/jpeg';
      const q = parseFloat(document.getElementById('convertQualitySelect')?.value || '0.92') || 0.92;
      return { name: `${stripExt(file.name)}.${getExt(fmt)}`, blob: await imgApi().convert(file, fmt, q) };
    }
    if (page === 'convert-from-jpg') {
      const fmt = document.getElementById('cfjFormatSelect')?.value || 'image/png';
      return { name: `${stripExt(file.name)}.${getExt(fmt)}`, blob: await imgApi().convert(file, fmt, 0.94) };
    }
    if (page === 'resize-image') {
      const img = await loadImg(file);
      const w = Math.max(1, parseInt(document.getElementById('resizeWidthInput')?.value || String(img.naturalWidth), 10) || img.naturalWidth);
      const h = Math.max(1, parseInt(document.getElementById('resizeHeightInput')?.value || String(img.naturalHeight), 10) || img.naturalHeight);
      const fmt = document.getElementById('resizeFormatSelect')?.value || 'image/jpeg';
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      if (fmt === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); }
      ctx.drawImage(img, 0, 0, w, h);
      return { name: `${stripExt(file.name)}-${w}x${h}.${getExt(fmt)}`, blob: await new Promise(r => c.toBlob(r, fmt, 0.92)) };
    }
    if (page === 'upscale-image') {
      const img = await loadImg(file);
      const f = parseInt(document.getElementById('upscaleFactorSelect')?.value || '2', 10) || 2;
      const w = Math.min(4096, img.naturalWidth * f);
      const h = Math.min(4096, img.naturalHeight * f);
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, w, h);
      return { name: `${stripExt(file.name)}-${f}x.png`, blob: await new Promise(r => c.toBlob(r, 'image/png')) };
    }
    if (page === 'remove-background') {
      const img = await loadImg(file);
      const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
      const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0);
      const tol = parseInt(document.getElementById('rmbgTolerance')?.value || '40', 10) || 40;
      const [tr, tg, tb] = hexToRgb(document.getElementById('rmbgColor')?.value || '#ffffff');
      const id = ctx.getImageData(0, 0, c.width, c.height); const d = id.data;
      for (let i = 0; i < d.length; i += 4) {
        const dist = Math.hypot(d[i] - tr, d[i + 1] - tg, d[i + 2] - tb);
        if (dist < tol) d[i + 3] = 0;
      }
      ctx.putImageData(id, 0, 0);
      return { name: `${stripExt(file.name)}-nobg.png`, blob: await new Promise(r => c.toBlob(r, 'image/png')) };
    }
    if (page === 'watermark-image') {
      const img = await loadImg(file);
      const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
      const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0);
      const text = document.getElementById('wmiText')?.value || 'DOCUVATE';
      const fs = parseInt(document.getElementById('wmiSize')?.value || '42', 10) || 42;
      ctx.save();
      ctx.globalAlpha = parseFloat(document.getElementById('wmiOpacity')?.value || '0.35') || 0.35;
      ctx.fillStyle = document.getElementById('wmiColor')?.value || '#ffffff';
      ctx.font = `800 ${fs}px Inter, sans-serif`; ctx.textAlign = 'center';
      ctx.fillText(text, c.width / 2, c.height / 2);
      ctx.restore();
      return { name: `${stripExt(file.name)}-watermarked.png`, blob: await new Promise(r => c.toBlob(r, 'image/png')) };
    }
    if (page === 'photo-editor') {
      const img = await loadImg(file);
      const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
      const ctx = c.getContext('2d');
      const b = document.getElementById('edBright')?.value || 100;
      const ct = document.getElementById('edContrast')?.value || 100;
      const s = document.getElementById('edSat')?.value || 100;
      const bl = document.getElementById('edBlur')?.value || 0;
      const g = document.getElementById('edGray')?.value || 0;
      const sp = document.getElementById('edSepia')?.value || 0;
      ctx.filter = `brightness(${b}%) contrast(${ct}%) saturate(${s}%) blur(${bl}px) grayscale(${g}%) sepia(${sp}%)`;
      ctx.drawImage(img, 0, 0);
      return { name: `${stripExt(file.name)}-edited.png`, blob: await new Promise(r => c.toBlob(r, 'image/png')) };
    }
    if (page === 'rotate-image') {
      const img = await loadImg(file);
      const c = document.createElement('canvas'); c.width = img.naturalHeight; c.height = img.naturalWidth;
      const ctx = c.getContext('2d');
      ctx.translate(c.width / 2, c.height / 2);
      ctx.rotate(Math.PI / 2);
      ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
      return { name: `${stripExt(file.name)}-rotated.png`, blob: await new Promise(r => c.toBlob(r, 'image/png')) };
    }
    if (page === 'crop-image') {
      const img = await loadImg(file);
      const val = document.getElementById('cropRatioSelect')?.value || '1:1';
      let targetRatio = img.naturalWidth / img.naturalHeight;
      if (val !== 'free' && val.includes(':')) {
        const [rw, rh] = val.split(':').map(Number);
        if (rw > 0 && rh > 0) targetRatio = rw / rh;
      }
      let sw = img.naturalWidth, sh = img.naturalHeight;
      if (sw / sh > targetRatio) sw = Math.round(sh * targetRatio);
      else sh = Math.round(sw / targetRatio);
      const sx = Math.round((img.naturalWidth - sw) / 2);
      const sy = Math.round((img.naturalHeight - sh) / 2);
      const c = document.createElement('canvas'); c.width = sw; c.height = sh;
      c.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
      return { name: `${stripExt(file.name)}-cropped.jpg`, blob: await new Promise(r => c.toBlob(r, 'image/jpeg', 0.94)) };
    }
    if (page === 'meme-generator') {
      const img = await loadImg(file);
      const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
      const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0);
      const fs = Math.max(16, Math.round(((parseInt(document.getElementById('memeFontSize')?.value || '48', 10) || 48) / 640) * c.width));
      ctx.font = `900 ${fs}px Impact, "Arial Black", sans-serif`; ctx.textAlign = 'center';
      ctx.fillStyle = document.getElementById('memeTextColor')?.value || '#ffffff';
      ctx.strokeStyle = '#000'; ctx.lineWidth = Math.max(3, Math.round(fs / 10));
      const top = (document.getElementById('memeTopText')?.value || '').toUpperCase();
      const bot = (document.getElementById('memeBottomText')?.value || '').toUpperCase();
      if (top) { ctx.strokeText(top, c.width / 2, fs + 16); ctx.fillText(top, c.width / 2, fs + 16); }
      if (bot) { ctx.strokeText(bot, c.width / 2, c.height - 22); ctx.fillText(bot, c.width / 2, c.height - 22); }
      return { name: `${stripExt(file.name)}-meme.png`, blob: await new Promise(r => c.toBlob(r, 'image/png')) };
    }

    throw new Error(`Bulk auto-export is not enabled for "${page}" — process files one at a time interactively.`);
  }

  function createBulkPanel(stage) {
    let panel = document.getElementById('docuvateBulkPanel');
    if (panel) return panel;
    panel = document.createElement('div');
    panel.id = 'docuvateBulkPanel';
    panel.className = 'bulk-queue-panel';
    panel.innerHTML = `
      <div class="bulk-queue-header">
        <div>
          <strong id="bulkQueueTitle">Bulk Queue</strong>
          <div id="bulkQueueMeta" style="font-size:0.76rem;color:var(--text-muted);">Select 2+ files to batch process into a single ZIP</div>
        </div>
        <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
          <button type="button" id="btnBulkClear" class="btn-secondary-action" style="padding:0.4rem 0.75rem;font-size:0.76rem;">Clear</button>
          <button type="button" id="btnBulkRun" class="btn-primary-action" style="padding:0.45rem 0.95rem;font-size:0.8rem;">Process All &amp; Download ZIP</button>
        </div>
      </div>
      <div class="bulk-progress-track"><div id="bulkProgressBar" class="bulk-progress-fill"></div></div>
      <div id="bulkQueueList" class="bulk-queue-list"></div>
    `;
    stage.prepend(panel);
    return panel;
  }

  function initBulk() {
    const page = document.body.dataset.page || '';
    if (!page || ALREADY_BULK.has(page) || SKIP_PAGES.has(page)) return;

    const stage = document.querySelector('.studio-stage, .studio-viewport');
    const fileInputs = document.querySelectorAll('input[type="file"]');
    if (!stage || !fileInputs.length) return;

    fileInputs.forEach(inp => { inp.multiple = true; });

    let queuedFiles = [];
    let running = false;

    function showQueue(files) {
      queuedFiles = files;
      const panel = createBulkPanel(stage);
      panel.style.display = 'flex';
      const title = panel.querySelector('#bulkQueueTitle');
      const meta = panel.querySelector('#bulkQueueMeta');
      const list = panel.querySelector('#bulkQueueList');
      const bar = panel.querySelector('#bulkProgressBar');
      const btnRun = panel.querySelector('#btnBulkRun');
      const btnClear = panel.querySelector('#btnBulkClear');

      const totalBytes = files.reduce((s, f) => s + (f.size || 0), 0);
      title.textContent = `Bulk Mode: ${files.length} files queued`;
      meta.textContent = `Total: ${fmtBytes(totalBytes)} • Configure settings on the left, then click Process All`;
      bar.style.width = '0%';
      list.innerHTML = files.map((f, i) => `<div class="bulk-queue-item" data-idx="${i}"><span>${ui()?.escapeHtml(f.name) || f.name}</span><span class="bulk-status">Pending</span></div>`).join('');

      btnClear.onclick = () => {
        if (running) return;
        queuedFiles = [];
        panel.style.display = 'none';
      };

      btnRun.onclick = async () => {
        if (running || !queuedFiles.length) return;
        if (!window.JSZip) return toast('JSZip library not loaded');
        running = true;
        btnRun.disabled = true;
        const zip = new JSZip();
        let done = 0, failed = 0;

        for (let i = 0; i < queuedFiles.length; i++) {
          const row = list.querySelector(`[data-idx="${i}"] .bulk-status`);
          if (row) { row.textContent = 'Processing...'; row.style.color = 'var(--image-accent)'; }
          try {
            const res = await processSingleFile(page, queuedFiles[i]);
            const items = Array.isArray(res) ? res : [res];
            items.forEach(it => { if (it?.blob) zip.file(uniqueName(zip, it.name), it.blob); });
            done++;
            if (row) { row.textContent = 'Done'; row.style.color = '#10b981'; }
          } catch (err) {
            failed++;
            if (row) { row.textContent = `Error: ${err.message}`; row.style.color = '#ef4444'; }
          }
          bar.style.width = `${Math.round(((i + 1) / queuedFiles.length) * 100)}%`;
        }

        if (done > 0) {
          const zipBlob = await zip.generateAsync({ type: 'blob' });
          ui()?.downloadBlob(zipBlob, `Docuvate-${page}-bulk-${done}files.zip`);
          toast(`Bulk complete: ${done} succeeded${failed ? `, ${failed} failed` : ''}`);
        } else {
          toast('No files could be batch processed with current settings.');
        }
        running = false;
        btnRun.disabled = false;
      };
    }

    // Intercept multi-file selections (capture phase so single-file still flows normally)
    document.addEventListener('change', (e) => {
      if (e.target && e.target.type === 'file' && e.target.files && e.target.files.length > 1) {
        showQueue(Array.from(e.target.files));
      }
    }, true);

    document.addEventListener('drop', (e) => {
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 1) {
        showQueue(Array.from(e.dataTransfer.files));
      }
    }, true);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBulk);
  } else {
    initBulk();
  }
})();
