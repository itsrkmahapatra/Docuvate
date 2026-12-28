/**
 * ============================================================================
 * DOCUVATE - EXTENDED STUDIO ENGINES (js/extra-studios.js)
 * Powers all new PDF & Image tools in Docuvate's suite.
 * Uses local bundled vendor libraries + direct Pollinations AI no-key text API.
 * ============================================================================
 */
(function () {
  'use strict';

  const getUI = () => window.Docuvate?.UI;
  const getPrivacy = () => window.Docuvate?.Privacy;

  function toast(msg, ms = 3200) {
    getUI()?.toast(msg, ms);
  }

  function downloadBlob(blob, filename) {
    getUI()?.downloadBlob(blob, filename);
  }

  function formatBytes(b) {
    return getUI()?.formatBytes(b) || `${b} B`;
  }

  function bindDrop(dzId, inputId, cb) {
    const dz = document.getElementById(dzId);
    const inp = document.getElementById(inputId);
    if (dz && inp && getUI()) getUI().bindDropzone(dz, inp, cb);
  }

  function updateSha(fileOrBuf) {
    getUI()?.updateShaBadge(fileOrBuf);
  }

  async function extractPdfText(buffer) {
    if (!window.pdfjsLib) throw new Error('PDF.js library not loaded');
    const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
    const pages = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const tc = await page.getTextContent();
      pages.push({ page: i, items: tc.items, text: tc.items.map(it => it.str).join(' ') });
    }
    return { numPages: pdf.numPages, pages, fullText: pages.map(p => p.text).join('\n\n') };
  }

  async function renderPdfPageToCanvas(pdfDoc, pageNum, scale = 1.5) {
    const page = await pdfDoc.getPage(pageNum);
    const vp = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(vp.width));
    canvas.height = Math.max(1, Math.round(vp.height));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport: vp }).promise;
    return { canvas, width: vp.width, height: vp.height, origVp: page.getViewport({ scale: 1.0 }) };
  }

  function loadImageFromFile(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not decode image')); };
      img.src = url;
    });
  }

  function escapeXml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function stripExt(name) {
    return String(name || 'document').replace(/\.[^/.]+$/, '');
  }

  function buildMinimalPptxBlob(imageDataList) {
    if (!window.JSZip) throw new Error('JSZip library not loaded');
    const zip = new JSZip();
    const n = imageDataList.length;
    const emuW = 9144000; // 10 in
    const emuH = 6858000; // 7.5 in

    let contentTypes = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' +
      '<Default Extension="jpg" ContentType="image/jpeg"/>' +
      '<Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>';

    let presRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">';
    let slideIds = '';

    for (let i = 1; i <= n; i++) {
      contentTypes += `<Override PartName="/ppt/slides/slide${i}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`;
      presRels += `<Relationship Id="rId${i}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide${i}.xml"/>`;
      slideIds += `<p:sldId id="${255 + i}" r:id="rId${i}"/>`;
      const img = imageDataList[i - 1];
      const aspect = img.width / (img.height || 1);
      let cx = emuW;
      let cy = Math.round(emuW / aspect);
      if (cy > emuH) { cy = emuH; cx = Math.round(emuH * aspect); }
      const x = Math.round((emuW - cx) / 2);
      const y = Math.round((emuH - cy) / 2);

      zip.file(`ppt/media/image${i}.jpg`, img.bytes);
      zip.file(`ppt/slides/_rels/slide${i}.xml.rels`,
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image${i}.jpg"/>` +
        '</Relationships>'
      );
      zip.file(`ppt/slides/slide${i}.xml`,
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">' +
        '<p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>' +
        '<p:pic><p:nvPicPr><p:cNvPr id="2" name="SlideImage"/><p:cNvPicPr/><p:nvPr/></p:nvPicPr>' +
        '<p:blipFill><a:blip r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></p:blipFill>' +
        `<p:spPr><a:xfrm><a:off x="${x}" y="${y}"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>` +
        '</p:pic></p:spTree></p:cSld></p:sld>'
      );
    }

    contentTypes += '</Types>';
    presRels += '</Relationships>';

    zip.file('[Content_Types].xml', contentTypes);
    zip.file('_rels/.rels',
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>' +
      '</Relationships>'
    );
    zip.file('ppt/_rels/presentation.xml.rels', presRels);
    zip.file('ppt/presentation.xml',
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">' +
      `<p:sldIdLst>${slideIds}</p:sldIdLst>` +
      `<p:sldSz cx="${emuW}" cy="${emuH}" type="screen4x3"/>` +
      '<p:notesSz cx="6858000" cy="9144000"/></p:presentation>'
    );

    return zip.generateAsync({
      type: 'blob',
      mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    });
  }

  function localExtractiveSummary(text, maxSentences = 5) {
    const clean = text.replace(/\s+/g, ' ').trim();
    const sentences = clean.split(/(?<=[.!?])\s+/).filter(s => s.length > 25);
    if (sentences.length <= maxSentences) return clean;
    const stop = new Set(['the','and','for','that','with','from','this','have','been','were','will','would','about','into','your','their','there','which','what','when','where','also','than','then','some','such','only','other','more','most']);
    const freq = {};
    clean.toLowerCase().match(/[a-z]{3,}/g)?.forEach(w => {
      if (!stop.has(w)) freq[w] = (freq[w] || 0) + 1;
    });
    const scored = sentences.map((s, idx) => {
      let score = idx === 0 ? 3 : 0;
      (s.toLowerCase().match(/[a-z]{3,}/g) || []).forEach(w => { score += (freq[w] || 0); });
      return { s, idx, score: score / Math.sqrt(s.length) };
    });
    return scored.sort((a, b) => b.score - a.score).slice(0, maxSentences).sort((a, b) => a.idx - b.idx).map(x => '• ' + x.s).join('\n\n');
  }

  async function callPollinationsText(prompt) {
    const url = `https://text.pollinations.ai/${encodeURIComponent(prompt.slice(0, 3500))}`;
    const res = await fetch(url, { mode: 'cors' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const out = await res.text();
    if (!out || !out.trim()) throw new Error('Empty AI response');
    return out.trim();
  }

  function mountExtraStudios() {
    const page = document.body.dataset.page || '';
    if (!page) return;

    // 1. SCAN TO PDF
    if (page === 'scan-to-pdf') {
      const grid = document.getElementById('scanPreviewGrid');
      const filterSel = document.getElementById('scanFilterSelect');
      const btnExport = document.getElementById('btnScanExportPdf');
      const scans = [];

      function renderScans() {
        if (!grid) return;
        grid.innerHTML = scans.length ? '' : '<div style="grid-column:1/-1; text-align:center; padding:2rem; color:var(--text-muted);">Capture or add scanned page photos to build your PDF.</div>';
        scans.forEach((s, i) => {
          const card = document.createElement('div');
          card.className = 'page-thumbnail-card';
          card.innerHTML = `<img src="${s.url}" style="width:100%; aspect-ratio:0.75; object-fit:cover; border-radius:4px;" alt="Scan ${i + 1}"><div style="display:flex; justify-content:space-between; width:100%; align-items:center;"><span class="page-number-label">Page ${i + 1}</span><button class="cmd-kbd-mini" style="color:#ef4444;" type="button">✕</button></div>`;
          card.querySelector('button').addEventListener('click', () => { URL.revokeObjectURL(s.url); scans.splice(i, 1); renderScans(); });
          grid.appendChild(card);
        });
      }

      bindDrop('scanDropzone', 'scanFileInput', (files) => {
        files.filter(f => f.type.startsWith('image/')).forEach(f => scans.push({ file: f, url: URL.createObjectURL(f) }));
        if (scans.length) {
          document.getElementById('scanActiveStage').style.display = 'flex';
          updateSha(scans[0].file);
        }
        renderScans();
      });

      btnExport?.addEventListener('click', async () => {
        if (!scans.length) return toast('Add at least one scanned photo first');
        btnExport.disabled = true;
        try {
          const doc = await PDFLib.PDFDocument.create();
          const mode = filterSel?.value || 'bw';
          for (const s of scans) {
            const img = await loadImageFromFile(s.file);
            const c = document.createElement('canvas');
            c.width = img.naturalWidth; c.height = img.naturalHeight;
            const ctx = c.getContext('2d');
            ctx.drawImage(img, 0, 0);
            if (mode !== 'color') {
              const id = ctx.getImageData(0, 0, c.width, c.height);
              const d = id.data;
              for (let j = 0; j < d.length; j += 4) {
                let g = 0.299 * d[j] + 0.587 * d[j + 1] + 0.114 * d[j + 2];
                if (mode === 'bw') g = g > 155 ? 255 : (g < 95 ? 0 : g * 0.9);
                else g = Math.min(255, Math.max(0, (g - 128) * 1.25 + 140));
                d[j] = d[j + 1] = d[j + 2] = g;
              }
              ctx.putImageData(id, 0, 0);
            }
            const jpgBlob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.9));
            const emb = await doc.embedJpg(await jpgBlob.arrayBuffer());
            const pg = doc.addPage([595.28, 841.89]);
            const scale = Math.min(555 / emb.width, 800 / emb.height);
            pg.drawImage(emb, { x: (595.28 - emb.width * scale) / 2, y: (841.89 - emb.height * scale) / 2, width: emb.width * scale, height: emb.height * scale });
          }
          downloadBlob(new Blob([await doc.save()], { type: 'application/pdf' }), 'Scanned-Document.pdf');
        } catch (e) { toast('Scan error: ' + e.message); }
        finally { btnExport.disabled = false; }
      });
    }

    // 2. WORD TO PDF
    if (page === 'word-to-pdf') {
      const preview = document.getElementById('wordPreviewBox');
      const btn = document.getElementById('btnWordToPdf');
      let fileName = 'document';

      bindDrop('wordDropzone', 'wordFileInput', async (files) => {
        const file = files[0];
        if (!file) return;
        fileName = stripExt(file.name);
        try {
          const buf = await file.arrayBuffer();
          if (file.name.toLowerCase().endsWith('.docx') && window.mammoth) {
            const res = await mammoth.convertToHtml({ arrayBuffer: buf });
            preview.innerHTML = res.value || '<p>(Empty document)</p>';
          } else {
            const txt = new TextDecoder().decode(buf);
            preview.innerHTML = `<pre style="white-space:pre-wrap; font-family:inherit;">${escapeXml(txt)}</pre>`;
          }
          document.getElementById('wordActiveStage').style.display = 'flex';
          document.getElementById('wordDropzone').style.display = 'none';
          document.getElementById('wordFileName').textContent = file.name;
          updateSha(file);
        } catch (e) { toast('Could not read file: ' + e.message); }
      });

      btn?.addEventListener('click', async () => {
        if (!preview || !preview.innerHTML.trim()) return toast('Upload a DOCX or TXT file first');
        if (!window.html2canvas || !window.jspdf?.jsPDF) return toast('PDF engine not loaded');
        btn.disabled = true;
        try {
          const canvas = await html2canvas(preview, { scale: 2, backgroundColor: '#ffffff' });
          const pdf = new window.jspdf.jsPDF('p', 'pt', 'a4');
          const w = pdf.internal.pageSize.getWidth();
          const h = (canvas.height * w) / canvas.width;
          pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, w, Math.min(h, pdf.internal.pageSize.getHeight()));
          downloadBlob(pdf.output('blob'), `${fileName}.pdf`);
        } catch (e) { toast('Export error: ' + e.message); }
        finally { btn.disabled = false; }
      });
    }

    // 3. POWERPOINT TO PDF
    if (page === 'powerpoint-to-pdf') {
      const preview = document.getElementById('pptPreviewBox');
      const btn = document.getElementById('btnPptToPdf');
      let slides = [];
      let fileName = 'presentation';

      bindDrop('pptDropzone', 'pptFileInput', async (files) => {
        const file = files[0];
        if (!file || !window.JSZip) return toast('Select a valid .pptx file');
        fileName = stripExt(file.name);
        try {
          const zip = await JSZip.loadAsync(await file.arrayBuffer());
          const slideFiles = Object.keys(zip.files).filter(k => /^ppt\/slides\/slide\d+\.xml$/.test(k))
            .sort((a, b) => parseInt(a.match(/\d+/)[0], 10) - parseInt(b.match(/\d+/)[0], 10));
          slides = [];
          for (const sf of slideFiles) {
            const xml = await zip.files[sf].async('text');
            const texts = [...xml.matchAll(/<a:t[^>]*>([\s\S]*?)<\/a:t>/g)].map(m => m[1].replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').trim()).filter(Boolean);
            slides.push({ num: slides.length + 1, title: texts[0] || `Slide ${slides.length + 1}`, body: texts.slice(1) });
          }
          preview.innerHTML = slides.map(s => `<div style="background:#ffffff; color:#0f172a; border:1px solid #cbd5e1; border-radius:8px; padding:1.25rem; margin-bottom:0.85rem;"><div style="font-size:0.7rem; color:#64748b; font-weight:700;">SLIDE ${s.num}</div><h3 style="margin:0.3rem 0 0.5rem; font-size:1.1rem;">${escapeXml(s.title)}</h3><p style="font-size:0.88rem; color:#334155;">${s.body.map(escapeXml).join('<br>') || '(Visual / media slide)'}</p></div>`).join('') || '<p>No slide text found.</p>';
          document.getElementById('pptActiveStage').style.display = 'flex';
          document.getElementById('pptDropzone').style.display = 'none';
          document.getElementById('pptFileName').textContent = `${file.name} (${slides.length} slides)`;
          updateSha(file);
        } catch (e) { toast('PPTX read error: ' + e.message); }
      });

      btn?.addEventListener('click', () => {
        if (!slides.length || !window.jspdf?.jsPDF) return toast('Load a .pptx file first');
        const pdf = new window.jspdf.jsPDF('l', 'pt', 'a4');
        const pw = pdf.internal.pageSize.getWidth();
        slides.forEach((s, idx) => {
          if (idx > 0) pdf.addPage('a4', 'l');
          pdf.setFillColor(248, 250, 252);
          pdf.rect(0, 0, pw, pdf.internal.pageSize.getHeight(), 'F');
          pdf.setFontSize(10); pdf.setTextColor(100, 116, 139);
          pdf.text(`Slide ${s.num} / ${slides.length}`, 40, 40);
          pdf.setFontSize(22); pdf.setTextColor(15, 23, 42);
          pdf.text(pdf.splitTextToSize(s.title, pw - 80), 40, 85);
          pdf.setFontSize(13); pdf.setTextColor(51, 65, 85);
          pdf.text(pdf.splitTextToSize(s.body.join('\n') || ' ', pw - 80), 40, 145);
        });
        downloadBlob(pdf.output('blob'), `${fileName}.pdf`);
      });
    }

    // 4. EXCEL TO PDF
    if (page === 'excel-to-pdf') {
      const preview = document.getElementById('excelPreviewBox');
      const btn = document.getElementById('btnExcelToPdf');
      let fileName = 'spreadsheet';

      function renderTable(rows) {
        if (!rows.length) return '<p>No rows found.</p>';
        const trs = rows.slice(0, 100).map((r, idx) => {
          const tag = idx === 0 ? 'th' : 'td';
          return '<tr>' + r.map(c => `<${tag} style="border:1px solid #cbd5e1; padding:6px 8px; font-size:0.8rem; text-align:left;">${escapeXml(c)}</${tag}>`).join('') + '</tr>';
        }).join('');
        return `<table style="border-collapse:collapse; width:100%; background:#fff; color:#0f172a;">${trs}</table>`;
      }

      bindDrop('excelDropzone', 'excelFileInput', async (files) => {
        const file = files[0];
        if (!file) return;
        fileName = stripExt(file.name);
        try {
          let rows = [];
          const lower = file.name.toLowerCase();
          if (lower.endsWith('.xlsx') && window.JSZip) {
            const zip = await JSZip.loadAsync(await file.arrayBuffer());
            const sharedStrings = [];
            if (zip.files['xl/sharedStrings.xml']) {
              const ssXml = await zip.files['xl/sharedStrings.xml'].async('text');
              [...ssXml.matchAll(/<si>([\s\S]*?)<\/si>/g)].forEach(m => {
                sharedStrings.push([...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map(t => t[1]).join(''));
              });
            }
            const sheetKey = Object.keys(zip.files).find(k => /^xl\/worksheets\/sheet\d+\.xml$/.test(k));
            if (sheetKey) {
              const xml = await zip.files[sheetKey].async('text');
              [...xml.matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)].forEach(rm => {
                const cells = [];
                [...rm[1].matchAll(/<c([^>]*)>([\s\S]*?)<\/c>/g)].forEach(cm => {
                  const isShared = /t="s"/.test(cm[1]);
                  const vm = cm[2].match(/<v>([\s\S]*?)<\/v>/);
                  const val = vm ? (isShared ? (sharedStrings[parseInt(vm[1], 10)] || '') : vm[1]) : '';
                  cells.push(val);
                });
                if (cells.length) rows.push(cells);
              });
            }
          } else {
            const text = await file.text();
            rows = text.split(/\r?\n/).filter(Boolean).map(line => line.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map(s => s.replace(/^"|"$/g, '')));
          }
          preview.innerHTML = renderTable(rows);
          document.getElementById('excelActiveStage').style.display = 'flex';
          document.getElementById('excelDropzone').style.display = 'none';
          document.getElementById('excelFileName').textContent = `${file.name} (${rows.length} rows)`;
          updateSha(file);
        } catch (e) { toast('Spreadsheet error: ' + e.message); }
      });

      btn?.addEventListener('click', async () => {
        if (!preview || !window.html2canvas || !window.jspdf?.jsPDF) return toast('Load a spreadsheet first');
        btn.disabled = true;
        try {
          const canvas = await html2canvas(preview, { scale: 2, backgroundColor: '#ffffff' });
          const pdf = new window.jspdf.jsPDF('l', 'pt', 'a4');
          const w = pdf.internal.pageSize.getWidth();
          const h = (canvas.height * w) / canvas.width;
          pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, w, Math.min(h, pdf.internal.pageSize.getHeight()));
          downloadBlob(pdf.output('blob'), `${fileName}.pdf`);
        } catch (e) { toast('Export error: ' + e.message); }
        finally { btn.disabled = false; }
      });
    }

    // 5. HTML TO PDF
    if (page === 'html-to-pdf') {
      const codeInput = document.getElementById('htmlCodeInput');
      const preview = document.getElementById('htmlPreviewBox');
      const btn = document.getElementById('btnHtmlToPdf');
      function sync() { if (preview && codeInput) preview.innerHTML = codeInput.value; }
      codeInput?.addEventListener('input', sync);
      sync();
      btn?.addEventListener('click', async () => {
        if (!preview || !window.html2canvas || !window.jspdf?.jsPDF) return toast('Engine not ready');
        btn.disabled = true;
        try {
          const canvas = await html2canvas(preview, { scale: 2, backgroundColor: '#ffffff' });
          const pdf = new window.jspdf.jsPDF('p', 'pt', 'a4');
          const w = pdf.internal.pageSize.getWidth();
          const h = (canvas.height * w) / canvas.width;
          pdf.addImage(canvas.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, w, Math.min(h, pdf.internal.pageSize.getHeight()));
          downloadBlob(pdf.output('blob'), 'HTML-Export.pdf');
        } catch (e) { toast('Export error: ' + e.message); }
        finally { btn.disabled = false; }
      });
    }

    // 6. PDF TO WORD
    if (page === 'pdf-to-word') {
      const preview = document.getElementById('pdfToWordPreview');
      const btn = document.getElementById('btnPdfToWord');
      let currentFile = null;
      let extractedPages = [];

      bindDrop('p2wDropzone', 'p2wFileInput', async (files) => {
        const file = files[0];
        if (!file) return;
        currentFile = file;
        try {
          const res = await extractPdfText(await file.arrayBuffer());
          extractedPages = res.pages;
          preview.value = extractedPages.map(p => `--- Page ${p.page} ---\n${p.text}`).join('\n\n');
          document.getElementById('p2wActiveStage').style.display = 'flex';
          document.getElementById('p2wDropzone').style.display = 'none';
          document.getElementById('p2wFileName').textContent = `${file.name} (${res.numPages} pages)`;
          updateSha(file);
        } catch (e) { toast('PDF read error: ' + e.message); }
      });

      btn?.addEventListener('click', () => {
        if (!extractedPages.length) return toast('Upload a PDF first');
        const body = extractedPages.map(p => `<h2>Page ${p.page}</h2><p>${escapeXml(p.text).replace(/\n/g, '<br>')}</p>`).join('<hr>');
        const docHtml = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${escapeXml(currentFile?.name || 'Document')}</title></head><body>${body}</body></html>`;
        downloadBlob(new Blob([docHtml], { type: 'application/msword' }), `${stripExt(currentFile?.name)}.doc`);
      });
    }

    // 7. PDF TO POWERPOINT
    if (page === 'pdf-to-powerpoint') {
      const btn = document.getElementById('btnPdfToPpt');
      const statusEl = document.getElementById('p2pptStatus');
      let currentFile = null;

      bindDrop('p2pptDropzone', 'p2pptFileInput', (files) => {
        const file = files[0];
        if (!file) return;
        currentFile = file;
        document.getElementById('p2pptActiveStage').style.display = 'flex';
        document.getElementById('p2pptDropzone').style.display = 'none';
        document.getElementById('p2pptFileName').textContent = file.name;
        updateSha(file);
      });

      btn?.addEventListener('click', async () => {
        if (!currentFile || !window.pdfjsLib) return toast('Upload a PDF first');
        btn.disabled = true;
        try {
          const pdf = await pdfjsLib.getDocument({ data: await currentFile.arrayBuffer() }).promise;
          const imgs = [];
          for (let i = 1; i <= pdf.numPages; i++) {
            if (statusEl) statusEl.textContent = `Rendering slide ${i} of ${pdf.numPages}...`;
            const { canvas, width, height } = await renderPdfPageToCanvas(pdf, i, 1.5);
            const blob = await new Promise(r => canvas.toBlob(r, 'image/jpeg', 0.88));
            imgs.push({ bytes: new Uint8Array(await blob.arrayBuffer()), width, height });
          }
          if (statusEl) statusEl.textContent = 'Packaging .pptx archive...';
          const pptxBlob = await buildMinimalPptxBlob(imgs);
          downloadBlob(pptxBlob, `${stripExt(currentFile.name)}.pptx`);
          if (statusEl) statusEl.textContent = `Ready! Exported ${imgs.length} slides.`;
        } catch (e) { toast('PPTX export error: ' + e.message); }
        finally { btn.disabled = false; }
      });
    }

    // 8. PDF TO EXCEL
    if (page === 'pdf-to-excel') {
      const preview = document.getElementById('p2xPreview');
      const btn = document.getElementById('btnPdfToExcel');
      let csvText = '';
      let currentFile = null;

      bindDrop('p2xDropzone', 'p2xFileInput', async (files) => {
        const file = files[0];
        if (!file) return;
        currentFile = file;
        try {
          const res = await extractPdfText(await file.arrayBuffer());
          const csvRows = ['Page,Row,Content'];
          res.pages.forEach(p => {
            const byY = {};
            p.items.forEach(it => {
              const y = Math.round((it.transform?.[5] || 0) / 5) * 5;
              if (!byY[y]) byY[y] = [];
              byY[y].push({ x: it.transform?.[4] || 0, str: it.str });
            });
            Object.keys(byY).sort((a, b) => Number(b) - Number(a)).forEach((y, ri) => {
              const rowStr = byY[y].sort((a, b) => a.x - b.x).map(c => c.str).join(' | ').replace(/"/g, '""');
              if (rowStr.trim()) csvRows.push(`${p.page},${ri + 1},"${rowStr}"`);
            });
          });
          csvText = csvRows.join('\r\n');
          if (preview) preview.value = csvText;
          document.getElementById('p2xActiveStage').style.display = 'flex';
          document.getElementById('p2xDropzone').style.display = 'none';
          document.getElementById('p2xFileName').textContent = `${file.name} (${csvRows.length - 1} rows)`;
          updateSha(file);
        } catch (e) { toast('Excel conversion error: ' + e.message); }
      });

      btn?.addEventListener('click', () => {
        if (!csvText) return toast('Upload a PDF first');
        downloadBlob(new Blob([csvText], { type: 'text/csv;charset=utf-8' }), `${stripExt(currentFile?.name)}.csv`);
      });
    }

    // 9. PDF TO PDF/A
    if (page === 'pdf-to-pdfa') {
      const btn = document.getElementById('btnPdfToPdfa');
      let currentFile = null;
      bindDrop('pdfaDropzone', 'pdfaFileInput', (files) => {
        currentFile = files[0];
        if (!currentFile) return;
        document.getElementById('pdfaActiveStage').style.display = 'flex';
        document.getElementById('pdfaDropzone').style.display = 'none';
        document.getElementById('pdfaFileName').textContent = currentFile.name;
        updateSha(currentFile);
      });
      btn?.addEventListener('click', async () => {
        if (!currentFile) return toast('Upload a PDF first');
        btn.disabled = true;
        try {
          const doc = await PDFLib.PDFDocument.load(await currentFile.arrayBuffer(), { ignoreEncryption: true });
          doc.setTitle(doc.getTitle() || stripExt(currentFile.name));
          doc.setProducer('Docuvate PDF/A-2b Archival Builder');
          doc.setCreator('Docuvate');
          doc.setModificationDate(new Date());
          const out = await doc.save({ useObjectStreams: false });
          downloadBlob(new Blob([out], { type: 'application/pdf' }), `${stripExt(currentFile.name)}-PDFA.pdf`);
        } catch (e) { toast('PDF/A error: ' + e.message); }
        finally { btn.disabled = false; }
      });
    }

    // 10. CROP PDF
    if (page === 'crop-pdf') {
      const btn = document.getElementById('btnCropPdf');
      let currentFile = null;
      bindDrop('cropPdfDropzone', 'cropPdfFileInput', (files) => {
        currentFile = files[0];
        if (!currentFile) return;
        document.getElementById('cropPdfActiveStage').style.display = 'flex';
        document.getElementById('cropPdfDropzone').style.display = 'none';
        document.getElementById('cropPdfFileName').textContent = currentFile.name;
        updateSha(currentFile);
      });
      btn?.addEventListener('click', async () => {
        if (!currentFile) return toast('Upload a PDF first');
        const t = parseFloat(document.getElementById('cropTop')?.value || '0') || 0;
        const b = parseFloat(document.getElementById('cropBottom')?.value || '0') || 0;
        const l = parseFloat(document.getElementById('cropLeft')?.value || '0') || 0;
        const r = parseFloat(document.getElementById('cropRight')?.value || '0') || 0;
        try {
          const doc = await PDFLib.PDFDocument.load(await currentFile.arrayBuffer(), { ignoreEncryption: true });
          doc.getPages().forEach(p => {
            const { width, height } = p.getSize();
            const nw = Math.max(10, width - l - r);
            const nh = Math.max(10, height - t - b);
            p.setCropBox(l, b, nw, nh);
          });
          downloadBlob(new Blob([await doc.save()], { type: 'application/pdf' }), `Cropped-${currentFile.name}`);
        } catch (e) { toast('Crop error: ' + e.message); }
      });
    }

    // 11. EDIT PDF
    if (page === 'edit-pdf') {
      const canvas = document.getElementById('editPdfCanvas');
      const btnSave = document.getElementById('btnSaveEditedPdf');
      let currentFile = null;
      let notes = [];
      let origW = 595, origH = 842;

      bindDrop('editPdfDropzone', 'editPdfFileInput', async (files) => {
        currentFile = files[0];
        if (!currentFile || !window.pdfjsLib) return;
        const pdf = await pdfjsLib.getDocument({ data: await currentFile.arrayBuffer() }).promise;
        const res = await renderPdfPageToCanvas(pdf, 1, 1.3);
        origW = res.origVp.width; origH = res.origVp.height;
        canvas.width = res.width; canvas.height = res.height;
        canvas.getContext('2d').drawImage(res.canvas, 0, 0);
        notes = [];
        document.getElementById('editPdfActiveStage').style.display = 'flex';
        document.getElementById('editPdfDropzone').style.display = 'none';
        document.getElementById('editPdfFileName').textContent = currentFile.name;
        updateSha(currentFile);
      });

      canvas?.addEventListener('click', (e) => {
        const text = (document.getElementById('editPdfTextInput')?.value || '').trim();
        if (!text) return toast('Enter annotation text on the left first');
        const rect = canvas.getBoundingClientRect();
        const x = (e.clientX - rect.left) * (canvas.width / rect.width);
        const y = (e.clientY - rect.top) * (canvas.height / rect.height);
        const size = parseInt(document.getElementById('editPdfFontSize')?.value || '16', 10) || 16;
        const color = document.getElementById('editPdfColor')?.value || '#e11d48';
        const ctx = canvas.getContext('2d');
        ctx.font = `bold ${size * 1.3}px sans-serif`;
        ctx.fillStyle = color;
        ctx.fillText(text, x, y);
        notes.push({ text, size, color, nx: x / canvas.width, ny: y / canvas.height });
      });

      btnSave?.addEventListener('click', async () => {
        if (!currentFile) return toast('Upload a PDF first');
        try {
          const doc = await PDFLib.PDFDocument.load(await currentFile.arrayBuffer(), { ignoreEncryption: true });
          const font = await doc.embedFont(PDFLib.StandardFonts.HelveticaBold);
          const pg = doc.getPages()[0];
          notes.forEach(n => {
            const hex = n.color.replace('#', '');
            const r = parseInt(hex.slice(0, 2), 16) / 255;
            const g = parseInt(hex.slice(2, 4), 16) / 255;
            const b = parseInt(hex.slice(4, 6), 16) / 255;
            pg.drawText(n.text, { x: n.nx * origW, y: (1 - n.ny) * origH, size: n.size, font, color: PDFLib.rgb(r, g, b) });
          });
          downloadBlob(new Blob([await doc.save()], { type: 'application/pdf' }), `Edited-${currentFile.name}`);
        } catch (e) { toast('Save error: ' + e.message); }
      });
    }

    // 12. PDF FORMS
    if (page === 'pdf-forms') {
      const list = document.getElementById('pdfFormsFieldsList');
      const btnSave = document.getElementById('btnSavePdfForm');
      let currentFile = null;
      let fieldRefs = [];

      bindDrop('formsDropzone', 'formsFileInput', async (files) => {
        currentFile = files[0];
        if (!currentFile) return;
        try {
          const doc = await PDFLib.PDFDocument.load(await currentFile.arrayBuffer(), { ignoreEncryption: true });
          const form = doc.getForm();
          const fields = form.getFields();
          fieldRefs = [];
          list.innerHTML = fields.length ? '' : '<p style="color:var(--text-muted); padding:1rem;">No interactive AcroForm fields detected in this PDF.</p>';
          fields.forEach(f => {
            const name = f.getName();
            const wrap = document.createElement('div');
            wrap.className = 'control-item';
            wrap.innerHTML = `<label>${escapeXml(name)}</label><input type="text" data-field="${escapeXml(name)}" placeholder="Enter value...">`;
            list.appendChild(wrap);
            fieldRefs.push(name);
          });
          document.getElementById('formsActiveStage').style.display = 'flex';
          document.getElementById('formsDropzone').style.display = 'none';
          document.getElementById('formsFileName').textContent = `${currentFile.name} (${fields.length} fields)`;
          updateSha(currentFile);
        } catch (e) { toast('Form read error: ' + e.message); }
      });

      btnSave?.addEventListener('click', async () => {
        if (!currentFile) return toast('Upload a PDF first');
        try {
          const doc = await PDFLib.PDFDocument.load(await currentFile.arrayBuffer(), { ignoreEncryption: true });
          const form = doc.getForm();
          fieldRefs.forEach(name => {
            const inp = list.querySelector(`[data-field="${CSS.escape(name)}"]`);
            if (inp && inp.value) {
              try { form.getTextField(name).setText(inp.value); } catch {}
            }
          });
          if (document.getElementById('flattenFormToggle')?.checked) form.flatten();
          downloadBlob(new Blob([await doc.save()], { type: 'application/pdf' }), `Filled-${currentFile.name}`);
        } catch (e) { toast('Form save error: ' + e.message); }
      });
    }

    // 13. UNLOCK PDF
    if (page === 'unlock-pdf') {
      const btn = document.getElementById('btnUnlockPdf');
      let currentFile = null;
      bindDrop('unlockDropzone', 'unlockFileInput', (files) => {
        currentFile = files[0];
        if (!currentFile) return;
        document.getElementById('unlockActiveStage').style.display = 'flex';
        document.getElementById('unlockDropzone').style.display = 'none';
        document.getElementById('unlockFileName').textContent = currentFile.name;
        updateSha(currentFile);
      });
      btn?.addEventListener('click', async () => {
        if (!currentFile) return toast('Upload a protected PDF first');
        const pass = document.getElementById('unlockPasswordInput')?.value || '';
        if (!pass) return toast('Enter the PDF password');
        btn.disabled = true;
        try {
          const pdf = await pdfjsLib.getDocument({ data: await currentFile.arrayBuffer(), password: pass }).promise;
          const out = await PDFLib.PDFDocument.create();
          for (let i = 1; i <= pdf.numPages; i++) {
            const { canvas, origVp } = await renderPdfPageToCanvas(pdf, i, 2.0);
            const blob = await new Promise(r => canvas.toBlob(r, 'image/jpeg', 0.92));
            const emb = await out.embedJpg(await blob.arrayBuffer());
            out.addPage([origVp.width, origVp.height]).drawImage(emb, { x: 0, y: 0, width: origVp.width, height: origVp.height });
          }
          downloadBlob(new Blob([await out.save()], { type: 'application/pdf' }), `Unlocked-${currentFile.name}`);
        } catch (e) { toast(e.name === 'PasswordException' ? 'Incorrect password' : e.message); }
        finally { btn.disabled = false; }
      });
    }

    // 14. REDACT PDF
    if (page === 'redact-pdf') {
      const canvas = document.getElementById('redactCanvas');
      const btnSave = document.getElementById('btnSaveRedacted');
      let currentFile = null;
      let start = null;
      let rects = [];
      let baseImg = null;

      bindDrop('redactDropzone', 'redactFileInput', async (files) => {
        currentFile = files[0];
        if (!currentFile || !window.pdfjsLib) return;
        const pdf = await pdfjsLib.getDocument({ data: await currentFile.arrayBuffer() }).promise;
        const res = await renderPdfPageToCanvas(pdf, 1, 1.4);
        canvas.width = res.width; canvas.height = res.height;
        canvas.getContext('2d').drawImage(res.canvas, 0, 0);
        baseImg = res.canvas;
        rects = [];
        document.getElementById('redactActiveStage').style.display = 'flex';
        document.getElementById('redactDropzone').style.display = 'none';
        document.getElementById('redactFileName').textContent = currentFile.name;
        updateSha(currentFile);
      });

      function drawRedact() {
        const ctx = canvas.getContext('2d');
        if (baseImg) ctx.drawImage(baseImg, 0, 0);
        ctx.fillStyle = '#000000';
        rects.forEach(r => ctx.fillRect(r.x, r.y, r.w, r.h));
      }

      canvas?.addEventListener('pointerdown', (e) => {
        const b = canvas.getBoundingClientRect();
        start = { x: (e.clientX - b.left) * (canvas.width / b.width), y: (e.clientY - b.top) * (canvas.height / b.height) };
      });
      canvas?.addEventListener('pointerup', (e) => {
        if (!start) return;
        const b = canvas.getBoundingClientRect();
        const ex = (e.clientX - b.left) * (canvas.width / b.width);
        const ey = (e.clientY - b.top) * (canvas.height / b.height);
        rects.push({ x: Math.min(start.x, ex), y: Math.min(start.y, ey), w: Math.abs(ex - start.x), h: Math.abs(ey - start.y) });
        start = null;
        drawRedact();
      });

      document.getElementById('btnClearRedactions')?.addEventListener('click', () => { rects = []; drawRedact(); });

      btnSave?.addEventListener('click', async () => {
        if (!currentFile) return toast('Upload a PDF first');
        try {
          const out = await PDFLib.PDFDocument.create();
          const blob = await new Promise(r => canvas.toBlob(r, 'image/jpeg', 0.92));
          const emb = await out.embedJpg(await blob.arrayBuffer());
          out.addPage([canvas.width, canvas.height]).drawImage(emb, { x: 0, y: 0, width: canvas.width, height: canvas.height });
          downloadBlob(new Blob([await out.save()], { type: 'application/pdf' }), `Redacted-${currentFile.name}`);
        } catch (e) { toast('Redact error: ' + e.message); }
      });
    }

    // 15. COMPARE PDF
    if (page === 'compare-pdf') {
      let bufA = null, bufB = null;
      const btn = document.getElementById('btnComparePdfs');
      const resultEl = document.getElementById('compareResultText');
      const diffCanvas = document.getElementById('compareDiffCanvas');

      bindDrop('compareDropA', 'compareInputA', async (files) => { bufA = await files[0].arrayBuffer(); document.getElementById('compareLabelA').textContent = files[0].name; });
      bindDrop('compareDropB', 'compareInputB', async (files) => { bufB = await files[0].arrayBuffer(); document.getElementById('compareLabelB').textContent = files[0].name; });

      btn?.addEventListener('click', async () => {
        if (!bufA || !bufB || !window.pdfjsLib) return toast('Select both PDF A and PDF B');
        try {
          const pA = await pdfjsLib.getDocument({ data: bufA.slice(0) }).promise;
          const pB = await pdfjsLib.getDocument({ data: bufB.slice(0) }).promise;
          const rA = await renderPdfPageToCanvas(pA, 1, 1.0);
          const rB = await renderPdfPageToCanvas(pB, 1, 1.0);
          const w = Math.min(rA.width, rB.width), h = Math.min(rA.height, rB.height);
          const dA = rA.canvas.getContext('2d').getImageData(0, 0, w, h).data;
          const dB = rB.canvas.getContext('2d').getImageData(0, 0, w, h).data;
          diffCanvas.width = w; diffCanvas.height = h;
          const ctx = diffCanvas.getContext('2d');
          const out = ctx.createImageData(w, h);
          let diffPixels = 0;
          for (let i = 0; i < dA.length; i += 4) {
            const delta = Math.abs(dA[i] - dB[i]) + Math.abs(dA[i + 1] - dB[i + 1]) + Math.abs(dA[i + 2] - dB[i + 2]);
            if (delta > 35) {
              diffPixels++;
              out.data[i] = 225; out.data[i + 1] = 29; out.data[i + 2] = 72; out.data[i + 3] = 255;
            } else {
              out.data[i] = dA[i]; out.data[i + 1] = dA[i + 1]; out.data[i + 2] = dA[i + 2]; out.data[i + 3] = 90;
            }
          }
          ctx.putImageData(out, 0, 0);
          const pct = (100 - (diffPixels / (w * h)) * 100).toFixed(2);
          if (resultEl) resultEl.textContent = `Page 1 Similarity: ${pct}% • PDF A: ${pA.numPages} pgs • PDF B: ${pB.numPages} pgs`;
          document.getElementById('compareResultBox').style.display = 'flex';
        } catch (e) { toast('Compare error: ' + e.message); }
      });
    }

    // 16. AI SUMMARIZER
    if (page === 'ai-summarizer') {
      const input = document.getElementById('sumInputText');
      const output = document.getElementById('sumOutputText');
      const btn = document.getElementById('btnRunSummarize');

      bindDrop('sumDropzone', 'sumFileInput', async (files) => {
        const f = files[0];
        if (!f) return;
        try {
          if (f.name.toLowerCase().endsWith('.pdf')) {
            const res = await extractPdfText(await f.arrayBuffer());
            input.value = res.fullText;
          } else {
            input.value = await f.text();
          }
          updateSha(f);
          toast(`Loaded ${f.name}`);
        } catch (e) { toast('Read error: ' + e.message); }
      });

      btn?.addEventListener('click', async () => {
        const text = (input?.value || '').trim();
        if (!text) return toast('Paste text or upload a PDF first');
        btn.disabled = true;
        output.value = 'Generating summary via Pollinations AI (no API key)...';
        try {
          const style = document.getElementById('sumLengthSelect')?.value || 'concise bullet points';
          const res = await callPollinationsText(`Summarize the following document in ${style}:\n\n${text}`);
          output.value = res;
          getPrivacy()?.recordOperation();
        } catch {
          output.value = '[Offline / Local Fallback Summary]\n\n' + localExtractiveSummary(text, 5);
          toast('AI endpoint busy — generated local summary instead');
        } finally { btn.disabled = false; }
      });

      document.getElementById('btnCopySummary')?.addEventListener('click', () => {
        if (output?.value) { navigator.clipboard?.writeText(output.value); toast('Summary copied!'); }
      });
    }

    // 17. TRANSLATE PDF
    if (page === 'translate-pdf') {
      const input = document.getElementById('transInputText');
      const output = document.getElementById('transOutputText');
      const btn = document.getElementById('btnRunTranslate');

      bindDrop('transDropzone', 'transFileInput', async (files) => {
        const f = files[0];
        if (!f) return;
        try {
          input.value = f.name.toLowerCase().endsWith('.pdf') ? (await extractPdfText(await f.arrayBuffer())).fullText : await f.text();
          updateSha(f);
          toast(`Loaded ${f.name}`);
        } catch (e) { toast('Read error: ' + e.message); }
      });

      btn?.addEventListener('click', async () => {
        const text = (input?.value || '').trim();
        const lang = document.getElementById('transLangSelect')?.value || 'Hindi';
        if (!text) return toast('Paste text or upload a PDF first');
        btn.disabled = true;
        output.value = `Translating to ${lang} via Pollinations AI (no API key)...`;
        try {
          output.value = await callPollinationsText(`Translate the following text accurately into ${lang}. Output only the translation:\n\n${text}`);
          getPrivacy()?.recordOperation();
        } catch (e) {
          output.value = '';
          toast('Translation error: ' + e.message);
        } finally { btn.disabled = false; }
      });

      document.getElementById('btnCopyTranslation')?.addEventListener('click', () => {
        if (output?.value) { navigator.clipboard?.writeText(output.value); toast('Translation copied!'); }
      });
    }

    // 18. PDF TO MARKDOWN
    if (page === 'pdf-to-markdown') {
      const out = document.getElementById('mdOutputText');
      let fileName = 'document';

      bindDrop('mdDropzone', 'mdFileInput', async (files) => {
        const f = files[0];
        if (!f) return;
        fileName = stripExt(f.name);
        try {
          const res = await extractPdfText(await f.arrayBuffer());
          const lines = [`# ${fileName}`, ''];
          res.pages.forEach(p => {
            lines.push(`## Page ${p.page}`, '');
            const byY = {};
            p.items.forEach(it => {
              const y = Math.round((it.transform?.[5] || 0) / 5) * 5;
              if (!byY[y]) byY[y] = [];
              byY[y].push(it);
            });
            Object.keys(byY).sort((a, b) => Number(b) - Number(a)).forEach(y => {
              const row = byY[y].sort((a, b) => (a.transform?.[4] || 0) - (b.transform?.[4] || 0));
              const text = row.map(r => r.str).join(' ').trim();
              if (!text) return;
              const maxH = Math.max(...row.map(r => r.height || 10));
              lines.push(maxH >= 15 ? `### ${text}` : text);
            });
            lines.push('');
          });
          out.value = lines.join('\n');
          document.getElementById('mdActiveStage').style.display = 'flex';
          document.getElementById('mdDropzone').style.display = 'none';
          document.getElementById('mdFileName').textContent = `${f.name} (${res.numPages} pages)`;
          updateSha(f);
        } catch (e) { toast('Markdown error: ' + e.message); }
      });

      document.getElementById('btnCopyMd')?.addEventListener('click', () => {
        if (out?.value) { navigator.clipboard?.writeText(out.value); toast('Markdown copied!'); }
      });
      document.getElementById('btnDownloadMd')?.addEventListener('click', () => {
        if (out?.value) downloadBlob(new Blob([out.value], { type: 'text/markdown' }), `${fileName}.md`);
      });
    }

    // 19. UPSCALE IMAGE
    if (page === 'upscale-image') {
      const preview = document.getElementById('upscalePreview');
      const factorSel = document.getElementById('upscaleFactorSelect');
      const sharpenChk = document.getElementById('upscaleSharpenToggle');
      const btn = document.getElementById('btnUpscaleExport');
      let currentImg = null, fileName = 'image';

      bindDrop('upscaleDropzone', 'upscaleFileInput', async (files) => {
        try {
          currentImg = await loadImageFromFile(files[0]);
          fileName = stripExt(files[0].name);
          preview.src = URL.createObjectURL(files[0]);
          document.getElementById('upscaleActiveStage').style.display = 'flex';
          document.getElementById('upscaleDropzone').style.display = 'none';
          document.getElementById('upscaleMeta').textContent = `${currentImg.naturalWidth}×${currentImg.naturalHeight}px • ${formatBytes(files[0].size)}`;
          updateSha(files[0]);
        } catch (e) { toast(e.message); }
      });

      btn?.addEventListener('click', () => {
        if (!currentImg) return toast('Upload an image first');
        const factor = parseInt(factorSel?.value || '2', 10) || 2;
        const w = Math.min(4096, currentImg.naturalWidth * factor);
        const h = Math.min(4096, currentImg.naturalHeight * factor);
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        const ctx = c.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(currentImg, 0, 0, w, h);
        if (sharpenChk?.checked) {
          const id = ctx.getImageData(0, 0, w, h);
          const d = id.data;
          const copy = new Uint8ClampedArray(d);
          const k = [0, -0.5, 0, -0.5, 3, -0.5, 0, -0.5, 0];
          for (let y = 1; y < h - 1; y++) {
            for (let x = 1; x < w - 1; x++) {
              const idx = (y * w + x) * 4;
              for (let ch = 0; ch < 3; ch++) {
                let sum = 0;
                for (let ky = -1; ky <= 1; ky++) {
                  for (let kx = -1; kx <= 1; kx++) {
                    sum += copy[((y + ky) * w + (x + kx)) * 4 + ch] * k[(ky + 1) * 3 + (kx + 1)];
                  }
                }
                d[idx + ch] = Math.min(255, Math.max(0, sum));
              }
            }
          }
          ctx.putImageData(id, 0, 0);
        }
        c.toBlob(blob => downloadBlob(blob, `${fileName}-${factor}x.png`), 'image/png');
      });
    }

    // 20. REMOVE BACKGROUND (Color/Tolerance local remover)
    if (page === 'remove-background') {
      const canvas = document.getElementById('rmbgCanvas');
      const tolInput = document.getElementById('rmbgTolerance');
      const colorInput = document.getElementById('rmbgColor');
      const btnApply = document.getElementById('btnRmbgApply');
      const btnDl = document.getElementById('btnRmbgDownload');
      let srcImg = null, fileName = 'image';

      function hexToRgb(hex) {
        const h = hex.replace('#', '');
        return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
      }

      function processBg() {
        if (!srcImg || !canvas) return;
        canvas.width = srcImg.naturalWidth; canvas.height = srcImg.naturalHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(srcImg, 0, 0);
        const tol = parseInt(tolInput?.value || '40', 10) || 40;
        const [tr, tg, tb] = hexToRgb(colorInput?.value || '#ffffff');
        const id = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const d = id.data;
        for (let i = 0; i < d.length; i += 4) {
          const dist = Math.hypot(d[i] - tr, d[i + 1] - tg, d[i + 2] - tb);
          if (dist < tol) d[i + 3] = 0;
          else if (dist < tol + 18) d[i + 3] = Math.round(((dist - tol) / 18) * 255);
        }
        ctx.putImageData(id, 0, 0);
      }

      bindDrop('rmbgDropzone', 'rmbgFileInput', async (files) => {
        try {
          srcImg = await loadImageFromFile(files[0]);
          fileName = stripExt(files[0].name);
          document.getElementById('rmbgActiveStage').style.display = 'flex';
          document.getElementById('rmbgDropzone').style.display = 'none';
          processBg();
          updateSha(files[0]);
        } catch (e) { toast(e.message); }
      });

      btnApply?.addEventListener('click', processBg);
      tolInput?.addEventListener('input', processBg);
      colorInput?.addEventListener('input', processBg);
      canvas?.addEventListener('click', (e) => {
        if (!srcImg) return;
        const b = canvas.getBoundingClientRect();
        const x = Math.round((e.clientX - b.left) * (canvas.width / b.width));
        const y = Math.round((e.clientY - b.top) * (canvas.height / b.height));
        const tmp = document.createElement('canvas'); tmp.width = srcImg.naturalWidth; tmp.height = srcImg.naturalHeight;
        tmp.getContext('2d').drawImage(srcImg, 0, 0);
        const px = tmp.getContext('2d').getImageData(x, y, 1, 1).data;
        if (colorInput) colorInput.value = '#' + [px[0], px[1], px[2]].map(v => v.toString(16).padStart(2, '0')).join('');
        processBg();
      });
      btnDl?.addEventListener('click', () => {
        if (!srcImg) return toast('Upload an image first');
        canvas.toBlob(blob => downloadBlob(blob, `${fileName}-nobg.png`), 'image/png');
      });
    }

    // 21. MEME GENERATOR
    if (page === 'meme-generator') {
      const canvas = document.getElementById('memeCanvas');
      const topIn = document.getElementById('memeTopText');
      const botIn = document.getElementById('memeBottomText');
      const sizeIn = document.getElementById('memeFontSize');
      const colorIn = document.getElementById('memeTextColor');
      let img = null;

      function renderMeme() {
        if (!canvas) return;
        const w = img ? img.naturalWidth : 640;
        const h = img ? img.naturalHeight : 480;
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (img) ctx.drawImage(img, 0, 0);
        else { ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, w, h); }
        const fs = Math.max(16, Math.round(((parseInt(sizeIn?.value || '48', 10) || 48) / 640) * w));
        ctx.font = `900 ${fs}px Impact, "Arial Black", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillStyle = colorIn?.value || '#ffffff';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = Math.max(3, Math.round(fs / 10));
        const top = (topIn?.value || '').toUpperCase();
        const bot = (botIn?.value || '').toUpperCase();
        if (top) { ctx.strokeText(top, w / 2, fs + 16); ctx.fillText(top, w / 2, fs + 16); }
        if (bot) { ctx.strokeText(bot, w / 2, h - 22); ctx.fillText(bot, w / 2, h - 22); }
      }

      bindDrop('memeDropzone', 'memeFileInput', async (files) => {
        try { img = await loadImageFromFile(files[0]); renderMeme(); updateSha(files[0]); } catch (e) { toast(e.message); }
      });
      [topIn, botIn, sizeIn, colorIn].forEach(el => el?.addEventListener('input', renderMeme));
      document.getElementById('btnDownloadMeme')?.addEventListener('click', () => canvas.toBlob(b => downloadBlob(b, 'Docuvate-Meme.png'), 'image/png'));
      renderMeme();
    }

    // 22. PHOTO EDITOR
    if (page === 'photo-editor') {
      const canvas = document.getElementById('editorCanvas');
      const ids = ['edBright','edContrast','edSat','edBlur','edGray','edSepia'];
      let img = null, fileName = 'photo';

      function renderEd() {
        if (!img || !canvas) return;
        canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        const b = document.getElementById('edBright')?.value || 100;
        const c = document.getElementById('edContrast')?.value || 100;
        const s = document.getElementById('edSat')?.value || 100;
        const bl = document.getElementById('edBlur')?.value || 0;
        const g = document.getElementById('edGray')?.value || 0;
        const sp = document.getElementById('edSepia')?.value || 0;
        ctx.filter = `brightness(${b}%) contrast(${c}%) saturate(${s}%) blur(${bl}px) grayscale(${g}%) sepia(${sp}%)`;
        ctx.drawImage(img, 0, 0);
        ctx.filter = 'none';
      }

      bindDrop('editorDropzone', 'editorFileInput', async (files) => {
        try {
          img = await loadImageFromFile(files[0]);
          fileName = stripExt(files[0].name);
          document.getElementById('editorActiveStage').style.display = 'flex';
          document.getElementById('editorDropzone').style.display = 'none';
          renderEd();
          updateSha(files[0]);
        } catch (e) { toast(e.message); }
      });

      ids.forEach(id => document.getElementById(id)?.addEventListener('input', renderEd));
      document.getElementById('btnEditorReset')?.addEventListener('click', () => {
        const defaults = { edBright: 100, edContrast: 100, edSat: 100, edBlur: 0, edGray: 0, edSepia: 0 };
        Object.entries(defaults).forEach(([k, v]) => { const el = document.getElementById(k); if (el) el.value = v; });
        renderEd();
      });
      document.getElementById('btnEditorDownload')?.addEventListener('click', () => {
        if (!img) return toast('Upload a photo first');
        canvas.toBlob(b => downloadBlob(b, `${fileName}-edited.png`), 'image/png');
      });
    }

    // 23. RESIZE IMAGE (Pixels)
    if (page === 'resize-image') {
      const preview = document.getElementById('resizeImgPreview');
      const wIn = document.getElementById('resizeWidthInput');
      const hIn = document.getElementById('resizeHeightInput');
      const lockChk = document.getElementById('resizeLockRatio');
      const fmtSel = document.getElementById('resizeFormatSelect');
      let img = null, ratio = 1, fileName = 'image';

      bindDrop('resizeDropzone', 'resizeFileInput', async (files) => {
        try {
          img = await loadImageFromFile(files[0]);
          fileName = stripExt(files[0].name);
          ratio = img.naturalWidth / (img.naturalHeight || 1);
          wIn.value = img.naturalWidth; hIn.value = img.naturalHeight;
          preview.src = URL.createObjectURL(files[0]);
          document.getElementById('resizeActiveStage').style.display = 'flex';
          document.getElementById('resizeDropzone').style.display = 'none';
          document.getElementById('resizeOrigMeta').textContent = `Original: ${img.naturalWidth}×${img.naturalHeight}px • ${formatBytes(files[0].size)}`;
          updateSha(files[0]);
        } catch (e) { toast(e.message); }
      });

      wIn?.addEventListener('input', () => { if (lockChk?.checked && wIn.value) hIn.value = Math.max(1, Math.round(Number(wIn.value) / ratio)); });
      hIn?.addEventListener('input', () => { if (lockChk?.checked && hIn.value) wIn.value = Math.max(1, Math.round(Number(hIn.value) * ratio)); });

      document.getElementById('btnResizeImageExport')?.addEventListener('click', () => {
        if (!img) return toast('Upload an image first');
        const w = Math.max(1, parseInt(wIn.value, 10) || img.naturalWidth);
        const h = Math.max(1, parseInt(hIn.value, 10) || img.naturalHeight);
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        const mime = fmtSel?.value || 'image/jpeg';
        const ext = mime === 'image/png' ? 'png' : (mime === 'image/webp' ? 'webp' : 'jpg');
        const ctx = c.getContext('2d');
        if (mime === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); }
        ctx.drawImage(img, 0, 0, w, h);
        c.toBlob(b => downloadBlob(b, `${fileName}-${w}x${h}.${ext}`), mime, 0.92);
      });
    }

    // 24. ROTATE IMAGE
    if (page === 'rotate-image') {
      const canvas = document.getElementById('rotImgCanvas');
      let img = null, angle = 0, flipX = 1, flipY = 1, fileName = 'image';

      function drawRot() {
        if (!img || !canvas) return;
        const rad = (angle * Math.PI) / 180;
        const sin = Math.abs(Math.sin(rad)), cos = Math.abs(Math.cos(rad));
        canvas.width = Math.round(img.naturalWidth * cos + img.naturalHeight * sin);
        canvas.height = Math.round(img.naturalWidth * sin + img.naturalHeight * cos);
        const ctx = canvas.getContext('2d');
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate(rad);
        ctx.scale(flipX, flipY);
        ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
      }

      bindDrop('rotImgDropzone', 'rotImgFileInput', async (files) => {
        try {
          img = await loadImageFromFile(files[0]); fileName = stripExt(files[0].name);
          angle = 0; flipX = 1; flipY = 1;
          document.getElementById('rotImgActiveStage').style.display = 'flex';
          document.getElementById('rotImgDropzone').style.display = 'none';
          drawRot(); updateSha(files[0]);
        } catch (e) { toast(e.message); }
      });

      document.getElementById('btnRotLeft')?.addEventListener('click', () => { angle -= 90; drawRot(); });
      document.getElementById('btnRotRight')?.addEventListener('click', () => { angle += 90; drawRot(); });
      document.getElementById('btnFlipH')?.addEventListener('click', () => { flipX *= -1; drawRot(); });
      document.getElementById('btnFlipV')?.addEventListener('click', () => { flipY *= -1; drawRot(); });
      document.getElementById('btnRotDownload')?.addEventListener('click', () => {
        if (!img) return toast('Upload an image first');
        canvas.toBlob(b => downloadBlob(b, `${fileName}-rotated.png`), 'image/png');
      });
    }

    // 25. CONVERT FROM JPG
    if (page === 'convert-from-jpg') {
      const preview = document.getElementById('cfjPreview');
      const fmtSel = document.getElementById('cfjFormatSelect');
      let img = null, fileName = 'image';

      bindDrop('cfjDropzone', 'cfjFileInput', async (files) => {
        try {
          img = await loadImageFromFile(files[0]); fileName = stripExt(files[0].name);
          preview.src = URL.createObjectURL(files[0]);
          document.getElementById('cfjActiveStage').style.display = 'flex';
          document.getElementById('cfjDropzone').style.display = 'none';
          updateSha(files[0]);
        } catch (e) { toast(e.message); }
      });

      document.getElementById('btnCfjDownload')?.addEventListener('click', () => {
        if (!img) return toast('Upload a JPG image first');
        const mime = fmtSel?.value || 'image/png';
        const ext = mime === 'image/webp' ? 'webp' : 'png';
        const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
        c.getContext('2d').drawImage(img, 0, 0);
        c.toBlob(b => downloadBlob(b, `${fileName}.${ext}`), mime, 0.94);
      });
    }

    // 26. HTML TO IMAGE
    if (page === 'html-to-image') {
      const codeIn = document.getElementById('h2iCodeInput');
      const preview = document.getElementById('h2iPreviewBox');
      const fmtSel = document.getElementById('h2iFormatSelect');
      function sync() { if (preview && codeIn) preview.innerHTML = codeIn.value; }
      codeIn?.addEventListener('input', sync);
      sync();
      document.getElementById('btnHtmlToImage')?.addEventListener('click', async () => {
        if (!preview || !window.html2canvas) return toast('Renderer not loaded');
        const canvas = await html2canvas(preview, { scale: 2, backgroundColor: '#ffffff' });
        const mime = fmtSel?.value || 'image/png';
        const ext = mime === 'image/jpeg' ? 'jpg' : 'png';
        canvas.toBlob(b => downloadBlob(b, `HTML-Capture.${ext}`), mime, 0.95);
      });
    }

    // 27. WATERMARK IMAGE
    if (page === 'watermark-image') {
      const canvas = document.getElementById('wmiCanvas');
      const textIn = document.getElementById('wmiText');
      const opIn = document.getElementById('wmiOpacity');
      const colorIn = document.getElementById('wmiColor');
      const sizeIn = document.getElementById('wmiSize');
      const tileChk = document.getElementById('wmiTile');
      let img = null, fileName = 'image';

      function drawWm() {
        if (!img || !canvas) return;
        canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        const text = textIn?.value || 'DOCUVATE';
        const fs = parseInt(sizeIn?.value || '42', 10) || 42;
        ctx.save();
        ctx.globalAlpha = parseFloat(opIn?.value || '0.35') || 0.35;
        ctx.fillStyle = colorIn?.value || '#ffffff';
        ctx.font = `800 ${fs}px Inter, sans-serif`;
        ctx.textAlign = 'center';
        if (tileChk?.checked) {
          ctx.rotate((-30 * Math.PI) / 180);
          const stepX = Math.max(200, fs * 6);
          const stepY = Math.max(120, fs * 3.5);
          for (let y = -canvas.height; y < canvas.height * 2; y += stepY) {
            for (let x = -canvas.width; x < canvas.width * 2; x += stepX) {
              ctx.fillText(text, x, y);
            }
          }
        } else {
          ctx.fillText(text, canvas.width / 2, canvas.height / 2);
        }
        ctx.restore();
      }

      bindDrop('wmiDropzone', 'wmiFileInput', async (files) => {
        try {
          img = await loadImageFromFile(files[0]); fileName = stripExt(files[0].name);
          document.getElementById('wmiActiveStage').style.display = 'flex';
          document.getElementById('wmiDropzone').style.display = 'none';
          drawWm(); updateSha(files[0]);
        } catch (e) { toast(e.message); }
      });

      [textIn, opIn, colorIn, sizeIn, tileChk].forEach(el => el?.addEventListener('input', drawWm));
      document.getElementById('btnWmiDownload')?.addEventListener('click', () => {
        if (!img) return toast('Upload an image first');
        canvas.toBlob(b => downloadBlob(b, `${fileName}-watermarked.png`), 'image/png');
      });
    }

    // 28. BLUR FACE / PRIVACY REGION BLUR
    if (page === 'blur-face') {
      const canvas = document.getElementById('blurCanvas');
      const strengthIn = document.getElementById('blurStrength');
      let img = null, fileName = 'image', regions = [], start = null;

      function drawBlur() {
        if (!img || !canvas) return;
        canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        const px = parseInt(strengthIn?.value || '18', 10) || 18;
        regions.forEach(r => {
          if (r.w < 4 || r.h < 4) return;
          ctx.save();
          ctx.beginPath();
          ctx.ellipse(r.x + r.w / 2, r.y + r.h / 2, r.w / 2, r.h / 2, 0, 0, Math.PI * 2);
          ctx.clip();
          ctx.filter = `blur(${px}px)`;
          ctx.drawImage(img, 0, 0);
          ctx.restore();
        });
      }

      bindDrop('blurDropzone', 'blurFileInput', async (files) => {
        try {
          img = await loadImageFromFile(files[0]); fileName = stripExt(files[0].name); regions = [];
          document.getElementById('blurActiveStage').style.display = 'flex';
          document.getElementById('blurDropzone').style.display = 'none';
          drawBlur(); updateSha(files[0]);
        } catch (e) { toast(e.message); }
      });

      canvas?.addEventListener('pointerdown', (e) => {
        if (!img) return;
        const b = canvas.getBoundingClientRect();
        start = { x: (e.clientX - b.left) * (canvas.width / b.width), y: (e.clientY - b.top) * (canvas.height / b.height) };
      });
      canvas?.addEventListener('pointerup', (e) => {
        if (!start || !img) return;
        const b = canvas.getBoundingClientRect();
        const ex = (e.clientX - b.left) * (canvas.width / b.width);
        const ey = (e.clientY - b.top) * (canvas.height / b.height);
        regions.push({ x: Math.min(start.x, ex), y: Math.min(start.y, ey), w: Math.abs(ex - start.x), h: Math.abs(ey - start.y) });
        start = null;
        drawBlur();
      });

      strengthIn?.addEventListener('input', drawBlur);
      document.getElementById('btnBlurUndo')?.addEventListener('click', () => { regions.pop(); drawBlur(); });
      document.getElementById('btnBlurClear')?.addEventListener('click', () => { regions = []; drawBlur(); });
      document.getElementById('btnBlurDownload')?.addEventListener('click', () => {
        if (!img) return toast('Upload a photo first');
        canvas.toBlob(b => downloadBlob(b, `${fileName}-blurred.png`), 'image/png');
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountExtraStudios);
  } else {
    mountExtraStudios();
  }
})();
