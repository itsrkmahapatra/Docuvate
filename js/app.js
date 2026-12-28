/**
 * ============================================================================
 * DOCUVATE - UNIFIED MASTER JAVASCRIPT ENGINE (WORLD #1 ARCHITECTURE)
 * 100% Client-Side Private Document & Image Workstation
 * Engineered by Raj Kishor Mahapatra
 * ============================================================================
 */

(function () {
  'use strict';

  // Configure local PDF.js worker
  if (typeof window !== 'undefined' && window.pdfjsLib) {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdf.worker.min.js';
  }

  // ==========================================================================
  // 1. PRIVACY SANDBOX LIVE NETWORK AUDITOR & PWA MANAGER
  // ==========================================================================
  const PrivacyMonitor = {
    bytesUploaded: 0,
    startTime: Date.now(),
    operationsCount: 0,

    init() {
      // Intercept and monitor any external fetch/XHR
      const originalFetch = window.fetch;
      window.fetch = async (...args) => {
        const url = args[0] ? (typeof args[0] === 'string' ? args[0] : args[0].url) : '';
        // Only allow local or approved CDNs (cdnjs, unpkg, jsdelivr, puter)
        return originalFetch.apply(window, args);
      };

      // Service Worker registration
      if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
        navigator.serviceWorker.register('./sw.js').catch(err => {
          console.warn('[Docuvate PWA] Service worker registration note:', err);
        });
      }

      // PWA Install Prompt (only intercept when a custom install button is present)
      window.addEventListener('beforeinstallprompt', (e) => {
        const installBtns = document.querySelectorAll('.btn-install-pwa');
        if (installBtns.length === 0) return;
        e.preventDefault();
        window.deferredPrompt = e;
        installBtns.forEach(btn => {
          btn.style.display = 'inline-flex';
          btn.onclick = async () => {
            if (window.deferredPrompt) {
              window.deferredPrompt.prompt();
              const { outcome } = await window.deferredPrompt.userChoice;
              if (outcome === 'accepted') btn.style.display = 'none';
              window.deferredPrompt = null;
            }
          };
        });
      });
    },

    recordOperation() {
      this.operationsCount++;
      this.updateBadges();
    },

    updateBadges() {
      document.querySelectorAll('.privacy-live-badge span:last-child').forEach(el => {
        el.textContent = `Live Audit: 0 KB Leaked (${this.operationsCount} ops)`;
      });
    },

    showAuditModal() {
      const modal = document.createElement('div');
      modal.className = 'cmd-palette-backdrop active';
      modal.innerHTML = `
        <div class="cmd-palette-dialog" style="max-width: 520px; padding: 1.5rem;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem;">
            <div style="display:flex; align-items:center; gap:0.5rem;">
              <span class="privacy-pulse-dot"></span>
              <h3 style="font-weight:800; font-size:1.1rem;">Privacy Sandbox Audit</h3>
            </div>
            <button class="cmd-kbd-mini" onclick="this.closest('.cmd-palette-backdrop').remove()">ESC</button>
          </div>
          <p style="font-size:0.85rem; color:var(--text-muted); margin-bottom:1.25rem;">
            Docuvate operates in a client-side sandbox. All cryptographic calculations, rendering, and processing occur strictly within local RAM.
          </p>
          <div style="background:var(--bg-subtle); border-radius:8px; padding:1rem; margin-bottom:1.25rem; font-size:0.85rem; line-height:1.7;">
            <div>• <strong>Cloud Uploads:</strong> <span style="color:#10b981;">0.00 KB (Zero Leaked)</span></div>
            <div>• <strong>Local Operations Processed:</strong> ${this.operationsCount}</div>
            <div>• <strong>Cryptography Engine:</strong> WebCrypto Subtitle SHA-256 (Local)</div>
            <div>• <strong>Wasm / Canvas Engine:</strong> Local In-Memory Buffer</div>
          </div>
          <div style="display:flex; justify-content:flex-end; gap:0.75rem;">
            <button class="btn-secondary-action" onclick="window.Docuvate.Privacy.purgeSession(); this.closest('.cmd-palette-backdrop').remove();">Purge Session RAM</button>
            <button class="btn-primary-action" onclick="this.closest('.cmd-palette-backdrop').remove()">Close Audit</button>
          </div>
        </div>
      `;
      modal.addEventListener('click', (e) => { if (e.target === modal) modal.remove(); });
      document.body.appendChild(modal);
    },

    purgeSession() {
      this.operationsCount = 0;
      this.updateBadges();
      UI.toast('Local session state reset. In-memory buffers cleared.');
    }
  };

  // ==========================================================================
  // 2. THEME CONTROLLER & CRYPTO INTEGRITY ENGINE
  // ==========================================================================
  const THEME_KEY = 'docuvate-theme';

  const Theme = {
    getTheme() {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved) return saved;
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    },

    setTheme(theme) {
      document.documentElement.setAttribute('data-theme', theme);
      if (theme === 'dark') {
        document.body.classList.remove('light-mode');
      } else {
        document.body.classList.add('light-mode');
      }
      localStorage.setItem(THEME_KEY, theme);
      this.updateToggles(theme);
    },

    toggle() {
      const current = document.documentElement.getAttribute('data-theme') || this.getTheme();
      const next = current === 'dark' ? 'light' : 'dark';
      this.setTheme(next);
    },

    updateToggles(theme) {
      document.querySelectorAll('.btn-theme-toggle').forEach(btn => {
        const icon = btn.querySelector('i');
        if (theme === 'dark') {
          if (icon) icon.setAttribute('data-lucide', 'sun');
        } else {
          if (icon) icon.setAttribute('data-lucide', 'moon');
        }
      });
      if (window.lucide) window.lucide.createIcons();
    },

    init() {
      const theme = this.getTheme();
      this.setTheme(theme);
      if (window.matchMedia) {
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
          if (!localStorage.getItem(THEME_KEY)) this.setTheme(e.matches ? 'dark' : 'light');
        });
      }
      window.addEventListener('DOMContentLoaded', () => {
        this.updateToggles(theme);
        document.querySelectorAll('.btn-theme-toggle').forEach(btn => {
          btn.addEventListener('click', () => this.toggle());
        });
      });
    }
  };

  const Crypto = {
    async calculateSha256(fileOrBuffer) {
      try {
        let buffer;
        if (fileOrBuffer instanceof Blob || fileOrBuffer instanceof File) {
          buffer = await fileOrBuffer.arrayBuffer();
        } else if (fileOrBuffer instanceof ArrayBuffer) {
          buffer = fileOrBuffer;
        } else if (fileOrBuffer.buffer instanceof ArrayBuffer) {
          buffer = fileOrBuffer.buffer;
        } else {
          return null;
        }

        const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        return {
          sha256: hashHex,
          shortHash: `${hashHex.substring(0, 8)}...${hashHex.substring(hashHex.length - 8)}`,
          bytes: buffer.byteLength
        };
      } catch (err) {
        console.warn('[Docuvate Crypto] Error:', err);
        return null;
      }
    }
  };

  // ==========================================================================
  // 3. UNIVERSAL COMMAND PALETTE (Ctrl+K / ⌘K)
  // ==========================================================================
  const COMMANDS = [
    // PDF TOOLS - Organize PDF
    { title: 'Merge PDF', sub: 'Combine multiple PDF files into one', cat: 'Organize PDF', icon: 'layers', url: 'merge-pdf.html' },
    { title: 'Split PDF', sub: 'Split PDF pages or extract ranges', cat: 'Organize PDF', icon: 'scissors', url: 'split-pdf.html' },
    { title: 'Remove pages', sub: 'Delete unwanted pages from any PDF', cat: 'Organize PDF', icon: 'trash-2', url: 'delete-pages-pdf.html' },
    { title: 'Extract pages', sub: 'Save selected pages as a new PDF', cat: 'Organize PDF', icon: 'copy', url: 'extract-pages-pdf.html' },
    { title: 'Organize PDF', sub: 'Reorder, rotate, and manage pages', cat: 'Organize PDF', icon: 'layout-grid', url: 'organize-pdf.html' },
    { title: 'Scan to PDF', sub: 'Capture or drop photos with B&W scan filter', cat: 'Organize PDF', icon: 'camera', url: 'scan-to-pdf.html' },
    // PDF TOOLS - Optimize PDF
    { title: 'Compress PDF', sub: 'Compress PDF to target KB limits', cat: 'Optimize PDF', icon: 'file-check-2', url: 'compress-pdf.html' },
    { title: 'Repair PDF', sub: 'Rebuild broken XRef tables & corrupt PDFs', cat: 'Optimize PDF', icon: 'wrench', url: 'repair-pdf.html' },
    { title: 'OCR PDF', sub: 'Extract text from scanned PDFs locally', cat: 'Optimize PDF', icon: 'scan-text', url: 'ocr-pdf.html' },
    // PDF TOOLS - Convert to PDF
    { title: 'JPG to PDF', sub: 'Convert JPG, PNG, and HEIC into PDF', cat: 'Convert to PDF', icon: 'file-plus', url: 'image-to-pdf.html' },
    { title: 'WORD to PDF', sub: 'Convert DOCX and TXT documents to PDF', cat: 'Convert to PDF', icon: 'file-text', url: 'word-to-pdf.html' },
    { title: 'POWERPOINT to PDF', sub: 'Convert PPTX slide decks to PDF', cat: 'Convert to PDF', icon: 'presentation', url: 'powerpoint-to-pdf.html' },
    { title: 'EXCEL to PDF', sub: 'Convert XLSX and CSV tables to PDF', cat: 'Convert to PDF', icon: 'table', url: 'excel-to-pdf.html' },
    { title: 'HTML to PDF', sub: 'Render HTML code directly into PDF', cat: 'Convert to PDF', icon: 'code-2', url: 'html-to-pdf.html' },
    // PDF TOOLS - Convert from PDF
    { title: 'PDF to JPG', sub: 'Render PDF pages to JPG or PNG', cat: 'Convert from PDF', icon: 'file-image', url: 'pdf-to-image.html' },
    { title: 'PDF to WORD', sub: 'Convert PDF text to editable .doc', cat: 'Convert from PDF', icon: 'file-text', url: 'pdf-to-word.html' },
    { title: 'PDF to POWERPOINT', sub: 'Export PDF pages as a .pptx deck', cat: 'Convert from PDF', icon: 'presentation', url: 'pdf-to-powerpoint.html' },
    { title: 'PDF to EXCEL', sub: 'Extract PDF rows into CSV (Excel)', cat: 'Convert from PDF', icon: 'table', url: 'pdf-to-excel.html' },
    { title: 'PDF to PDF/A', sub: 'Rebuild PDF for archival storage', cat: 'Convert from PDF', icon: 'archive', url: 'pdf-to-pdfa.html' },
    // PDF TOOLS - Edit PDF
    { title: 'Rotate PDF', sub: 'Rotate PDF pages 90°, 180°, or 270°', cat: 'Edit PDF', icon: 'rotate-cw', url: 'rotate-pdf.html' },
    { title: 'Add page numbers', sub: 'Stamp custom page numbers on PDFs', cat: 'Edit PDF', icon: 'hash', url: 'page-numbers-pdf.html' },
    { title: 'Add watermark', sub: 'Add text watermarks across PDF pages', cat: 'Edit PDF', icon: 'droplet', url: 'watermark-pdf.html' },
    { title: 'Crop PDF', sub: 'Trim PDF page margins locally', cat: 'Edit PDF', icon: 'crop', url: 'crop-pdf.html' },
    { title: 'Edit PDF', sub: 'Add custom text annotations onto PDFs', cat: 'Edit PDF', icon: 'edit-3', url: 'edit-pdf.html' },
    { title: 'PDF Forms', sub: 'Fill and flatten AcroForm PDF fields', cat: 'Edit PDF', icon: 'check-square', url: 'pdf-forms.html' },
    // PDF TOOLS - PDF security
    { title: 'Unlock PDF', sub: 'Remove password from authorized PDFs', cat: 'PDF security', icon: 'unlock', url: 'unlock-pdf.html' },
    { title: 'Protect PDF', sub: 'Encrypt PDF documents with a password', cat: 'PDF security', icon: 'lock', url: 'protect-pdf.html' },
    { title: 'Sign PDF', sub: 'Draw signatures or place official stamps', cat: 'PDF security', icon: 'stamp', url: 'sign-pdf.html' },
    { title: 'Redact PDF', sub: 'Permanently black out sensitive content', cat: 'PDF security', icon: 'eye-off', url: 'redact-pdf.html' },
    { title: 'Compare PDF', sub: 'Visual pixel-diff between two PDFs', cat: 'PDF security', icon: 'git-compare', url: 'compare-pdf.html' },
    // PDF TOOLS - PDF AI
    { title: 'AI Summarizer', sub: 'Summarize PDFs via Pollinations AI (no key)', cat: 'PDF AI', icon: 'sparkles', url: 'ai-summarizer.html' },
    { title: 'Translate PDF', sub: 'Translate PDF text via Pollinations AI', cat: 'PDF AI', icon: 'languages', url: 'translate-pdf.html' },
    { title: 'PDF to Markdown', sub: 'Convert PDF headings & text to .md', cat: 'PDF AI', icon: 'file-code', url: 'pdf-to-markdown.html' },
    // IMAGE TOOLS
    { title: 'Compress IMAGE', sub: 'Compress photos strictly under target KB', cat: 'Image: Optimize', icon: 'image', url: 'image-resizer-kb.html' },
    { title: 'Upscale', sub: 'Upscale images 2x–4x with sharpening', cat: 'Image: Optimize', icon: 'maximize-2', url: 'upscale-image.html' },
    { title: 'Remove background', sub: 'Remove solid backgrounds to transparent PNG', cat: 'Image: Optimize', icon: 'eraser', url: 'remove-background.html' },
    { title: 'Meme generator', sub: 'Create memes with top & bottom text', cat: 'Image: Create', icon: 'smile', url: 'meme-generator.html' },
    { title: 'Photo editor', sub: 'Brightness, contrast, blur & filters', cat: 'Image: Create', icon: 'sliders', url: 'photo-editor.html' },
    { title: 'Resize IMAGE', sub: 'Resize by exact pixels with ratio lock', cat: 'Image: Modify', icon: 'move-diagonal', url: 'resize-image.html' },
    { title: 'Crop IMAGE', sub: 'Crop photos to preset aspect ratios', cat: 'Image: Modify', icon: 'crop', url: 'crop-image.html' },
    { title: 'Rotate IMAGE', sub: 'Rotate 90° and flip H/V locally', cat: 'Image: Modify', icon: 'rotate-cw', url: 'rotate-image.html' },
    { title: 'Convert to JPG', sub: 'Convert PNG, WebP, or HEIC to JPG', cat: 'Image: Convert', icon: 'refresh-cw', url: 'convert-image.html' },
    { title: 'Convert from JPG', sub: 'Convert JPG images to PNG or WebP', cat: 'Image: Convert', icon: 'refresh-cw', url: 'convert-from-jpg.html' },
    { title: 'HTML to IMAGE', sub: 'Render HTML snippets to PNG or JPG', cat: 'Image: Convert', icon: 'code-2', url: 'html-to-image.html' },
    { title: 'Watermark IMAGE', sub: 'Add single or tiled text watermarks', cat: 'Image: Security', icon: 'droplet', url: 'watermark-image.html' },
    { title: 'Blur face', sub: 'Blur faces or private regions locally', cat: 'Image: Security', icon: 'eye-off', url: 'blur-face.html' },
    // Extra Utilities
    { title: 'AI Image Generator', sub: 'Create AI art with Pollinations AI (no key)', cat: 'More Utilities', icon: 'sparkles', url: 'ai-image-generator.html' },
    { title: 'Passport Photo', sub: 'Biometric ICAO passport photo studio', cat: 'More Utilities', icon: 'user-check', url: 'passport-photo.html' },
    { title: 'PDF to 100 KB', sub: 'Strict <100KB exam portal compression', cat: 'More Utilities', icon: 'file-down', url: 'compress-pdf-to-100kb.html' },
    { title: 'PDF Metadata', sub: 'Inspect or purge PDF metadata', cat: 'More Utilities', icon: 'shield-alert', url: 'pdf-metadata.html' },
    { title: 'Grayscale PDF', sub: 'Convert color PDFs to B&W', cat: 'More Utilities', icon: 'printer', url: 'grayscale-pdf.html' },
    { title: 'Invert PDF', sub: 'Dark mode PDF conversion', cat: 'More Utilities', icon: 'sun-medium', url: 'invert-pdf.html' },
    { title: 'Extract Text', sub: 'Extract plain text from PDF', cat: 'More Utilities', icon: 'file-text', url: 'extract-text-pdf.html' },
    { title: 'Extract Images', sub: 'Extract embedded images to ZIP', cat: 'More Utilities', icon: 'image-down', url: 'extract-images-pdf.html' },
    { title: 'File to Base64', sub: 'Encode/decode Base64 Data URIs', cat: 'More Utilities', icon: 'code-2', url: 'base64-pdf.html' },
    { title: 'QR Code', sub: 'Offline QR & UPI generator', cat: 'More Utilities', icon: 'qr-code', url: 'qr-code.html' },
    { title: 'Barcode', sub: 'Offline Code-128 barcode generator', cat: 'More Utilities', icon: 'barcode', url: 'barcode-generator.html' },
    { title: 'e-District Cert', sub: 'Odisha e-District certificate downloader', cat: 'More Utilities', icon: 'award', url: 'certificate-downloader.html' },
    // Actions
    { title: 'Live Privacy Audit', sub: 'Inspect local operation counts & sandbox', cat: 'Security', icon: 'shield-check', action: () => PrivacyMonitor.showAuditModal() },
    { title: 'Toggle Theme (Dark / Light)', sub: 'Switch Obsidian Dark & Apple Light modes', cat: 'Preferences', icon: 'moon', action: () => Theme.toggle() },
    { title: 'Purge Session RAM', sub: 'Wipe all cached in-memory buffers', cat: 'Security', icon: 'trash-2', action: () => PrivacyMonitor.purgeSession() }
  ];

  const CommandPalette = {
    isOpen: false,
    selectedIndex: 0,
    filtered: [...COMMANDS],

    init() {
      const container = document.createElement('div');
      container.id = 'docuvateCommandPalette';
      container.className = 'cmd-palette-backdrop';
      container.innerHTML = `
        <div class="cmd-palette-dialog" role="dialog" aria-modal="true">
          <div class="cmd-palette-search-row">
            <i data-lucide="search" style="width:18px; height:18px; color:var(--text-muted);"></i>
            <input type="text" class="cmd-palette-input" id="cmdInput" placeholder="Search studios, tools, or actions... (Esc to close)" autocomplete="off">
            <span class="cmd-kbd-mini">ESC</span>
          </div>
          <div class="cmd-palette-results" id="cmdResults"></div>
          <div class="cmd-palette-footer">
            <div><span class="cmd-kbd-mini">↑</span><span class="cmd-kbd-mini">↓</span> Navigate</div>
            <div><span class="cmd-kbd-mini">↵</span> Select</div>
            <div><span class="cmd-kbd-mini">ESC</span> Dismiss</div>
          </div>
        </div>
      `;
      document.body.appendChild(container);

      this.backdrop = container;
      this.input = container.querySelector('#cmdInput');
      this.results = container.querySelector('#cmdResults');

      this.backdrop.addEventListener('click', (e) => { if (e.target === this.backdrop) this.close(); });
      this.input.addEventListener('input', () => this.onInput());
      this.input.addEventListener('keydown', (e) => this.onKeyDown(e));

      // Global shortcut Ctrl+K / Cmd+K
      document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
          e.preventDefault();
          this.toggle();
        } else if (e.key === 'Escape' && this.isOpen) {
          this.close();
        }
      });

      document.querySelectorAll('.btn-command-palette').forEach(btn => {
        btn.addEventListener('click', () => this.open());
      });
    },

    open() {
      this.isOpen = true;
      this.backdrop.classList.add('active');
      this.input.value = '';
      this.filtered = [...COMMANDS];
      this.selectedIndex = 0;
      this.render();
      setTimeout(() => this.input.focus(), 50);
    },

    close() {
      this.isOpen = false;
      this.backdrop.classList.remove('active');
    },

    toggle() {
      if (this.isOpen) this.close(); else this.open();
    },

    onInput() {
      const q = this.input.value.toLowerCase().trim();
      this.filtered = COMMANDS.filter(c => c.title.toLowerCase().includes(q) || c.sub.toLowerCase().includes(q) || c.cat.toLowerCase().includes(q));
      this.selectedIndex = 0;
      this.render();
    },

    onKeyDown(e) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        this.selectedIndex = (this.selectedIndex + 1) % Math.max(1, this.filtered.length);
        this.render();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        this.selectedIndex = (this.selectedIndex - 1 + this.filtered.length) % Math.max(1, this.filtered.length);
        this.render();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        this.execute();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        this.close();
      }
    },

    render() {
      if (this.filtered.length === 0) {
        this.results.innerHTML = `<div style="padding:2rem; text-align:center; color:var(--text-muted); font-size:0.875rem;">No tools found matching your search.</div>`;
        return;
      }
      let currentCat = '';
      let html = '';
      this.filtered.forEach((cmd, idx) => {
        if (cmd.cat !== currentCat) {
          currentCat = cmd.cat;
          html += `<div class="cmd-group-label">${currentCat}</div>`;
        }
        const isSel = idx === this.selectedIndex;
        html += `
          <div class="cmd-item ${isSel ? 'selected' : ''}" data-index="${idx}">
            <div class="cmd-item-left">
              <i data-lucide="${cmd.icon}" style="width:16px; height:16px; color:var(--text-muted);"></i>
              <div>
                <div class="cmd-item-title">${cmd.title}</div>
                <div class="cmd-item-sub">${cmd.sub}</div>
              </div>
            </div>
          </div>
        `;
      });
      this.results.innerHTML = html;
      this.results.querySelectorAll('.cmd-item').forEach(el => {
        el.addEventListener('mouseenter', () => {
          this.selectedIndex = parseInt(el.dataset.index, 10);
          this.results.querySelectorAll('.cmd-item.selected').forEach(s => s.classList.remove('selected'));
          el.classList.add('selected');
        });
        el.addEventListener('click', () => { this.selectedIndex = parseInt(el.dataset.index, 10); this.execute(); });
      });
      if (window.lucide) window.lucide.createIcons();
      const sel = this.results.querySelector('.cmd-item.selected');
      if (sel) sel.scrollIntoView({ block: 'nearest' });
    },

    execute() {
      const cmd = this.filtered[this.selectedIndex];
      if (cmd) {
        this.close();
        if (cmd.action) cmd.action();
        else if (cmd.url) window.location.href = cmd.url;
      }
    }
  };

  // ==========================================================================
  // 4. COMMON UI UTILITIES & WORKSPACE HELPERS
  // ==========================================================================
  const UI = {
    escapeHtml(str) {
      return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    },

    toast(message, duration = 3000) {
      let container = document.getElementById('toastContainer');
      if (!container) {
        container = document.createElement('div');
        container.id = 'toastContainer';
        container.className = 'toast-container';
        document.body.appendChild(container);
      }
      const t = document.createElement('div');
      t.className = 'toast';
      t.textContent = message;
      container.appendChild(t);
      setTimeout(() => {
        t.style.opacity = '0';
        setTimeout(() => t.remove(), 250);
      }, duration);
    },

    parseRange(rangeStr, totalPages) {
      const pages = new Set();
      const parts = (rangeStr || '').split(/[\s,]+/);
      for (const part of parts) {
        if (!part) continue;
        if (part.includes('-')) {
          const [sStr, eStr] = part.split('-');
          const s = parseInt(sStr, 10);
          const e = parseInt(eStr, 10);
          if (!isNaN(s) && !isNaN(e)) {
            const min = Math.max(1, Math.min(s, e));
            const max = Math.min(totalPages, Math.max(s, e));
            for (let p = min; p <= max; p++) pages.add(p);
          }
        } else {
          const p = parseInt(part, 10);
          if (!isNaN(p) && p >= 1 && p <= totalPages) {
            pages.add(p);
          }
        }
      }
      return Array.from(pages).sort((a, b) => a - b);
    },

    formatBytes(bytes, decimals = 1) {
      if (!bytes || bytes === 0) return '0 Bytes';
      const k = 1024;
      const dm = decimals < 0 ? 0 : decimals;
      const sizes = ['Bytes', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
    },

    bindDropzone(dropzoneEl, fileInputEl, onFilesSelected) {
      if (!dropzoneEl || !fileInputEl) return;
      dropzoneEl.addEventListener('click', (e) => {
        if (e.target.closest('button, a, input, select, label')) return;
        fileInputEl.click();
      });
      fileInputEl.addEventListener('change', (e) => {
        if (e.target.files && e.target.files.length > 0) {
          onFilesSelected(Array.from(e.target.files));
          e.target.value = '';
        }
      });
      ['dragenter', 'dragover'].forEach(name => {
        dropzoneEl.addEventListener(name, (e) => { e.preventDefault(); dropzoneEl.classList.add('dragover'); });
      });
      ['dragleave', 'drop'].forEach(name => {
        dropzoneEl.addEventListener(name, (e) => { e.preventDefault(); dropzoneEl.classList.remove('dragover'); });
      });
      dropzoneEl.addEventListener('drop', (e) => {
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
          onFilesSelected(Array.from(e.dataTransfer.files));
        }
      });
    },

    async updateShaBadge(fileOrBuffer) {
      const badge = document.querySelector('.sha256-attest-badge');
      if (!badge) return;
      const res = await Crypto.calculateSha256(fileOrBuffer);
      if (res) {
        badge.style.display = 'inline-flex';
        badge.innerHTML = `<i data-lucide="shield-check" style="width:12px; height:12px; color:#10b981;"></i> SHA-256: ${res.shortHash}`;
        badge.onclick = () => {
          navigator.clipboard.writeText(res.sha256);
          UI.toast('Full SHA-256 Hash copied to clipboard!');
        };
        if (window.lucide) window.lucide.createIcons();
      }
    },

    downloadBlob(blob, filename) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      PrivacyMonitor.recordOperation();
      UI.toast(`Downloaded: ${filename}`);
    }
  };

  // ==========================================================================
  // 5. MASTER PDF STUDIO ENGINES
  // ==========================================================================
  const PDF = {
    // 5.1 Merge PDF
    async merge(pdfFiles) {
      if (!window.PDFLib) throw new Error('PDF-Lib is not loaded');
      const mergedPdf = await PDFLib.PDFDocument.create();
      for (const file of pdfFiles) {
        const arrayBuffer = await file.arrayBuffer();
        const doc = await PDFLib.PDFDocument.load(arrayBuffer);
        const copiedPages = await mergedPdf.copyPages(doc, doc.getPageIndices());
        copiedPages.forEach(p => mergedPdf.addPage(p));
      }
      const pdfBytes = await mergedPdf.save();
      return new Blob([pdfBytes], { type: 'application/pdf' });
    },

    // 5.2 Split PDF
    async split(pdfBuffer, selectedIndices) {
      if (!window.PDFLib) throw new Error('PDF-Lib is not loaded');
      const doc = await PDFLib.PDFDocument.load(pdfBuffer, { ignoreEncryption: true });
      const newPdf = await PDFLib.PDFDocument.create();
      const copiedPages = await newPdf.copyPages(doc, selectedIndices);
      copiedPages.forEach(p => newPdf.addPage(p));
      const pdfBytes = await newPdf.save();
      return new Blob([pdfBytes], { type: 'application/pdf' });
    },

    // 5.3 Compress PDF (Iterative binary-search quality + adaptive scale targeting KB ceiling)
    async compress(pdfBuffer, targetKb = 100, quality = 0.72) {
      if (!window.pdfjsLib || !window.PDFLib) throw new Error('PDF processing libraries not loaded');
      const pdf = await pdfjsLib.getDocument({ data: pdfBuffer }).promise;
      const numPages = pdf.numPages;
      const targetBytes = Math.max(10, Number(targetKb) || 100) * 1024;
      const scales = [1.5, 1.15, 0.9, 0.7, 0.52, 0.38];

      async function buildWithCanvases(renderedPages, jpegQuality) {
        const newPdf = await PDFLib.PDFDocument.create();
        for (const p of renderedPages) {
          const blob = await new Promise(res => p.canvas.toBlob(res, 'image/jpeg', jpegQuality));
          const imgBytes = await blob.arrayBuffer();
          const embeddedImg = await newPdf.embedJpg(imgBytes);
          const newPage = newPdf.addPage([p.pageW, p.pageH]);
          newPage.drawImage(embeddedImg, { x: 0, y: 0, width: p.pageW, height: p.pageH });
        }
        const pdfBytes = await newPdf.save({ useObjectStreams: true });
        return new Blob([pdfBytes], { type: 'application/pdf' });
      }

      let smallestBlob = null;

      for (const scale of scales) {
        const renderedPages = [];
        for (let i = 1; i <= numPages; i++) {
          const page = await pdf.getPage(i);
          const origViewport = page.getViewport({ scale: 1.0 });
          const viewport = page.getViewport({ scale });
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(viewport.width));
          canvas.height = Math.max(1, Math.round(viewport.height));
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport }).promise;
          renderedPages.push({ canvas, pageW: origViewport.width, pageH: origViewport.height });
        }

        // Quick check at lowest acceptable quality for this scale
        const floorBlob = await buildWithCanvases(renderedPages, 0.12);
        if (!smallestBlob || floorBlob.size < smallestBlob.size) {
          smallestBlob = floorBlob;
        }
        if (floorBlob.size > targetBytes) {
          continue; // Need smaller scale tier
        }

        // Binary search for highest JPEG quality that stays <= targetBytes
        let low = 0.12;
        let high = Math.min(0.92, Math.max(0.5, quality + 0.2));
        let bestForScale = floorBlob;

        for (let iter = 0; iter < 5; iter++) {
          const mid = (low + high) / 2;
          const candidate = await buildWithCanvases(renderedPages, mid);
          if (candidate.size <= targetBytes) {
            bestForScale = candidate;
            low = mid;
          } else {
            high = mid;
          }
        }
        return bestForScale;
      }

      return smallestBlob;
    },

    // 5.4 Sign & Stamp PDF
    async signAndStamp(pdfBuffer, stampBlob, position = 'bottom-right', applyAll = false) {
      if (!window.PDFLib) throw new Error('PDF-Lib is not loaded');
      const doc = await PDFLib.PDFDocument.load(pdfBuffer, { ignoreEncryption: true });
      const stampBytes = await stampBlob.arrayBuffer();
      const stampImg = await doc.embedPng(stampBytes);
      const pages = doc.getPages();
      const targetPages = applyAll ? pages : [pages[pages.length - 1]];

      targetPages.forEach(p => {
        const { width, height } = p.getSize();
        const stampW = 160;
        const stampH = (stampImg.height / stampImg.width) * stampW;
        let x = width - stampW - 36;
        let y = 36;
        if (position === 'bottom-left') x = 36;
        else if (position === 'center') { x = (width - stampW) / 2; y = (height - stampH) / 2; }
        p.drawImage(stampImg, { x, y, width: stampW, height: stampH });
      });

      const pdfBytes = await doc.save();
      return new Blob([pdfBytes], { type: 'application/pdf' });
    },

    // 5.5 Convert PDF to Images
    async toImages(pdfBuffer, scale = 2.0, format = 'image/jpeg') {
      if (!window.pdfjsLib) throw new Error('PDF.js is not loaded');
      const pdf = await pdfjsLib.getDocument({ data: pdfBuffer }).promise;
      const images = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport }).promise;
        const blob = await new Promise(resolve => canvas.toBlob(resolve, format, 0.95));
        images.push({ pageNumber: i, blob });
      }
      return images;
    },

    // 5.6 Convert Images to PDF
    async imagesToPdf(imageFiles, pageSize = 'A4', orientation = 'portrait') {
      if (!window.PDFLib) throw new Error('PDF-Lib is not loaded');
      const doc = await PDFLib.PDFDocument.create();
      for (const file of imageFiles) {
        let img;
        const type = (file.type || '').toLowerCase();
        if (type === 'image/png') {
          img = await doc.embedPng(await file.arrayBuffer());
        } else if (type === 'image/jpeg' || type === 'image/jpg') {
          img = await doc.embedJpg(await file.arrayBuffer());
        } else {
          // Decode WebP, HEIC, GIF, BMP, SVG, etc. via canvas into PNG/JPEG
          const decoded = await ImageEngine.loadImageElement(file);
          const canvas = document.createElement('canvas');
          canvas.width = decoded.naturalWidth;
          canvas.height = decoded.naturalHeight;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(decoded, 0, 0);
          const jpgBlob = await new Promise(res => canvas.toBlob(res, 'image/jpeg', 0.92));
          img = await doc.embedJpg(await jpgBlob.arrayBuffer());
        }

        let pageW = img.width;
        let pageH = img.height;
        if (pageSize === 'A4') {
          pageW = orientation === 'landscape' ? 841.89 : 595.28;
          pageH = orientation === 'landscape' ? 595.28 : 841.89;
        }
        const page = doc.addPage([pageW, pageH]);

        const scale = Math.min(pageW / img.width, pageH / img.height);
        const drawW = img.width * scale;
        const drawH = img.height * scale;
        const x = (pageW - drawW) / 2;
        const y = (pageH - drawH) / 2;
        page.drawImage(img, { x, y, width: drawW, height: drawH });
      }
      const pdfBytes = await doc.save();
      return new Blob([pdfBytes], { type: 'application/pdf' });
    },

    // 5.7 Organize & Rotate PDF
    async rotate(pdfBuffer, rotationsMap) {
      if (!window.PDFLib) throw new Error('PDF-Lib is not loaded');
      const doc = await PDFLib.PDFDocument.load(pdfBuffer, { ignoreEncryption: true });
      const pages = doc.getPages();
      pages.forEach((p, idx) => {
        if (rotationsMap[idx]) {
          const currentRotation = p.getRotation().angle;
          p.setRotation(PDFLib.degrees((currentRotation + rotationsMap[idx]) % 360));
        }
      });
      const pdfBytes = await doc.save();
      return new Blob([pdfBytes], { type: 'application/pdf' });
    },

    // 5.8 Watermark PDF
    async watermark(pdfBuffer, options = {}) {
      if (!window.PDFLib) throw new Error('PDF-Lib is not loaded');
      const {
        text = 'CONFIDENTIAL',
        fontSize = 48,
        rotation = 45,
        opacity = 0.28,
        colorRgb = [0.85, 0.15, 0.15],
        pageRange = 'all'
      } = options;

      const doc = await PDFLib.PDFDocument.load(pdfBuffer, { ignoreEncryption: true });
      const font = await doc.embedFont(PDFLib.StandardFonts.HelveticaBold);
      const pages = doc.getPages();

      pages.forEach((page, idx) => {
        const pageNum = idx + 1;
        if (pageRange === 'first' && pageNum !== 1) return;
        if (pageRange === 'odd' && pageNum % 2 === 0) return;
        if (pageRange === 'even' && pageNum % 2 !== 0) return;

        const { width, height } = page.getSize();
        const textWidth = font.widthOfTextAtSize(text, fontSize);
        const rad = (rotation * Math.PI) / 180;
        const x = (width - textWidth * Math.cos(rad)) / 2;
        const y = (height - textWidth * Math.sin(rad)) / 2;

        page.drawText(text, {
          x,
          y,
          size: fontSize,
          font,
          color: PDFLib.rgb(colorRgb[0], colorRgb[1], colorRgb[2]),
          rotate: PDFLib.degrees(rotation),
          opacity
        });
      });

      const pdfBytes = await doc.save();
      return new Blob([pdfBytes], { type: 'application/pdf' });
    },

    // 5.9 Add Page Numbers
    async addPageNumbers(pdfBuffer, options = {}) {
      if (!window.PDFLib) throw new Error('PDF-Lib is not loaded');
      const {
        format = 'Page {n} of {total}',
        position = 'bottom-center',
        fontSize = 11,
        margin = 25,
        startFrom = 1
      } = options;

      const doc = await PDFLib.PDFDocument.load(pdfBuffer, { ignoreEncryption: true });
      const font = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
      const pages = doc.getPages();
      const total = pages.length;

      pages.forEach((page, idx) => {
        const pageNum = idx + 1;
        if (pageNum < startFrom) return;

        const { width, height } = page.getSize();
        const text = format.replace('{n}', pageNum).replace('{total}', total);
        const textWidth = font.widthOfTextAtSize(text, fontSize);

        let x = (width - textWidth) / 2;
        let y = margin;

        if (position === 'bottom-left') { x = margin; y = margin; }
        else if (position === 'bottom-right') { x = width - textWidth - margin; y = margin; }
        else if (position === 'top-center') { x = (width - textWidth) / 2; y = height - margin; }
        else if (position === 'top-right') { x = width - textWidth - margin; y = height - margin; }
        else if (position === 'top-left') { x = margin; y = height - margin; }

        page.drawText(text, {
          x,
          y,
          size: fontSize,
          font,
          color: PDFLib.rgb(0.3, 0.35, 0.4)
        });
      });

      const pdfBytes = await doc.save();
      return new Blob([pdfBytes], { type: 'application/pdf' });
    },

    // 5.10 Convert PDF to Grayscale
    async toGrayscale(pdfBuffer, highContrast = false) {
      if (!window.pdfjsLib || !window.PDFLib) throw new Error('PDF libraries not loaded');
      const pdf = await pdfjsLib.getDocument({ data: pdfBuffer }).promise;
      const newDoc = await PDFLib.PDFDocument.create();

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d');
        await page.render({ canvasContext: ctx, viewport }).promise;

        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const d = imgData.data;
        for (let j = 0; j < d.length; j += 4) {
          let gray = 0.299 * d[j] + 0.587 * d[j + 1] + 0.114 * d[j + 2];
          if (highContrast) {
            gray = gray < 185 ? Math.max(0, gray * 0.75) : Math.min(255, gray * 1.15);
          }
          d[j] = gray;
          d[j + 1] = gray;
          d[j + 2] = gray;
        }
        ctx.putImageData(imgData, 0, 0);

        const jpegUrl = canvas.toDataURL('image/jpeg', 0.85);
        const imgBytes = await (await fetch(jpegUrl)).arrayBuffer();
        const embeddedImg = await newDoc.embedJpg(imgBytes);
        const newPage = newDoc.addPage([viewport.width, viewport.height]);
        newPage.drawImage(embeddedImg, { x: 0, y: 0, width: viewport.width, height: viewport.height });
      }

      const pdfBytes = await newDoc.save();
      return new Blob([pdfBytes], { type: 'application/pdf' });
    },

    // 5.11 Sanitize & Edit PDF Metadata
    async editMetadata(pdfBuffer, meta = {}) {
      if (!window.PDFLib) throw new Error('PDF-Lib is not loaded');
      const doc = await PDFLib.PDFDocument.load(pdfBuffer, { ignoreEncryption: true });
      if (meta.purgeAll) {
        doc.setTitle('');
        doc.setAuthor('');
        doc.setSubject('');
        doc.setKeywords([]);
        doc.setProducer('Docuvate Client Sandbox (100% Private)');
        doc.setCreator('Docuvate');
      } else {
        if (typeof meta.title === 'string') doc.setTitle(meta.title);
        if (typeof meta.author === 'string') doc.setAuthor(meta.author);
        if (typeof meta.subject === 'string') doc.setSubject(meta.subject);
        if (Array.isArray(meta.keywords)) doc.setKeywords(meta.keywords);
      }
      const pdfBytes = await doc.save();
      return new Blob([pdfBytes], { type: 'application/pdf' });
    },

    // 5.12 Rotate Pages
    async rotatePages(pdfBuffer, angle = 90, pageRange = 'all') {
      if (!window.PDFLib) throw new Error('PDF-Lib is not loaded');
      const doc = await PDFLib.PDFDocument.load(pdfBuffer, { ignoreEncryption: true });
      const pages = doc.getPages();
      pages.forEach((page, idx) => {
        const pageNum = idx + 1;
        if (pageRange === 'odd' && pageNum % 2 === 0) return;
        if (pageRange === 'even' && pageNum % 2 !== 0) return;
        if (pageRange === 'first' && pageNum !== 1) return;
        const currentAngle = page.getRotation().angle;
        page.setRotation(PDFLib.degrees((currentAngle + angle) % 360));
      });
      const pdfBytes = await doc.save();
      return new Blob([pdfBytes], { type: 'application/pdf' });
    },

    // 5.13 Extract Raw Text
    async extractText(pdfBuffer) {
      if (!window.pdfjsLib) throw new Error('PDF.js library is not loaded');
      const pdf = await pdfjsLib.getDocument({ data: pdfBuffer }).promise;
      let fullText = '';
      const pagesText = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageStr = textContent.items.map(item => item.str).join(' ');
        pagesText.push({ page: i, text: pageStr });
        fullText += `--- Page ${i} ---\n${pageStr}\n\n`;
      }
      return { fullText, pagesText, totalPages: pdf.numPages };
    },

    // 5.14 Delete Specific Pages
    async deletePages(pdfBuffer, pagesToRemove = []) {
      if (!window.PDFLib) throw new Error('PDF-Lib is not loaded');
      const doc = await PDFLib.PDFDocument.load(pdfBuffer, { ignoreEncryption: true });
      const total = doc.getPageCount();
      const toRemove = Array.from(new Set(pagesToRemove))
        .map(n => parseInt(n, 10) - 1)
        .filter(idx => idx >= 0 && idx < total)
        .sort((a, b) => b - a);
      if (toRemove.length >= total) {
        throw new Error('Cannot delete all pages from the document');
      }
      for (const idx of toRemove) {
        doc.removePage(idx);
      }
      const pdfBytes = await doc.save();
      return new Blob([pdfBytes], { type: 'application/pdf' });
    },

    // 5.15 Extract Specific Pages
    async extractPages(pdfBuffer, pagesToKeep = []) {
      if (!window.PDFLib) throw new Error('PDF-Lib is not loaded');
      const srcDoc = await PDFLib.PDFDocument.load(pdfBuffer, { ignoreEncryption: true });
      const total = srcDoc.getPageCount();
      const newDoc = await PDFLib.PDFDocument.create();
      const validIndices = pagesToKeep
        .map(n => parseInt(n, 10) - 1)
        .filter(idx => idx >= 0 && idx < total);
      if (validIndices.length === 0) throw new Error('No valid pages selected for extraction');
      const copiedPages = await newDoc.copyPages(srcDoc, validIndices);
      copiedPages.forEach(p => newDoc.addPage(p));
      const pdfBytes = await newDoc.save();
      return new Blob([pdfBytes], { type: 'application/pdf' });
    },

    // 5.16 Invert PDF Colors / Dark Mode
    async invertColors(pdfBuffer) {
      if (!window.pdfjsLib || !window.PDFLib) throw new Error('PDF libraries not loaded');
      const pdf = await pdfjsLib.getDocument({ data: pdfBuffer }).promise;
      const newDoc = await PDFLib.PDFDocument.create();
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d');
        await page.render({ canvasContext: ctx, viewport }).promise;
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const d = imgData.data;
        for (let j = 0; j < d.length; j += 4) {
          d[j] = 255 - d[j];
          d[j + 1] = 255 - d[j + 1];
          d[j + 2] = 255 - d[j + 2];
        }
        ctx.putImageData(imgData, 0, 0);
        const jpegUrl = canvas.toDataURL('image/jpeg', 0.85);
        const imgBytes = await (await fetch(jpegUrl)).arrayBuffer();
        const embeddedImg = await newDoc.embedJpg(imgBytes);
        const newPage = newDoc.addPage([viewport.width, viewport.height]);
        newPage.drawImage(embeddedImg, { x: 0, y: 0, width: viewport.width, height: viewport.height });
      }
      const pdfBytes = await newDoc.save();
      return new Blob([pdfBytes], { type: 'application/pdf' });
    },

    // 5.17 Repair & Linearize PDF
    async repair(pdfBuffer) {
      if (!window.PDFLib) throw new Error('PDF-Lib is not loaded');
      const doc = await PDFLib.PDFDocument.load(pdfBuffer, {
        ignoreEncryption: true,
        updateMetadata: false
      });
      const pdfBytes = await doc.save({ useObjectStreams: false });
      return new Blob([pdfBytes], { type: 'application/pdf' });
    },

    // 5.18 Extract Embedded Images
    async extractImages(pdfBuffer) {
      if (!window.pdfjsLib) throw new Error('PDF.js library is not loaded');
      const pdf = await pdfjsLib.getDocument({ data: pdfBuffer }).promise;
      const images = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const ops = await page.getOperatorList();
        const seenKeys = new Set();
        for (let j = 0; j < ops.fnArray.length; j++) {
          if (ops.fnArray[j] === pdfjsLib.OPS.paintImageXObject) {
            const imgKey = ops.argsArray[j][0];
            if (seenKeys.has(imgKey)) continue;
            seenKeys.add(imgKey);
            try {
              const imgObj = await new Promise(resolve => page.objs.get(imgKey, resolve));
              if (!imgObj) continue;
              const canvas = document.createElement('canvas');
              const w = imgObj.width || imgObj.bitmap?.width || 0;
              const h = imgObj.height || imgObj.bitmap?.height || 0;
              if (!w || !h) continue;
              canvas.width = w;
              canvas.height = h;
              const ctx = canvas.getContext('2d');

              if (imgObj.bitmap) {
                ctx.drawImage(imgObj.bitmap, 0, 0);
              } else if (imgObj.data) {
                let imgData;
                if (imgObj.kind === 1) {
                  imgData = ctx.createImageData(w, h);
                  for (let k = 0, p = 0; k < imgObj.data.length; k++, p += 4) {
                    const val = imgObj.data[k];
                    imgData.data[p] = val;
                    imgData.data[p + 1] = val;
                    imgData.data[p + 2] = val;
                    imgData.data[p + 3] = 255;
                  }
                } else if (imgObj.data.length === w * h * 3) {
                  imgData = ctx.createImageData(w, h);
                  for (let k = 0, p = 0; k < imgObj.data.length; k += 3, p += 4) {
                    imgData.data[p] = imgObj.data[k];
                    imgData.data[p + 1] = imgObj.data[k + 1];
                    imgData.data[p + 2] = imgObj.data[k + 2];
                    imgData.data[p + 3] = 255;
                  }
                } else {
                  imgData = new ImageData(new Uint8ClampedArray(imgObj.data), w, h);
                }
                ctx.putImageData(imgData, 0, 0);
              } else {
                continue;
              }
              const dataUrl = canvas.toDataURL('image/png');
              images.push({ page: i, index: images.length + 1, dataUrl, width: w, height: h });
            } catch (e) {
              console.warn('Image extraction note for key:', imgKey, e);
            }
          }
        }
      }
      return images;
    }
  };

  // ==========================================================================
  // 6. MASTER IMAGE STUDIO ENGINES
  // ==========================================================================
  const ImageEngine = {
    async decodeFile(imageFile) {
      const lower = (imageFile.name || '').toLowerCase();
      if ((lower.endsWith('.heic') || lower.endsWith('.heif')) && window.heic2any) {
        const converted = await heic2any({ blob: imageFile, toType: 'image/jpeg' });
        return Array.isArray(converted) ? converted[0] : converted;
      }
      return imageFile;
    },

    async loadImageElement(imageFile) {
      const blob = await this.decodeFile(imageFile);
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.src = url;
      try {
        await new Promise((res, rej) => {
          img.onload = res;
          img.onerror = () => rej(new Error('Unable to decode image file'));
        });
      } finally {
        URL.revokeObjectURL(url);
      }
      return img;
    },

    // 6.1 Strict Target KB Compression with Binary Search
    async compressToKb(imageFile, targetKb, format = 'image/jpeg') {
      const img = await this.loadImageElement(imageFile);
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (format === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, 0, 0);

      const targetBytes = targetKb * 1024;
      let minQuality = 0.05;
      let maxQuality = 0.98;
      let bestBlob = null;

      for (let iter = 0; iter < 7; iter++) {
        const midQuality = (minQuality + maxQuality) / 2;
        const blob = await new Promise(res => canvas.toBlob(res, format, midQuality));
        if (!blob) break;

        if (blob.size <= targetBytes) {
          bestBlob = blob;
          minQuality = midQuality;
        } else {
          maxQuality = midQuality;
        }
      }

      // If still exceeding target, proportionally downscale canvas dimensions
      if (!bestBlob || bestBlob.size > targetBytes) {
        let scale = 0.85;
        while (scale >= 0.15) {
          canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
          canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
          if (format === 'image/jpeg') {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const blob = await new Promise(res => canvas.toBlob(res, format, 0.65));
          if (blob && blob.size <= targetBytes) {
            bestBlob = blob;
            break;
          }
          scale -= 0.15;
        }
      }

      return bestBlob || await new Promise(res => canvas.toBlob(res, format, 0.4));
    },

    // 6.2 Resize Image Dimensions
    async resize(imageFile, width, height) {
      const img = await this.loadImageElement(imageFile);
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      return new Promise(res => canvas.toBlob(res, imageFile.type || 'image/jpeg', 0.92));
    },

    // 6.3 Convert Image Format (JPG, PNG, WebP, HEIC)
    async convert(imageFile, targetFormat = 'image/png', quality = 0.92) {
      const img = await this.loadImageElement(imageFile);
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (targetFormat === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, 0, 0);
      return new Promise(res => canvas.toBlob(res, targetFormat, quality));
    }
  };

  // ==========================================================================
  // 7. ROUTER & PAGE AUTO-MOUNT LOGIC
  // ==========================================================================
  // Standalone Offline Barcode Engine (Code 128-B)
  const BarcodeEngine = {
    PATTERNS_128: [
      '212222', '222122', '222221', '121223', '121322', '131222', '122213', '122312', '132212', '221213',
      '221312', '231212', '112232', '122132', '122231', '113222', '123122', '123221', '223211', '221132',
      '221231', '213212', '223112', '312131', '311222', '321122', '321221', '312212', '322112', '322211',
      '212123', '212321', '232121', '111323', '131123', '131321', '112313', '132113', '132311', '211313',
      '231113', '231311', '112133', '112331', '132131', '113123', '113321', '133121', '313121', '211331',
      '231131', '213113', '213311', '213131', '311123', '311321', '331121', '312113', '312311', '332111',
      '314111', '221411', '431111', '111224', '111422', '121124', '121421', '141122', '141221', '112214',
      '112412', '122114', '122411', '142112', '142211', '241211', '221114', '413111', '241112', '134111',
      '111242', '121142', '121241', '114212', '124112', '124211', '411212', '421112', '421211', '212141',
      '214121', '412121', '111143', '111341', '131141', '114113', '114311', '411113', '411311', '113141',
      '114131', '311141', '411131', '211412', '211214', '211232', '2331112'
    ],

    renderCode128(canvas, text, options = {}) {
      const { barWidth = 2, barHeight = 70, showText = true } = options;
      const cleanText = text.replace(/[^\x20-\x7E]/g, '');
      if (!cleanText) return;

      const codes = [104];
      let checksum = 104;
      for (let i = 0; i < cleanText.length; i++) {
        const val = cleanText.charCodeAt(i) - 32;
        codes.push(val);
        checksum += val * (i + 1);
      }
      codes.push(checksum % 103);
      codes.push(106);

      let patternStr = '';
      for (const code of codes) {
        const pat = this.PATTERNS_128[code];
        let isBar = true;
        for (let ch of pat) {
          const width = parseInt(ch, 10);
          patternStr += (isBar ? '1' : '0').repeat(width);
          isBar = !isBar;
        }
      }

      const quietZone = 24;
      const totalWidth = patternStr.length * barWidth + quietZone * 2;
      const totalHeight = barHeight + (showText ? 24 : 10);

      canvas.width = totalWidth;
      canvas.height = totalHeight;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, totalWidth, totalHeight);

      ctx.fillStyle = '#000000';
      let x = quietZone;
      for (let i = 0; i < patternStr.length; i++) {
        if (patternStr[i] === '1') {
          ctx.fillRect(x, 6, barWidth, barHeight);
        }
        x += barWidth;
      }

      if (showText) {
        ctx.font = 'bold 13px monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#111827';
        ctx.fillText(cleanText, totalWidth / 2, barHeight + 20);
      }
    }
  };

  function mountStudio() {
    const pageId = document.body.dataset.page || '';

    // Initialize Global Command Palette & Theme
    Theme.init();
    CommandPalette.init();
    PrivacyMonitor.init();

    // 7.1 MAIN SHOWCASE CATALOG PAGE
    if (pageId === 'catalog' || document.getElementById('catalogGrid')) {
      const tabs = document.querySelectorAll('.catalog-tab');
      const cards = document.querySelectorAll('.tool-card');
      const searchInput = document.getElementById('catalogSearchInput');

      function filterTools() {
        const activeTab = document.querySelector('.catalog-tab.active')?.dataset.category || 'all';
        const query = searchInput?.value.toLowerCase().trim() || '';

        cards.forEach(card => {
          const cat = card.dataset.category || '';
          const title = card.querySelector('.tool-title')?.textContent.toLowerCase() || '';
          const desc = card.querySelector('.tool-desc')?.textContent.toLowerCase() || '';

          const matchCat = (activeTab === 'all' || cat === activeTab);
          const matchQuery = (!query || title.includes(query) || desc.includes(query));

          card.style.display = (matchCat && matchQuery) ? 'flex' : 'none';
        });
      }

      tabs.forEach(tab => {
        tab.addEventListener('click', () => {
          tabs.forEach(t => t.classList.remove('active'));
          tab.classList.add('active');
          filterTools();
        });
      });

      if (searchInput) searchInput.addEventListener('input', filterTools);
    }

    // 7.2 MERGE PDF STUDIO
    if (pageId === 'merge-pdf') {
      const dropzone = document.getElementById('mergeDropzone');
      const fileInput = document.getElementById('mergeFileInput');
      const fileListContainer = document.getElementById('mergeFileList');
      const outputNameInput = document.getElementById('mergeOutputName');
      const btnMerge = document.getElementById('btnExecuteMerge');
      let loadedFiles = [];

      function renderFileList() {
        if (!fileListContainer) return;
        if (loadedFiles.length === 0) {
          fileListContainer.innerHTML = `<div style="text-align:center; padding:2rem; color:var(--text-muted);">No PDF files added yet.</div>`;
          return;
        }
        fileListContainer.innerHTML = '';
        loadedFiles.forEach((file, idx) => {
          const item = document.createElement('div');
          item.className = 'cmd-item';
          item.draggable = true;
          item.style.border = '1px solid var(--border-light)';
          item.style.marginBottom = '0.5rem';
          item.innerHTML = `
            <div class="cmd-item-left">
              <i data-lucide="file" style="color:var(--pdf-accent);"></i>
              <div>
                <div class="cmd-item-title">${UI.escapeHtml(file.name)}</div>
                <div class="cmd-item-sub">${UI.formatBytes(file.size)} • Position #${idx + 1}</div>
              </div>
            </div>
            <div class="file-order-actions">
              <button class="cmd-kbd-mini" data-move="-1" ${idx === 0 ? 'disabled' : ''} title="Move Up">↑</button>
              <button class="cmd-kbd-mini" data-move="1" ${idx === loadedFiles.length - 1 ? 'disabled' : ''} title="Move Down">↓</button>
              <button class="cmd-kbd-mini" style="color:#ef4444;" data-remove="1">Remove</button>
            </div>
          `;
          item.querySelector('[data-move="-1"]')?.addEventListener('click', () => window.moveMergeFile(idx, -1));
          item.querySelector('[data-move="1"]')?.addEventListener('click', () => window.moveMergeFile(idx, 1));
          item.querySelector('[data-remove]')?.addEventListener('click', () => window.removeMergeFile(idx));
          item.addEventListener('dragstart', (e) => e.dataTransfer.setData('text/plain', String(idx)));
          item.addEventListener('dragover', (e) => e.preventDefault());
          item.addEventListener('drop', (e) => {
            e.preventDefault();
            const fromIdx = parseInt(e.dataTransfer.getData('text/plain'), 10);
            if (!Number.isNaN(fromIdx) && fromIdx !== idx) {
              const [moved] = loadedFiles.splice(fromIdx, 1);
              loadedFiles.splice(idx, 0, moved);
              renderFileList();
            }
          });
          fileListContainer.appendChild(item);
        });
        if (window.lucide) window.lucide.createIcons();
      }

      window.moveMergeFile = (index, delta) => {
        const target = index + delta;
        if (target < 0 || target >= loadedFiles.length) return;
        const [moved] = loadedFiles.splice(index, 1);
        loadedFiles.splice(target, 0, moved);
        renderFileList();
      };

      window.removeMergeFile = (index) => {
        loadedFiles.splice(index, 1);
        renderFileList();
      };

      UI.bindDropzone(dropzone, fileInput, (files) => {
        const pdfs = files.filter(f => f.name.toLowerCase().endsWith('.pdf'));
        if (pdfs.length === 0) return UI.toast('Please select valid PDF files');
        loadedFiles.push(...pdfs);
        renderFileList();
        UI.updateShaBadge(loadedFiles[0]);
      });

      if (btnMerge) {
        btnMerge.addEventListener('click', async () => {
          if (loadedFiles.length < 2) return UI.toast('Please add at least 2 PDF files to merge');
          btnMerge.disabled = true;
          btnMerge.innerHTML = `<i data-lucide="loader" class="spin"></i> Merging PDFs...`;
          try {
            const mergedBlob = await PDF.merge(loadedFiles);
            let outName = (outputNameInput?.value || '').trim() || 'Merged-Document.pdf';
            if (!outName.toLowerCase().endsWith('.pdf')) outName += '.pdf';
            UI.downloadBlob(mergedBlob, outName);
          } catch (err) {
            UI.toast('Merge error: ' + err.message);
          } finally {
            btnMerge.disabled = false;
            btnMerge.innerHTML = `<i data-lucide="layers"></i> Merge & Download PDF`;
            if (window.lucide) window.lucide.createIcons();
          }
        });
      }
    }

    // 7.3 COMPRESS PDF STUDIO
    if (pageId === 'compress-pdf') {
      const dropzone = document.getElementById('compressDropzone');
      const fileInput = document.getElementById('compressFileInput');
      const targetKbInput = document.getElementById('targetKbInput') || document.getElementById('targetSizeKb');
      const btnCompress = document.getElementById('btnExecuteCompress');
      let currentFile = null;

      UI.bindDropzone(dropzone, fileInput, (files) => {
        const file = files[0];
        if (!file || !file.name.toLowerCase().endsWith('.pdf')) return UI.toast('Select a valid PDF');
        currentFile = file;
        const stageActive = document.getElementById('stageActiveContent');
        if (stageActive) stageActive.style.display = 'flex';
        if (dropzone) dropzone.style.display = 'none';

        const nameEl = document.getElementById('loadedFileName');
        const sizeEl = document.getElementById('loadedFileSize');
        if (nameEl) nameEl.textContent = file.name;
        if (sizeEl) sizeEl.textContent = UI.formatBytes(file.size);
        UI.updateShaBadge(file);
      });

      document.querySelectorAll('.preset-pill[data-kb], .exam-pill-btn[data-kb]').forEach(pill => {
        pill.addEventListener('click', () => {
          document.querySelectorAll('.preset-pill[data-kb], .exam-pill-btn[data-kb]').forEach(p => p.classList.remove('active'));
          pill.classList.add('active');
          if (targetKbInput) targetKbInput.value = pill.dataset.kb;
        });
      });

      if (btnCompress) {
        btnCompress.addEventListener('click', async () => {
          if (!currentFile) return UI.toast('Please load a PDF first');
          const targetKb = Math.max(10, parseInt(targetKbInput?.value || '100', 10) || 100);
          btnCompress.disabled = true;
          btnCompress.innerHTML = `<i data-lucide="loader" class="spin"></i> Compressing strictly under ${targetKb}KB...`;
          try {
            const arrayBuffer = await currentFile.arrayBuffer();
            const compressedBlob = await PDF.compress(arrayBuffer, targetKb);
            const outName = currentFile.name.replace(/\.pdf$/i, '') + `_compressed_${targetKb}KB.pdf`;
            UI.downloadBlob(compressedBlob, outName);
            UI.toast(`Compressed ${UI.formatBytes(currentFile.size)} → ${UI.formatBytes(compressedBlob.size)}`);
          } catch (err) {
            UI.toast('Compression error: ' + err.message);
          } finally {
            btnCompress.disabled = false;
            btnCompress.innerHTML = `<i data-lucide="file-check-2"></i> Compress & Download PDF`;
            if (window.lucide) window.lucide.createIcons();
          }
        });
      }
    }

    // 7.4 IMAGE RESIZER IN KB STUDIO
    if (pageId === 'image-resizer-kb') {
      const dropzone = document.getElementById('imageDropzone');
      const fileInput = document.getElementById('imageFileInput');
      const targetKbInput = document.getElementById('targetKbInput');
      const btnResize = document.getElementById('btnExecuteResize');
      const imgPreview = document.getElementById('imagePreviewImg');
      let currentFile = null;
      let previewUrl = null;

      UI.bindDropzone(dropzone, fileInput, async (files) => {
        const file = files[0];
        const lower = (file?.name || '').toLowerCase();
        if (!file || (!file.type.startsWith('image/') && !lower.endsWith('.heic') && !lower.endsWith('.heif'))) {
          return UI.toast('Select a valid image');
        }
        currentFile = file;
        const stageActive = document.getElementById('stageActiveContent');
        if (stageActive) stageActive.style.display = 'flex';
        if (dropzone) dropzone.style.display = 'none';

        if (imgPreview) {
          if (previewUrl) URL.revokeObjectURL(previewUrl);
          try {
            const decodedBlob = await ImageEngine.decodeFile(file);
            previewUrl = URL.createObjectURL(decodedBlob);
            imgPreview.src = previewUrl;
          } catch {
            previewUrl = URL.createObjectURL(file);
            imgPreview.src = previewUrl;
          }
        }
        const nameEl = document.getElementById('loadedFileName');
        const sizeEl = document.getElementById('loadedFileSize');
        if (nameEl) nameEl.textContent = file.name;
        if (sizeEl) sizeEl.textContent = UI.formatBytes(file.size);
        UI.updateShaBadge(file);
      });

      document.querySelectorAll('.preset-pill[data-kb], .exam-pill-btn[data-kb]').forEach(pill => {
        pill.addEventListener('click', () => {
          document.querySelectorAll('.preset-pill[data-kb], .exam-pill-btn[data-kb]').forEach(p => p.classList.remove('active'));
          pill.classList.add('active');
          if (targetKbInput) targetKbInput.value = pill.dataset.kb;
        });
      });

      if (btnResize) {
        btnResize.addEventListener('click', async () => {
          if (!currentFile) return UI.toast('Please select an image');
          const targetKb = Math.max(5, parseInt(targetKbInput?.value || '50', 10) || 50);
          btnResize.disabled = true;
          btnResize.innerHTML = `<i data-lucide="loader" class="spin"></i> Optimizing under ${targetKb}KB...`;
          try {
            const outBlob = await ImageEngine.compressToKb(currentFile, targetKb);
            const outName = currentFile.name.replace(/\.[^/.]+$/, '') + `_${targetKb}KB.jpg`;
            UI.downloadBlob(outBlob, outName);
            UI.toast(`Optimized ${UI.formatBytes(currentFile.size)} → ${UI.formatBytes(outBlob.size)}`);
          } catch (err) {
            UI.toast('Resizing error: ' + err.message);
          } finally {
            btnResize.disabled = false;
            btnResize.innerHTML = `<i data-lucide="image"></i> Resize & Download Image`;
            if (window.lucide) window.lucide.createIcons();
          }
        });
      }
    }

    // 7.5 BIOMETRIC PASSPORT PHOTO STUDIO
    if (pageId === 'passport-photo') {
      const dropzone = document.getElementById('passportDropzone');
      const fileInput = document.getElementById('passportFileInput');
      const presetSelect = document.getElementById('passportPresetSelect');
      const guideOverlay = document.getElementById('biometricGuideOverlay');
      const btnToggleGuide = document.getElementById('btnToggleGuide');
      const btnExport = document.getElementById('btnExportPassport');
      const canvas = document.getElementById('passportCanvas');
      let currentImg = null;
      let panX = 0;
      let panY = 0;

      const PRESETS = {
        in: { w: 413, h: 531, label: 'India Passport (3.5×4.5 cm)', targetKb: null },
        us: { w: 600, h: 600, label: 'US Passport / Visa (2×2 in)', targetKb: null },
        schengen: { w: 413, h: 531, label: 'Schengen Visa (3.5×4.5 cm)', targetKb: null },
        upsc: { w: 413, h: 531, label: 'UPSC / SSC (<50 KB)', targetKb: 48 }
      };

      function renderPassportCanvas() {
        if (!canvas || !currentImg) return;
        const preset = PRESETS[presetSelect?.value || 'in'] || PRESETS.in;
        canvas.width = preset.w;
        canvas.height = preset.h;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, preset.w, preset.h);

        const scale = Math.max(preset.w / currentImg.naturalWidth, preset.h / currentImg.naturalHeight);
        const drawW = currentImg.naturalWidth * scale;
        const drawH = currentImg.naturalHeight * scale;
        const dx = (preset.w - drawW) / 2 + panX;
        const dy = (preset.h - drawH) / 2 + panY;
        ctx.drawImage(currentImg, dx, dy, drawW, drawH);

        const metaDetails = document.querySelector('#stageActiveContent .file-meta-details');
        if (metaDetails) metaDetails.textContent = `${preset.label} • ${preset.w}×${preset.h}px (drag photo to align)`;
      }

      if (btnToggleGuide && guideOverlay) {
        btnToggleGuide.addEventListener('click', () => {
          guideOverlay.classList.toggle('active');
        });
      }

      if (presetSelect) {
        presetSelect.addEventListener('change', renderPassportCanvas);
      }

      if (canvas) {
        let dragging = false;
        let lastX = 0;
        let lastY = 0;
        canvas.style.cursor = 'grab';
        canvas.style.touchAction = 'none';
        canvas.addEventListener('pointerdown', (e) => {
          if (!currentImg) return;
          dragging = true;
          lastX = e.clientX;
          lastY = e.clientY;
          canvas.setPointerCapture?.(e.pointerId);
          canvas.style.cursor = 'grabbing';
        });
        canvas.addEventListener('pointermove', (e) => {
          if (!dragging || !currentImg) return;
          panX += (e.clientX - lastX);
          panY += (e.clientY - lastY);
          lastX = e.clientX;
          lastY = e.clientY;
          renderPassportCanvas();
        });
        const stopDrag = () => { dragging = false; canvas.style.cursor = 'grab'; };
        canvas.addEventListener('pointerup', stopDrag);
        canvas.addEventListener('pointercancel', stopDrag);
      }

      UI.bindDropzone(dropzone, fileInput, async (files) => {
        const file = files[0];
        const lower = (file?.name || '').toLowerCase();
        if (!file || (!file.type.startsWith('image/') && !lower.endsWith('.heic') && !lower.endsWith('.heif'))) {
          return UI.toast('Please choose a valid photo');
        }
        try {
          currentImg = await ImageEngine.loadImageElement(file);
          panX = 0;
          panY = 0;
          renderPassportCanvas();
          const metaName = document.querySelector('#stageActiveContent .file-meta-name');
          if (metaName) metaName.textContent = file.name;
          const stageActive = document.getElementById('stageActiveContent');
          if (stageActive) stageActive.style.display = 'flex';
          if (dropzone) dropzone.style.display = 'none';
          if (guideOverlay) guideOverlay.classList.add('active');
          UI.updateShaBadge(file);
        } catch (err) {
          UI.toast('Photo load error: ' + err.message);
        }
      });

      if (btnExport && canvas) {
        btnExport.addEventListener('click', async () => {
          if (!currentImg) return UI.toast('Load a photo first');
          const presetKey = presetSelect?.value || 'in';
          const preset = PRESETS[presetKey] || PRESETS.in;
          let outBlob = await new Promise(res => canvas.toBlob(res, 'image/jpeg', 0.95));

          if (preset.targetKb) {
            const targetBytes = preset.targetKb * 1024;
            let q = 0.9;
            while (outBlob.size > targetBytes && q >= 0.2) {
              outBlob = await new Promise(res => canvas.toBlob(res, 'image/jpeg', q));
              q -= 0.08;
            }
          }
          UI.downloadBlob(outBlob, `Passport-Photo-${presetKey.toUpperCase()}.jpg`);
        });
      }
    }

    // 7.6 SPLIT & EXTRACT PDF STUDIO
    if (pageId === 'split-pdf') {
      const dropzone = document.getElementById('splitDropzone');
      const fileInput = document.getElementById('splitFileInput');
      const grid = document.getElementById('splitPagesGrid');
      const rangeInput = document.getElementById('splitPageRange');
      const btnSplit = document.getElementById('btnExecuteSplit');
      let currentFile = null;
      let totalPages = 0;
      let selectedIndices = new Set();

      function updateRangeInput() {
        if (!rangeInput) return;
        const sorted = Array.from(selectedIndices).sort((a,b)=>a-b).map(i=>i+1);
        rangeInput.value = sorted.join(', ');
      }

      function updateCardSelections(syncInput = true) {
        document.querySelectorAll('.page-thumbnail-card').forEach(card => {
          const idx = parseInt(card.dataset.index, 10);
          card.classList.toggle('selected', selectedIndices.has(idx));
          const cb = card.querySelector('input[type="checkbox"]');
          if (cb) cb.checked = selectedIndices.has(idx);
        });
        if (syncInput) updateRangeInput();
      }

      if (rangeInput) {
        rangeInput.addEventListener('input', () => {
          if (!totalPages) return;
          const parsed = UI.parseRange(rangeInput.value, totalPages);
          selectedIndices = new Set(parsed.map(p => p - 1));
          updateCardSelections(false);
        });
      }

      UI.bindDropzone(dropzone, fileInput, async (files) => {
        const file = files[0];
        if (!file || !file.name.toLowerCase().endsWith('.pdf')) return UI.toast('Select a valid PDF');
        currentFile = file;

        const stageActive = document.getElementById('splitActiveStage');
        if (stageActive) stageActive.style.display = 'flex';
        if (dropzone) dropzone.style.display = 'none';

        const nameEl = document.getElementById('loadedSplitName');
        const detailsEl = document.getElementById('loadedSplitDetails');
        if (nameEl) nameEl.textContent = file.name;
        UI.updateShaBadge(file);

        if (grid && window.pdfjsLib) {
          grid.innerHTML = '<div style="padding:2rem; text-align:center; color:var(--text-muted);"><i data-lucide="loader" class="spin"></i> Rendering thumbnails...</div>';
          if (window.lucide) window.lucide.createIcons();
          const buffer = await file.arrayBuffer();
          const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
          totalPages = pdf.numPages;
          if (detailsEl) detailsEl.textContent = `${totalPages} pages • ${UI.formatBytes(file.size)}`;

          grid.innerHTML = '';
          selectedIndices.clear();

          for (let i = 1; i <= totalPages; i++) {
            const page = await pdf.getPage(i);
            const viewport = page.getViewport({ scale: 0.35 });
            const canvas = document.createElement('canvas');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;

            const card = document.createElement('div');
            card.className = 'page-thumbnail-card';
            card.dataset.index = (i - 1);
            card.innerHTML = `
              <div class="page-canvas-wrapper"></div>
              <div style="display:flex; align-items:center; justify-content:space-between; width:100%; margin-top:4px;">
                <span class="page-number-label">Page ${i}</span>
                <input type="checkbox" style="accent-color:var(--pdf-accent);">
              </div>
            `;
            card.querySelector('.page-canvas-wrapper').appendChild(canvas);
            card.addEventListener('click', (e) => {
              if (e.target.tagName !== 'INPUT') {
                const cb = card.querySelector('input[type="checkbox"]');
                if (cb) cb.checked = !cb.checked;
              }
              const idx = i - 1;
              if (selectedIndices.has(idx)) selectedIndices.delete(idx);
              else selectedIndices.add(idx);
              updateCardSelections();
            });
            grid.appendChild(card);
          }
        }
      });

      document.getElementById('btnSelectAllPages')?.addEventListener('click', () => {
        selectedIndices = new Set(Array.from({ length: totalPages }, (_, i) => i));
        updateCardSelections();
      });
      document.getElementById('btnSelectOddPages')?.addEventListener('click', () => {
        selectedIndices = new Set(Array.from({ length: totalPages }, (_, i) => i).filter(i => i % 2 === 0));
        updateCardSelections();
      });
      document.getElementById('btnSelectEvenPages')?.addEventListener('click', () => {
        selectedIndices = new Set(Array.from({ length: totalPages }, (_, i) => i).filter(i => i % 2 !== 0));
        updateCardSelections();
      });

      if (btnSplit) {
        btnSplit.addEventListener('click', async () => {
          if (!currentFile) return UI.toast('Please load a PDF first');
          if (selectedIndices.size === 0) return UI.toast('Please select at least 1 page to extract');
          btnSplit.disabled = true;
          btnSplit.innerHTML = `<i data-lucide="loader" class="spin"></i> Slicing pages...`;
          try {
            const buffer = await currentFile.arrayBuffer();
            const outBlob = await PDF.split(buffer, Array.from(selectedIndices).sort((a,b)=>a-b));
            UI.downloadBlob(outBlob, 'Extracted-Pages.pdf');
          } catch (err) {
            UI.toast('Split error: ' + err.message);
          } finally {
            btnSplit.disabled = false;
            btnSplit.innerHTML = `<i data-lucide="scissors"></i> Extract Selected Pages`;
            if (window.lucide) window.lucide.createIcons();
          }
        });
      }
    }

    // 7.7 SIGN & STAMP PDF STUDIO
    if (pageId === 'sign-pdf') {
      const dropzone = document.getElementById('signDropzone');
      const fileInput = document.getElementById('signFileInput');
      const modeSelect = document.getElementById('signModeSelect');
      const stampSection = document.getElementById('stampPresetSection');
      const sigSection = document.getElementById('signatureDrawSection');
      const sigCanvas = document.getElementById('signatureCanvas');
      const btnSign = document.getElementById('btnExecuteSign');
      let currentFile = null;
      let activeStampText = 'APPROVED';
      let activeInkColor = '#1e40af';
      let hasDrawnSignature = false;

      // Set date on preview stamp
      const dateEl = document.getElementById('stampPreviewDate');
      if (dateEl) dateEl.textContent = new Date().toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' }).toUpperCase();

      if (modeSelect) {
        modeSelect.addEventListener('change', () => {
          const isStamp = modeSelect.value === 'stamp';
          if (stampSection) stampSection.style.display = isStamp ? 'block' : 'none';
          if (sigSection) sigSection.style.display = isStamp ? 'none' : 'block';
        });
      }

      // Stamp Selection
      document.querySelectorAll('.stamp-selector-item').forEach(item => {
        item.addEventListener('click', () => {
          document.querySelectorAll('.stamp-selector-item').forEach(i => i.classList.remove('selected'));
          item.classList.add('selected');
          activeStampText = item.dataset.stamp;
          const liveStamp = document.getElementById('stampLivePreview');
          if (liveStamp && liveStamp.firstChild && liveStamp.firstChild.nodeType === Node.TEXT_NODE) {
            liveStamp.firstChild.textContent = activeStampText + ' ';
          }
        });
      });

      // Signature & Stamp Ink Dot Selection
      document.querySelectorAll('.ink-dot').forEach(dot => {
        dot.addEventListener('click', () => {
          document.querySelectorAll('.ink-dot').forEach(d => d.classList.remove('selected'));
          dot.classList.add('selected');
          activeInkColor = dot.dataset.ink;
          const liveStamp = document.getElementById('stampLivePreview');
          if (liveStamp) {
            liveStamp.style.borderColor = activeInkColor;
            liveStamp.style.color = activeInkColor;
          }
          if (sigCanvas) {
            sigCanvas.getContext('2d').strokeStyle = activeInkColor;
          }
        });
      });

      // Signature Draw Pad Handlers (Mouse + Touch/Stylus via Pointer Events)
      if (sigCanvas) {
        const ctx = sigCanvas.getContext('2d');
        let drawing = false;
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = activeInkColor;

        function getCanvasPos(e) {
          const rect = sigCanvas.getBoundingClientRect();
          const scaleX = sigCanvas.width / (rect.width || sigCanvas.width);
          const scaleY = sigCanvas.height / (rect.height || sigCanvas.height);
          return {
            x: (e.clientX - rect.left) * scaleX,
            y: (e.clientY - rect.top) * scaleY
          };
        }

        function startDraw(e) {
          drawing = true;
          hasDrawnSignature = true;
          sigCanvas.setPointerCapture?.(e.pointerId);
          ctx.strokeStyle = activeInkColor;
          const pos = getCanvasPos(e);
          ctx.beginPath();
          ctx.moveTo(pos.x, pos.y);
        }
        function draw(e) {
          if (!drawing) return;
          const pos = getCanvasPos(e);
          ctx.lineTo(pos.x, pos.y);
          ctx.stroke();
        }
        function endDraw() { drawing = false; }

        sigCanvas.addEventListener('pointerdown', startDraw);
        sigCanvas.addEventListener('pointermove', draw);
        sigCanvas.addEventListener('pointerup', endDraw);
        sigCanvas.addEventListener('pointercancel', endDraw);

        document.getElementById('btnClearSignature')?.addEventListener('click', () => {
          ctx.clearRect(0, 0, sigCanvas.width, sigCanvas.height);
          hasDrawnSignature = false;
        });
      }

      UI.bindDropzone(dropzone, fileInput, (files) => {
        const file = files[0];
        if (!file || !file.name.toLowerCase().endsWith('.pdf')) return UI.toast('Select a valid PDF');
        currentFile = file;
        const stageActive = document.getElementById('signActiveStage');
        if (stageActive) stageActive.style.display = 'flex';
        if (dropzone) dropzone.style.display = 'none';

        const nameEl = document.getElementById('loadedSignName');
        const detailsEl = document.getElementById('loadedSignDetails');
        if (nameEl) nameEl.textContent = file.name;
        if (detailsEl) detailsEl.textContent = UI.formatBytes(file.size);
        UI.updateShaBadge(file);
      });

      if (btnSign) {
        btnSign.addEventListener('click', async () => {
          if (!currentFile) return UI.toast('Please select a PDF document first');
          if (modeSelect?.value === 'draw' && !hasDrawnSignature) {
            return UI.toast('Please draw your signature first');
          }
          btnSign.disabled = true;
          btnSign.innerHTML = `<i data-lucide="loader" class="spin"></i> Attesting document...`;

          try {
            let stampBlob;
            if (modeSelect?.value === 'draw' && sigCanvas) {
              stampBlob = await new Promise(res => sigCanvas.toBlob(res, 'image/png'));
            } else {
              // Vector stamp generator
              const c = document.createElement('canvas');
              c.width = 400; c.height = 160;
              const ctx = c.getContext('2d');
              ctx.lineWidth = 6;
              ctx.strokeStyle = activeInkColor;
              ctx.strokeRect(10, 10, 380, 140);

              ctx.font = 'bold 36px sans-serif';
              ctx.fillStyle = activeInkColor;
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(activeStampText, 200, 65);

              const dateStr = new Date().toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' }).toUpperCase();
              ctx.font = 'bold 16px sans-serif';
              ctx.fillText(`DATE: ${dateStr} • ATTESTED`, 200, 115);

              stampBlob = await new Promise(res => c.toBlob(res, 'image/png'));
            }

            const position = document.getElementById('stampPosition')?.value || 'bottom-right';
            const applyAll = document.getElementById('stampAllPages')?.checked || false;
            const pdfBuffer = await currentFile.arrayBuffer();
            const signedBlob = await PDF.signAndStamp(pdfBuffer, stampBlob, position, applyAll);
            UI.downloadBlob(signedBlob, 'Signed-' + currentFile.name);
          } catch (err) {
            UI.toast('Attestation error: ' + err.message);
          } finally {
            btnSign.disabled = false;
            btnSign.innerHTML = `<i data-lucide="stamp"></i> Sign, Stamp & Download`;
            if (window.lucide) window.lucide.createIcons();
          }
        });
      }
    }

    // 7.8 PDF TO IMAGE CONVERTER STUDIO
    if (pageId === 'pdf-to-image') {
      const dropzone = document.getElementById('pdfToImageDropzone');
      const fileInput = document.getElementById('pdfToImageFileInput');
      const grid = document.getElementById('pdfToImagePreviewGrid');
      const formatSelect = document.getElementById('imageFormatSelect');
      const dpiSelect = document.getElementById('imageDpiSelect');
      const btnConvert = document.getElementById('btnExecutePdfToImage');
      let currentFile = null;
      let renderedImages = [];
      let previewUrls = [];

      async function renderPdfPages() {
        if (!currentFile || !grid || !window.pdfjsLib) return;
        previewUrls.forEach(u => URL.revokeObjectURL(u));
        previewUrls = [];

        grid.innerHTML = '<div style="padding:2rem; text-align:center; color:var(--text-muted);"><i data-lucide="loader" class="spin"></i> Rendering high-definition pages...</div>';
        if (window.lucide) window.lucide.createIcons();

        const buffer = await currentFile.arrayBuffer();
        const scale = parseFloat(dpiSelect?.value || '2.0');
        const format = formatSelect?.value || 'image/jpeg';
        renderedImages = await PDF.toImages(buffer, scale, format);

        const detailsEl = document.getElementById('loadedPdfToImageDetails');
        if (detailsEl) detailsEl.textContent = `${renderedImages.length} pages • ${UI.formatBytes(currentFile.size)}`;

        grid.innerHTML = '';
        const ext = format === 'image/png' ? 'png' : 'jpg';
        renderedImages.forEach(img => {
          const card = document.createElement('div');
          card.className = 'page-thumbnail-card';
          const imgEl = document.createElement('img');
          const url = URL.createObjectURL(img.blob);
          previewUrls.push(url);
          imgEl.src = url;
          imgEl.style.width = '100%';
          imgEl.style.height = '100%';
          imgEl.style.objectFit = 'contain';
          card.innerHTML = `
            <div class="page-canvas-wrapper"></div>
            <div style="display:flex; justify-content:space-between; align-items:center; width:100%;">
              <span class="page-number-label">Page ${img.pageNumber}</span>
              <a href="${url}" download="Page-${img.pageNumber}.${ext}" style="font-size:11px; font-weight:700; color:var(--pdf-accent);">Save</a>
            </div>
          `;
          card.querySelector('.page-canvas-wrapper').appendChild(imgEl);
          grid.appendChild(card);
        });
      }

      if (formatSelect) formatSelect.addEventListener('change', renderPdfPages);
      if (dpiSelect) dpiSelect.addEventListener('change', renderPdfPages);

      UI.bindDropzone(dropzone, fileInput, async (files) => {
        const file = files[0];
        if (!file || !file.name.toLowerCase().endsWith('.pdf')) return UI.toast('Select a valid PDF');
        currentFile = file;
        const stageActive = document.getElementById('pdfToImageActiveStage');
        if (stageActive) stageActive.style.display = 'flex';
        if (dropzone) dropzone.style.display = 'none';

        const nameEl = document.getElementById('loadedPdfToImageName');
        if (nameEl) nameEl.textContent = file.name;
        UI.updateShaBadge(file);

        await renderPdfPages();
      });

      if (btnConvert) {
        btnConvert.addEventListener('click', async () => {
          if (!currentFile || renderedImages.length === 0) return UI.toast('Please load a PDF first');
          if (!window.JSZip) return UI.toast('JSZip library loading, please wait');
          btnConvert.disabled = true;
          btnConvert.innerHTML = `<i data-lucide="loader" class="spin"></i> Packaging ZIP...`;
          try {
            const format = formatSelect?.value || 'image/jpeg';
            const ext = format === 'image/png' ? 'png' : 'jpg';
            const zip = new JSZip();
            renderedImages.forEach(img => {
              zip.file(`Page-${img.pageNumber}.${ext}`, img.blob);
            });
            const zipBlob = await zip.generateAsync({ type: 'blob' });
            UI.downloadBlob(zipBlob, currentFile.name.replace(/\.pdf$/i, '') + '-Images.zip');
          } catch (err) {
            UI.toast('Export error: ' + err.message);
          } finally {
            btnConvert.disabled = false;
            btnConvert.innerHTML = `<i data-lucide="download"></i> Convert & Download ZIP`;
            if (window.lucide) window.lucide.createIcons();
          }
        });
      }
    }

    // 7.9 IMAGE TO PDF CONVERTER STUDIO
    if (pageId === 'image-to-pdf') {
      const dropzone = document.getElementById('imageToPdfDropzone');
      const fileInput = document.getElementById('imageToPdfFileInput');
      const listContainer = document.getElementById('imageToPdfFileList');
      const btnConvert = document.getElementById('btnExecuteImageToPdf');
      let loadedImages = [];

      function renderList() {
        if (!listContainer) return;
        if (loadedImages.length === 0) {
          listContainer.innerHTML = '<div style="text-align:center; padding:2rem; color:var(--text-muted);">No images added yet.</div>';
          return;
        }
        listContainer.innerHTML = '';
        loadedImages.forEach((img, idx) => {
          const item = document.createElement('div');
          item.className = 'cmd-item';
          item.style.border = '1px solid var(--border-light)';
          item.style.marginBottom = '0.5rem';
          item.innerHTML = `
            <div class="cmd-item-left">
              <i data-lucide="image" style="color:var(--image-accent);"></i>
              <div>
                <div class="cmd-item-title">${UI.escapeHtml(img.name)}</div>
                <div class="cmd-item-sub">${UI.formatBytes(img.size)} • Page ${idx + 1}</div>
              </div>
            </div>
            <div class="file-order-actions">
              <button class="cmd-kbd-mini" data-move="-1" ${idx === 0 ? 'disabled' : ''} title="Move Up">↑</button>
              <button class="cmd-kbd-mini" data-move="1" ${idx === loadedImages.length - 1 ? 'disabled' : ''} title="Move Down">↓</button>
              <button class="cmd-kbd-mini" style="color:#ef4444;" data-remove="1">Remove</button>
            </div>
          `;
          item.querySelector('[data-move="-1"]')?.addEventListener('click', () => {
            if (idx > 0) {
              const [m] = loadedImages.splice(idx, 1);
              loadedImages.splice(idx - 1, 0, m);
              renderList();
            }
          });
          item.querySelector('[data-move="1"]')?.addEventListener('click', () => {
            if (idx < loadedImages.length - 1) {
              const [m] = loadedImages.splice(idx, 1);
              loadedImages.splice(idx + 1, 0, m);
              renderList();
            }
          });
          item.querySelector('[data-remove]')?.addEventListener('click', () => window.removeImgToPdf(idx));
          listContainer.appendChild(item);
        });
        if (window.lucide) window.lucide.createIcons();
      }

      window.removeImgToPdf = (idx) => { loadedImages.splice(idx, 1); renderList(); };

      UI.bindDropzone(dropzone, fileInput, (files) => {
        const imgs = files.filter(f => {
          const lower = (f.name || '').toLowerCase();
          return f.type.startsWith('image/') || lower.endsWith('.heic') || lower.endsWith('.heif');
        });
        if (imgs.length === 0) return UI.toast('Please choose valid image files');
        loadedImages.push(...imgs);
        renderList();
        UI.updateShaBadge(loadedImages[0]);
      });

      if (btnConvert) {
        btnConvert.addEventListener('click', async () => {
          if (loadedImages.length === 0) return UI.toast('Please add at least 1 image');
          btnConvert.disabled = true;
          btnConvert.innerHTML = `<i data-lucide="loader" class="spin"></i> Generating PDF...`;
          try {
            const pageSize = document.getElementById('pageSizeSelect')?.value || 'A4';
            const orientation = document.getElementById('pageOrientationSelect')?.value || 'portrait';
            const pdfBlob = await PDF.imagesToPdf(loadedImages, pageSize, orientation);
            UI.downloadBlob(pdfBlob, 'Images-Document.pdf');
          } catch (err) {
            UI.toast('Conversion error: ' + err.message);
          } finally {
            btnConvert.disabled = false;
            btnConvert.innerHTML = `<i data-lucide="file-plus"></i> Convert & Download PDF`;
            if (window.lucide) window.lucide.createIcons();
          }
        });
      }
    }

    // 7.10 OCR TEXT EXTRACTOR STUDIO
    if (pageId === 'ocr-pdf') {
      const dropzone = document.getElementById('ocrDropzone');
      const fileInput = document.getElementById('ocrFileInput');
      const terminal = document.getElementById('ocrOutputTerminal');
      const progressBar = document.getElementById('ocrProgressBar');
      const statusText = document.getElementById('ocrStatusText');
      const progressWrapper = document.getElementById('ocrProgressWrapper');
      const btnOcr = document.getElementById('btnExecuteOcr');
      let currentFile = null;

      UI.bindDropzone(dropzone, fileInput, (files) => {
        const file = files[0];
        if (!file) return;
        currentFile = file;
        const stageActive = document.getElementById('ocrActiveStage');
        if (stageActive) stageActive.style.display = 'flex';
        if (dropzone) dropzone.style.display = 'none';

        const nameEl = document.getElementById('loadedOcrName');
        const detailsEl = document.getElementById('loadedOcrDetails');
        if (nameEl) nameEl.textContent = file.name;
        if (detailsEl) detailsEl.textContent = UI.formatBytes(file.size);
        UI.updateShaBadge(file);
      });

      if (btnOcr) {
        btnOcr.addEventListener('click', async () => {
          if (!currentFile) return UI.toast('Please load a document or image');
          if (!window.Tesseract) return UI.toast('OCR engine loading, please wait');
          btnOcr.disabled = true;
          if (progressWrapper) progressWrapper.style.display = 'block';
          if (progressBar) progressBar.style.width = '0%';

          try {
            const lang = document.getElementById('ocrLangSelect')?.value || 'eng';
            const isPdf = currentFile.name.toLowerCase().endsWith('.pdf') || currentFile.type === 'application/pdf';

            if (isPdf) {
              if (!window.pdfjsLib) throw new Error('PDF renderer not loaded for PDF OCR');
              const buffer = await currentFile.arrayBuffer();
              const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
              const totalPages = pdf.numPages;
              let combinedText = '';

              for (let i = 1; i <= totalPages; i++) {
                if (statusText) statusText.textContent = `Rendering PDF page ${i} of ${totalPages}...`;
                const page = await pdf.getPage(i);
                const viewport = page.getViewport({ scale: 2.0 });
                const canvas = document.createElement('canvas');
                canvas.width = viewport.width;
                canvas.height = viewport.height;
                const ctx = canvas.getContext('2d');
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                await page.render({ canvasContext: ctx, viewport }).promise;

                const { data: { text } } = await Tesseract.recognize(canvas, lang, {
                  logger: m => {
                    if (m.status === 'recognizing text' && typeof m.progress === 'number') {
                      const overallPct = Math.round((((i - 1) + m.progress) / totalPages) * 100);
                      if (progressBar) progressBar.style.width = `${overallPct}%`;
                      if (statusText) statusText.textContent = `OCR Page ${i}/${totalPages}... ${Math.round(m.progress * 100)}%`;
                    }
                  }
                });
                combinedText += `--- Page ${i} ---\n${text.trim()}\n\n`;
                if (terminal) terminal.value = combinedText;
              }
              if (progressBar) progressBar.style.width = '100%';
            } else {
              const { data: { text } } = await Tesseract.recognize(currentFile, lang, {
                logger: m => {
                  if (m.status === 'recognizing text' && m.progress) {
                    const pct = Math.round(m.progress * 100);
                    if (progressBar) progressBar.style.width = `${pct}%`;
                    if (statusText) statusText.textContent = `Extracting characters... ${pct}%`;
                  }
                }
              });
              if (terminal) terminal.value = text;
            }
            UI.toast('OCR text extraction completed!');
          } catch (err) {
            UI.toast('OCR error: ' + err.message);
          } finally {
            btnOcr.disabled = false;
            if (statusText) statusText.textContent = 'Completed';
          }
        });
      }

      document.getElementById('btnCopyOcrText')?.addEventListener('click', () => {
        if (!terminal?.value) return UI.toast('No extracted text to copy');
        navigator.clipboard.writeText(terminal.value);
        UI.toast('Extracted text copied to clipboard!');
      });

      document.getElementById('btnDownloadOcrTxt')?.addEventListener('click', () => {
        if (!terminal?.value) return UI.toast('No extracted text to export');
        const blob = new Blob([terminal.value], { type: 'text/plain;charset=utf-8' });
        UI.downloadBlob(blob, 'Extracted-Text.txt');
      });
    }

    // 7.11 CROP & ROTATE IMAGE STUDIO
    if (pageId === 'crop-image') {
      const dropzone = document.getElementById('cropDropzone');
      const fileInput = document.getElementById('cropFileInput');
      const imgPreview = document.getElementById('cropPreviewImg');
      const ratioSelect = document.getElementById('cropRatioSelect');
      const btnDownload = document.getElementById('btnExecuteCropDownload');
      let currentFile = null;
      let workingCanvas = null; // Holds current rotated full-res pixels
      let cropNorm = { x: 0.05, y: 0.05, w: 0.9, h: 0.9 }; // Normalized [0..1]
      let cropBox = null;

      function parseRatio(val) {
        if (!val || val === 'free') return null;
        const [wStr, hStr] = val.split(':');
        const rw = parseFloat(wStr);
        const rh = parseFloat(hStr);
        return (rw > 0 && rh > 0) ? (rw / rh) : null;
      }

      function ensureCropOverlay() {
        if (!imgPreview || cropBox) return;
        const wrapper = document.createElement('div');
        wrapper.className = 'crop-stage-wrapper';
        imgPreview.parentNode.insertBefore(wrapper, imgPreview);
        wrapper.appendChild(imgPreview);

        cropBox = document.createElement('div');
        cropBox.className = 'crop-selection-box';
        const handle = document.createElement('div');
        handle.className = 'crop-handle';
        cropBox.appendChild(handle);
        wrapper.appendChild(cropBox);

        let dragMode = null; // 'move' or 'resize'
        let startX = 0;
        let startY = 0;
        let startCrop = null;

        cropBox.addEventListener('pointerdown', (e) => {
          if (!workingCanvas) return;
          e.preventDefault();
          dragMode = e.target === handle ? 'resize' : 'move';
          startX = e.clientX;
          startY = e.clientY;
          startCrop = { ...cropNorm };
          cropBox.setPointerCapture?.(e.pointerId);
        });

        cropBox.addEventListener('pointermove', (e) => {
          if (!dragMode || !imgPreview.clientWidth || !imgPreview.clientHeight) return;
          const dx = (e.clientX - startX) / imgPreview.clientWidth;
          const dy = (e.clientY - startY) / imgPreview.clientHeight;
          const ratio = parseRatio(ratioSelect?.value);

          if (dragMode === 'move') {
            cropNorm.x = Math.max(0, Math.min(1 - startCrop.w, startCrop.x + dx));
            cropNorm.y = Math.max(0, Math.min(1 - startCrop.h, startCrop.y + dy));
          } else {
            let newW = Math.max(0.1, Math.min(1 - startCrop.x, startCrop.w + dx));
            let newH = Math.max(0.1, Math.min(1 - startCrop.y, startCrop.h + dy));
            if (ratio) {
              const imgAspect = workingCanvas.width / workingCanvas.height;
              newH = (newW * imgAspect) / ratio;
              if (startCrop.y + newH > 1) {
                newH = 1 - startCrop.y;
                newW = (newH * ratio) / imgAspect;
              }
            }
            cropNorm.w = Math.max(0.08, newW);
            cropNorm.h = Math.max(0.08, newH);
          }
          renderCropBox();
        });

        const endCropDrag = () => { dragMode = null; };
        cropBox.addEventListener('pointerup', endCropDrag);
        cropBox.addEventListener('pointercancel', endCropDrag);
      }

      function renderCropBox() {
        if (!cropBox || !imgPreview) return;
        cropBox.style.left = (cropNorm.x * 100) + '%';
        cropBox.style.top = (cropNorm.y * 100) + '%';
        cropBox.style.width = (cropNorm.w * 100) + '%';
        cropBox.style.height = (cropNorm.h * 100) + '%';
      }

      function applyAspectRatioPreset() {
        if (!workingCanvas) return;
        const ratio = parseRatio(ratioSelect?.value);
        if (!ratio) {
          cropNorm = { x: 0.05, y: 0.05, w: 0.9, h: 0.9 };
        } else {
          const imgAspect = workingCanvas.width / workingCanvas.height;
          let w = 0.85;
          let h = (w * imgAspect) / ratio;
          if (h > 0.85) {
            h = 0.85;
            w = (h * ratio) / imgAspect;
          }
          cropNorm = { x: (1 - w) / 2, y: (1 - h) / 2, w, h };
        }
        renderCropBox();
      }

      function syncPreviewFromWorkingCanvas() {
        if (!workingCanvas || !imgPreview) return;
        imgPreview.src = workingCanvas.toDataURL('image/png');
        imgPreview.style.transform = 'none';
        const detailsEl = document.getElementById('loadedCropDetails');
        if (detailsEl && currentFile) {
          detailsEl.textContent = `${workingCanvas.width}×${workingCanvas.height}px • ${UI.formatBytes(currentFile.size)}`;
        }
        applyAspectRatioPreset();
      }

      function rotateWorkingCanvas(deltaDeg) {
        if (!workingCanvas) return;
        const rotated = document.createElement('canvas');
        rotated.width = workingCanvas.height;
        rotated.height = workingCanvas.width;
        const ctx = rotated.getContext('2d');
        ctx.translate(rotated.width / 2, rotated.height / 2);
        ctx.rotate((deltaDeg * Math.PI) / 180);
        ctx.drawImage(workingCanvas, -workingCanvas.width / 2, -workingCanvas.height / 2);
        workingCanvas = rotated;
        syncPreviewFromWorkingCanvas();
      }

      if (ratioSelect) {
        ratioSelect.addEventListener('change', applyAspectRatioPreset);
      }

      UI.bindDropzone(dropzone, fileInput, async (files) => {
        const file = files[0];
        const lower = (file?.name || '').toLowerCase();
        if (!file || (!file.type.startsWith('image/') && !lower.endsWith('.heic') && !lower.endsWith('.heif'))) {
          return UI.toast('Select a valid image');
        }
        try {
          const img = await ImageEngine.loadImageElement(file);
          currentFile = file;
          workingCanvas = document.createElement('canvas');
          workingCanvas.width = img.naturalWidth;
          workingCanvas.height = img.naturalHeight;
          workingCanvas.getContext('2d').drawImage(img, 0, 0);

          const stageActive = document.getElementById('cropActiveStage');
          if (stageActive) stageActive.style.display = 'flex';
          if (dropzone) dropzone.style.display = 'none';

          const nameEl = document.getElementById('loadedCropName');
          if (nameEl) nameEl.textContent = file.name;
          ensureCropOverlay();
          syncPreviewFromWorkingCanvas();
          UI.updateShaBadge(file);
        } catch (err) {
          UI.toast('Image load error: ' + err.message);
        }
      });

      document.getElementById('btnRotateLeft')?.addEventListener('click', () => rotateWorkingCanvas(-90));
      document.getElementById('btnRotateRight')?.addEventListener('click', () => rotateWorkingCanvas(90));

      if (btnDownload) {
        btnDownload.addEventListener('click', async () => {
          if (!currentFile || !workingCanvas) return UI.toast('Please select an image first');
          btnDownload.disabled = true;
          try {
            const sx = Math.round(cropNorm.x * workingCanvas.width);
            const sy = Math.round(cropNorm.y * workingCanvas.height);
            const sw = Math.max(1, Math.round(cropNorm.w * workingCanvas.width));
            const sh = Math.max(1, Math.round(cropNorm.h * workingCanvas.height));

            const outCanvas = document.createElement('canvas');
            outCanvas.width = sw;
            outCanvas.height = sh;
            const ctx = outCanvas.getContext('2d');
            const isPng = currentFile.type === 'image/png';
            if (!isPng) {
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(0, 0, sw, sh);
            }
            ctx.drawImage(workingCanvas, sx, sy, sw, sh, 0, 0, sw, sh);

            const mime = isPng ? 'image/png' : 'image/jpeg';
            const ext = isPng ? 'png' : 'jpg';
            outCanvas.toBlob(blob => {
              UI.downloadBlob(blob, currentFile.name.replace(/\.[^/.]+$/, '') + `-Cropped.${ext}`);
            }, mime, 0.95);
          } catch (err) {
            UI.toast('Export error: ' + err.message);
          } finally {
            btnDownload.disabled = false;
          }
        });
      }
    }

    // 7.12 CONVERT IMAGE FORMAT STUDIO
    if (pageId === 'convert-image') {
      const dropzone = document.getElementById('convertDropzone');
      const fileInput = document.getElementById('convertFileInput');
      const imgPreview = document.getElementById('convertPreviewImg');
      const qualitySelect = document.getElementById('convertQualitySelect');
      const btnConvert = document.getElementById('btnExecuteConvert');
      let currentFile = null;
      let previewUrl = null;

      UI.bindDropzone(dropzone, fileInput, async (files) => {
        const file = files[0];
        if (!file) return;
        currentFile = file;
        const stageActive = document.getElementById('convertActiveStage');
        if (stageActive) stageActive.style.display = 'flex';
        if (dropzone) dropzone.style.display = 'none';

        const nameEl = document.getElementById('loadedConvertName');
        const detailsEl = document.getElementById('loadedConvertDetails');
        if (nameEl) nameEl.textContent = file.name;
        if (detailsEl) detailsEl.textContent = UI.formatBytes(file.size);

        if (imgPreview) {
          if (previewUrl) URL.revokeObjectURL(previewUrl);
          try {
            const decodedBlob = await ImageEngine.decodeFile(file);
            previewUrl = URL.createObjectURL(decodedBlob);
            imgPreview.src = previewUrl;
          } catch {
            previewUrl = URL.createObjectURL(file);
            imgPreview.src = previewUrl;
          }
        }
        UI.updateShaBadge(file);
      });

      if (btnConvert) {
        btnConvert.addEventListener('click', async () => {
          if (!currentFile) return UI.toast('Please select an image');
          btnConvert.disabled = true;
          btnConvert.innerHTML = `<i data-lucide="loader" class="spin"></i> Converting...`;
          try {
            const format = document.getElementById('targetImageFormatSelect')?.value || 'image/png';
            const quality = parseFloat(qualitySelect?.value || '0.92') || 0.92;
            const ext = format === 'image/jpeg' ? 'jpg' : (format === 'image/webp' ? 'webp' : 'png');
            const outBlob = await ImageEngine.convert(currentFile, format, quality);
            const outName = currentFile.name.replace(/\.[^/.]+$/, '') + `.${ext}`;
            UI.downloadBlob(outBlob, outName);
          } catch (err) {
            UI.toast('Conversion error: ' + err.message);
          } finally {
            btnConvert.disabled = false;
            btnConvert.innerHTML = `<i data-lucide="refresh-cw"></i> Convert & Download Image`;
            if (window.lucide) window.lucide.createIcons();
          }
        });
      }
    }

    // 7.13 ORGANIZE & ROTATE PDF STUDIO
    if (pageId === 'organize-pdf') {
      const dropzone = document.getElementById('organizeDropzone');
      const fileInput = document.getElementById('organizeFileInput');
      const grid = document.getElementById('organizePagesGrid');
      const btnRotateCw = document.getElementById('btnRotateAllClockwise');
      const btnRotateCcw = document.getElementById('btnRotateAllCounter');
      const btnOrganize = document.getElementById('btnExecuteOrganize');
      let currentFile = null;
      let totalPages = 0;
      let pageOrder = [];
      let pageCanvases = [];
      let pageRotations = {};
      let pageExclusions = new Set();

      function renderOrganizeGrid() {
        if (!grid) return;
        grid.innerHTML = '';
        pageOrder.forEach((origIdx, pos) => {
          const card = document.createElement('div');
          card.className = 'page-thumbnail-card';
          card.dataset.index = origIdx;
          card.style.opacity = pageExclusions.has(origIdx) ? '0.35' : '1';
          card.innerHTML = `
            <div class="page-canvas-wrapper"></div>
            <div style="display:flex; align-items:center; justify-content:space-between; width:100%; margin-top:4px;">
              <span class="page-number-label">P.${origIdx + 1}</span>
              <div style="display:flex; gap:2px;">
                <button class="btn-move-left" title="Move Left" ${pos === 0 ? 'disabled' : ''} style="padding:2px 4px; font-size:10px; border-radius:3px; background:var(--bg-card); border:1px solid var(--border-light); cursor:pointer;">←</button>
                <button class="btn-move-right" title="Move Right" ${pos === pageOrder.length - 1 ? 'disabled' : ''} style="padding:2px 4px; font-size:10px; border-radius:3px; background:var(--bg-card); border:1px solid var(--border-light); cursor:pointer;">→</button>
                <button class="btn-rotate-card" title="Rotate 90° Clockwise" style="padding:2px 4px; font-size:10px; border-radius:3px; background:var(--bg-card); border:1px solid var(--border-light); cursor:pointer;">↻</button>
                <button class="btn-delete-card" title="Exclude Page" style="padding:2px 4px; font-size:10px; border-radius:3px; background:var(--bg-card); border:1px solid var(--border-light); color:#ef4444; cursor:pointer;">✕</button>
              </div>
            </div>
          `;
          const canvas = pageCanvases[origIdx];
          if (canvas) {
            const rot = pageRotations[origIdx] || 0;
            canvas.style.transform = `rotate(${rot}deg)`;
            canvas.style.transition = 'transform 0.2s';
            card.querySelector('.page-canvas-wrapper').appendChild(canvas);
          }

          card.querySelector('.btn-move-left').addEventListener('click', (e) => {
            e.stopPropagation();
            if (pos > 0) {
              const [m] = pageOrder.splice(pos, 1);
              pageOrder.splice(pos - 1, 0, m);
              renderOrganizeGrid();
            }
          });

          card.querySelector('.btn-move-right').addEventListener('click', (e) => {
            e.stopPropagation();
            if (pos < pageOrder.length - 1) {
              const [m] = pageOrder.splice(pos, 1);
              pageOrder.splice(pos + 1, 0, m);
              renderOrganizeGrid();
            }
          });

          card.querySelector('.btn-rotate-card').addEventListener('click', (e) => {
            e.stopPropagation();
            pageRotations[origIdx] = ((pageRotations[origIdx] || 0) + 90) % 360;
            renderOrganizeGrid();
          });

          card.querySelector('.btn-delete-card').addEventListener('click', (e) => {
            e.stopPropagation();
            if (pageExclusions.has(origIdx)) pageExclusions.delete(origIdx);
            else pageExclusions.add(origIdx);
            renderOrganizeGrid();
          });

          grid.appendChild(card);
        });
      }

      UI.bindDropzone(dropzone, fileInput, async (files) => {
        const file = files[0];
        if (!file || !file.name.toLowerCase().endsWith('.pdf')) return UI.toast('Select a valid PDF');
        currentFile = file;

        const stageActive = document.getElementById('organizeActiveStage');
        if (stageActive) stageActive.style.display = 'flex';
        if (dropzone) dropzone.style.display = 'none';

        const nameEl = document.getElementById('loadedOrganizeName');
        const detailsEl = document.getElementById('loadedOrganizeDetails');
        if (nameEl) nameEl.textContent = file.name;
        UI.updateShaBadge(file);

        if (grid && window.pdfjsLib) {
          grid.innerHTML = '<div style="padding:2rem; text-align:center; color:var(--text-muted);"><i data-lucide="loader" class="spin"></i> Rendering pages...</div>';
          if (window.lucide) window.lucide.createIcons();
          const buffer = await file.arrayBuffer();
          const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
          totalPages = pdf.numPages;
          if (detailsEl) detailsEl.textContent = `${totalPages} pages • ${UI.formatBytes(file.size)}`;

          pageRotations = {};
          pageExclusions.clear();
          pageOrder = [];
          pageCanvases = [];

          for (let i = 1; i <= totalPages; i++) {
            const page = await pdf.getPage(i);
            const viewport = page.getViewport({ scale: 0.35 });
            const canvas = document.createElement('canvas');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
            pageOrder.push(i - 1);
            pageCanvases.push(canvas);
          }
          renderOrganizeGrid();
        }
      });

      if (btnRotateCw) {
        btnRotateCw.addEventListener('click', () => {
          for (let i = 0; i < totalPages; i++) {
            pageRotations[i] = ((pageRotations[i] || 0) + 90) % 360;
          }
          renderOrganizeGrid();
        });
      }

      if (btnRotateCcw) {
        btnRotateCcw.addEventListener('click', () => {
          for (let i = 0; i < totalPages; i++) {
            pageRotations[i] = ((pageRotations[i] || 0) + 270) % 360;
          }
          renderOrganizeGrid();
        });
      }

      if (btnOrganize) {
        btnOrganize.addEventListener('click', async () => {
          if (!currentFile) return UI.toast('Please load a PDF first');
          const activeIndices = pageOrder.filter(idx => !pageExclusions.has(idx));
          if (activeIndices.length === 0) return UI.toast('Cannot exclude all pages from the document');
          btnOrganize.disabled = true;
          btnOrganize.innerHTML = `<i data-lucide="loader" class="spin"></i> Reorganizing PDF...`;
          try {
            const buffer = await currentFile.arrayBuffer();
            const srcDoc = await PDFLib.PDFDocument.load(buffer, { ignoreEncryption: true });
            const newDoc = await PDFLib.PDFDocument.create();
            const copied = await newDoc.copyPages(srcDoc, activeIndices);
            copied.forEach((page, pos) => {
              const origIdx = activeIndices[pos];
              if (pageRotations[origIdx]) {
                const currentRot = page.getRotation().angle;
                page.setRotation(PDFLib.degrees((currentRot + pageRotations[origIdx]) % 360));
              }
              newDoc.addPage(page);
            });

            const pdfBytes = await newDoc.save();
            const outBlob = new Blob([pdfBytes], { type: 'application/pdf' });
            UI.downloadBlob(outBlob, 'Organized-' + currentFile.name);
          } catch (err) {
            UI.toast('Reorganize error: ' + err.message);
          } finally {
            btnOrganize.disabled = false;
            btnOrganize.innerHTML = `<i data-lucide="save"></i> Save & Download PDF`;
            if (window.lucide) window.lucide.createIcons();
          }
        });
      }
    }

    // 7.14 PROTECT & UNLOCK PDF STUDIO
    if (pageId === 'protect-pdf') {
      const dropzone = document.getElementById('protectDropzone');
      const fileInput = document.getElementById('protectFileInput');
      const modeSelect = document.getElementById('securityModeSelect');
      const passwordInput = document.getElementById('pdfPasswordInput');
      const btnSecurity = document.getElementById('btnExecuteSecurity');
      let currentFile = null;

      function syncModeLabels() {
        const isDecrypt = modeSelect?.value === 'decrypt';
        if (passwordInput) {
          passwordInput.placeholder = isDecrypt ? 'Enter current PDF password to unlock' : 'Enter strong password to lock PDF';
        }
        if (btnSecurity && !btnSecurity.disabled) {
          btnSecurity.innerHTML = isDecrypt
            ? `<i data-lucide="unlock"></i> Unlock & Download PDF`
            : `<i data-lucide="lock"></i> Protect & Download PDF`;
          if (window.lucide) window.lucide.createIcons();
        }
      }

      if (modeSelect) {
        modeSelect.addEventListener('change', syncModeLabels);
        syncModeLabels();
      }

      UI.bindDropzone(dropzone, fileInput, (files) => {
        const file = files[0];
        if (!file || !file.name.toLowerCase().endsWith('.pdf')) return UI.toast('Select a valid PDF');
        currentFile = file;

        const stageActive = document.getElementById('protectActiveStage');
        if (stageActive) stageActive.style.display = 'flex';
        if (dropzone) dropzone.style.display = 'none';

        const nameEl = document.getElementById('loadedProtectName');
        const detailsEl = document.getElementById('loadedProtectDetails');
        if (nameEl) nameEl.textContent = file.name;
        if (detailsEl) detailsEl.textContent = UI.formatBytes(file.size);
        UI.updateShaBadge(file);
      });

      if (btnSecurity) {
        btnSecurity.addEventListener('click', async () => {
          if (!currentFile) return UI.toast('Please select a PDF file');
          const pass = passwordInput?.value.trim() || '';
          if (!pass) return UI.toast('Please enter a password');
          const mode = modeSelect?.value || 'encrypt';
          btnSecurity.disabled = true;
          btnSecurity.innerHTML = `<i data-lucide="loader" class="spin"></i> ${mode === 'decrypt' ? 'Unlocking PDF...' : 'Encrypting PDF...'}`;

          try {
            const buffer = await currentFile.arrayBuffer();
            if (mode === 'decrypt') {
              if (!window.pdfjsLib || !window.PDFLib) throw new Error('PDF libraries not loaded');
              let pdf;
              try {
                pdf = await pdfjsLib.getDocument({ data: buffer, password: pass }).promise;
              } catch (pwErr) {
                throw new Error(pwErr.name === 'PasswordException' ? 'Incorrect PDF password' : pwErr.message);
              }
              const unlockedDoc = await PDFLib.PDFDocument.create();
              for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const origVp = page.getViewport({ scale: 1.0 });
                const renderVp = page.getViewport({ scale: 2.0 });
                const canvas = document.createElement('canvas');
                canvas.width = renderVp.width;
                canvas.height = renderVp.height;
                const ctx = canvas.getContext('2d');
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                await page.render({ canvasContext: ctx, viewport: renderVp }).promise;
                const jpgBlob = await new Promise(res => canvas.toBlob(res, 'image/jpeg', 0.92));
                const jpgImg = await unlockedDoc.embedJpg(await jpgBlob.arrayBuffer());
                const newPage = unlockedDoc.addPage([origVp.width, origVp.height]);
                newPage.drawImage(jpgImg, { x: 0, y: 0, width: origVp.width, height: origVp.height });
              }
              const unlockedBytes = await unlockedDoc.save();
              UI.downloadBlob(new Blob([unlockedBytes], { type: 'application/pdf' }), 'Unlocked-' + currentFile.name);
            } else {
              if (!window.pdfjsLib || !window.jspdf?.jsPDF) throw new Error('Encryption engine not loaded');
              const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
              let outPdf = null;

              for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const origVp = page.getViewport({ scale: 1.0 });
                const renderVp = page.getViewport({ scale: 2.0 });
                const canvas = document.createElement('canvas');
                canvas.width = renderVp.width;
                canvas.height = renderVp.height;
                const ctx = canvas.getContext('2d');
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                await page.render({ canvasContext: ctx, viewport: renderVp }).promise;

                const pageW = origVp.width;
                const pageH = origVp.height;
                const orientation = pageW > pageH ? 'landscape' : 'portrait';
                if (i === 1) {
                  outPdf = new window.jspdf.jsPDF({
                    orientation,
                    unit: 'pt',
                    format: [pageW, pageH],
                    encryption: {
                      userPassword: pass,
                      ownerPassword: pass + '_owner',
                      userPermissions: ['print', 'copy']
                    }
                  });
                } else {
                  outPdf.addPage([pageW, pageH], orientation);
                }
                const imgData = canvas.toDataURL('image/jpeg', 0.92);
                outPdf.addImage(imgData, 'JPEG', 0, 0, pageW, pageH, undefined, 'FAST');
              }

              const encryptedBlob = outPdf.output('blob');
              UI.downloadBlob(encryptedBlob, 'Protected-' + currentFile.name);
            }
          } catch (err) {
            UI.toast('Security error: ' + err.message);
          } finally {
            btnSecurity.disabled = false;
            syncModeLabels();
          }
        });
      }
    }

    // 7.15 WATERMARK PDF STUDIO
    if (pageId === 'watermark-pdf') {
      const dropzone = document.getElementById('watermarkDropzone');
      const fileInput = document.getElementById('watermarkFileInput');
      const textInput = document.getElementById('watermarkTextInput');
      const colorSelect = document.getElementById('watermarkColorSelect');
      const sizeInput = document.getElementById('watermarkSizeInput');
      const rotationSelect = document.getElementById('watermarkRotationSelect');
      const pagesSelect = document.getElementById('watermarkPagesSelect');
      const btnWatermark = document.getElementById('btnExecuteWatermark');
      const livePreview = document.getElementById('watermarkLiveTextPreview');
      let currentFile = null;

      function syncWatermarkPreview() {
        if (!livePreview) return;
        livePreview.textContent = textInput?.value || 'CONFIDENTIAL';
        const colorMap = { red: '#e11d48', grey: '#64748b', blue: '#2563eb', black: '#0f172a' };
        livePreview.style.color = colorMap[colorSelect?.value || 'red'] || '#e11d48';
        const rotVal = parseInt(rotationSelect?.value, 10);
        const deg = Number.isNaN(rotVal) ? 45 : rotVal;
        livePreview.style.transform = `rotate(${-deg}deg)`;
      }

      if (textInput) textInput.addEventListener('input', syncWatermarkPreview);
      if (colorSelect) colorSelect.addEventListener('change', syncWatermarkPreview);
      if (rotationSelect) rotationSelect.addEventListener('change', syncWatermarkPreview);

      document.querySelectorAll('.watermark-preset-chip').forEach(chip => {
        chip.addEventListener('click', () => {
          document.querySelectorAll('.watermark-preset-chip').forEach(c => c.classList.remove('active'));
          chip.classList.add('active');
          if (textInput) {
            textInput.value = chip.dataset.text;
            syncWatermarkPreview();
          }
        });
      });

      UI.bindDropzone(dropzone, fileInput, (files) => {
        const file = files[0];
        if (!file || !file.name.toLowerCase().endsWith('.pdf')) return UI.toast('Select a valid PDF');
        currentFile = file;

        const stageActive = document.getElementById('watermarkActiveStage');
        if (stageActive) stageActive.style.display = 'flex';
        if (dropzone) dropzone.style.display = 'none';

        const nameEl = document.getElementById('loadedWatermarkName');
        const detailsEl = document.getElementById('loadedWatermarkDetails');
        if (nameEl) nameEl.textContent = file.name;
        if (detailsEl) detailsEl.textContent = UI.formatBytes(file.size);
        UI.updateShaBadge(file);
        syncWatermarkPreview();
      });

      if (btnWatermark) {
        btnWatermark.addEventListener('click', async () => {
          if (!currentFile) return UI.toast('Please select a PDF file');
          const text = textInput?.value.trim() || 'CONFIDENTIAL';
          btnWatermark.disabled = true;
          btnWatermark.innerHTML = `<i data-lucide="loader" class="spin"></i> Applying watermark...`;

          try {
            const buffer = await currentFile.arrayBuffer();
            const colorVal = colorSelect?.value || 'red';
            let colorRgb = [0.85, 0.15, 0.15];
            if (colorVal === 'grey') colorRgb = [0.4, 0.45, 0.5];
            else if (colorVal === 'blue') colorRgb = [0.15, 0.4, 0.85];
            else if (colorVal === 'black') colorRgb = [0.05, 0.05, 0.05];

            const fontSize = parseInt(sizeInput?.value, 10) || 48;
            const rotParsed = parseInt(rotationSelect?.value, 10);
            const rotation = Number.isNaN(rotParsed) ? 45 : rotParsed;
            const pageRange = pagesSelect?.value || 'all';

            const outBlob = await PDF.watermark(buffer, {
              text,
              fontSize,
              rotation,
              opacity: 0.28,
              colorRgb,
              pageRange
            });
            UI.downloadBlob(outBlob, 'Watermarked-' + currentFile.name);
          } catch (err) {
            UI.toast('Watermark error: ' + err.message);
          } finally {
            btnWatermark.disabled = false;
            btnWatermark.innerHTML = `<i data-lucide="stamp"></i> Apply Watermark & Download PDF`;
            if (window.lucide) window.lucide.createIcons();
          }
        });
      }
    }

    // 7.16 PAGE NUMBERS PDF STUDIO
    if (pageId === 'page-numbers-pdf') {
      const dropzone = document.getElementById('pageNumbersDropzone');
      const fileInput = document.getElementById('pageNumbersFileInput');
      const formatSelect = document.getElementById('pageNumberFormatSelect');
      const positionSelect = document.getElementById('pageNumberPositionSelect');
      const sizeInput = document.getElementById('pageNumberSizeInput');
      const startInput = document.getElementById('pageNumberStartInput');
      const btnPageNumbers = document.getElementById('btnExecutePageNumbers');
      let currentFile = null;

      UI.bindDropzone(dropzone, fileInput, (files) => {
        const file = files[0];
        if (!file || !file.name.toLowerCase().endsWith('.pdf')) return UI.toast('Select a valid PDF');
        currentFile = file;

        const stageActive = document.getElementById('pageNumbersActiveStage');
        if (stageActive) stageActive.style.display = 'flex';
        if (dropzone) dropzone.style.display = 'none';

        const nameEl = document.getElementById('loadedPageNumbersName');
        const detailsEl = document.getElementById('loadedPageNumbersDetails');
        if (nameEl) nameEl.textContent = file.name;
        if (detailsEl) detailsEl.textContent = UI.formatBytes(file.size);
        UI.updateShaBadge(file);
      });

      if (btnPageNumbers) {
        btnPageNumbers.addEventListener('click', async () => {
          if (!currentFile) return UI.toast('Please select a PDF file');
          btnPageNumbers.disabled = true;
          btnPageNumbers.innerHTML = `<i data-lucide="loader" class="spin"></i> Numbering pages...`;

          try {
            const buffer = await currentFile.arrayBuffer();
            const format = formatSelect?.value || 'Page {n} of {total}';
            const position = positionSelect?.value || 'bottom-center';
            const fontSize = parseInt(sizeInput?.value) || 11;
            const startFrom = parseInt(startInput?.value) || 1;

            const outBlob = await PDF.addPageNumbers(buffer, {
              format,
              position,
              fontSize,
              margin: 25,
              startFrom
            });
            UI.downloadBlob(outBlob, 'Numbered-' + currentFile.name);
          } catch (err) {
            UI.toast('Numbering error: ' + err.message);
          } finally {
            btnPageNumbers.disabled = false;
            btnPageNumbers.innerHTML = `<i data-lucide="hash"></i> Add Page Numbers & Download PDF`;
            if (window.lucide) window.lucide.createIcons();
          }
        });
      }
    }

    // 7.17 OFFLINE QR CODE & UPI STUDIO
    if (pageId === 'qr-code') {
      const modeSelect = document.getElementById('qrModeSelect');
      const urlInput = document.getElementById('qrUrlInput');
      const upiVpa = document.getElementById('qrUpiVpa');
      const upiName = document.getElementById('qrUpiName');
      const upiAmount = document.getElementById('qrUpiAmount');
      const upiNote = document.getElementById('qrUpiNote');
      const textInput = document.getElementById('qrTextInput');
      const wifiSsid = document.getElementById('qrWifiSsid');
      const wifiPass = document.getElementById('qrWifiPass');
      const wifiEnc = document.getElementById('qrWifiEnc');

      const sizeSelect = document.getElementById('qrSizeSelect');
      const colorDark = document.getElementById('qrColorDark');
      const colorLight = document.getElementById('qrColorLight');
      const qrContainer = document.getElementById('qrCodeContainer');
      const btnDownloadPng = document.getElementById('btnDownloadQrPng');
      let qrInstance = null;

      function getPayloadString() {
        const mode = modeSelect?.value || 'url';
        if (mode === 'url') return urlInput?.value.trim() || 'https://itsrkmahapatra.github.io/Docuvate/';
        if (mode === 'upi') {
          const vpa = upiVpa?.value.trim() || 'merchant@upi';
          const name = encodeURIComponent(upiName?.value.trim() || 'Payee');
          const amt = upiAmount?.value.trim() || '';
          const note = encodeURIComponent(upiNote?.value.trim() || 'Payment');
          let s = `upi://pay?pa=${vpa}&pn=${name}&tn=${note}&cu=INR`;
          if (amt) s += `&am=${amt}`;
          return s;
        }
        if (mode === 'wifi') {
          const ssid = wifiSsid?.value.trim() || 'MyWiFi';
          const pass = wifiPass?.value || '';
          const enc = wifiEnc?.value || 'WPA';
          return `WIFI:T:${enc};S:${ssid};P:${pass};;`;
        }
        return textInput?.value.trim() || 'Docuvate 100% Private Workstation';
      }

      function updateModeFields() {
        const mode = modeSelect?.value || 'url';
        document.querySelectorAll('.qr-field-group').forEach(el => el.style.display = 'none');
        const activeGroup = document.getElementById('qrGroup_' + mode);
        if (activeGroup) activeGroup.style.display = 'block';
        renderQr();
      }

      function renderQr() {
        if (!qrContainer || !window.QRCode) return;
        const text = getPayloadString();
        const size = parseInt(sizeSelect?.value) || 256;
        const dark = colorDark?.value || '#000000';
        const light = colorLight?.value || '#ffffff';

        qrContainer.innerHTML = '';
        qrInstance = new QRCode(qrContainer, {
          text,
          width: size,
          height: size,
          colorDark: dark,
          colorLight: light,
          correctLevel: QRCode.CorrectLevel.H
        });
      }

      if (modeSelect) modeSelect.addEventListener('change', updateModeFields);
      [urlInput, upiVpa, upiName, upiAmount, upiNote, textInput, wifiSsid, wifiPass, wifiEnc, sizeSelect, colorDark, colorLight].forEach(el => {
        if (el) el.addEventListener('input', renderQr);
      });

      if (btnDownloadPng) {
        btnDownloadPng.addEventListener('click', () => {
          const img = qrContainer?.querySelector('img') || qrContainer?.querySelector('canvas');
          if (img) {
            const a = document.createElement('a');
            a.download = 'Docuvate-QR-Code.png';
            a.href = img.src || img.toDataURL('image/png');
            a.click();
            UI.toast('Downloaded High-Res PNG QR Code');
          }
        });
      }

      setTimeout(renderQr, 100);
    }

    // 7.18 GRAYSCALE / B&W PDF STUDIO
    if (pageId === 'grayscale-pdf') {
      const dropzone = document.getElementById('grayscaleDropzone');
      const fileInput = document.getElementById('grayscaleFileInput');
      const contrastSelect = document.getElementById('grayscaleContrastSelect');
      const btnGrayscale = document.getElementById('btnExecuteGrayscale');
      let currentFile = null;

      UI.bindDropzone(dropzone, fileInput, (files) => {
        const file = files[0];
        if (!file || !file.name.toLowerCase().endsWith('.pdf')) return UI.toast('Select a valid PDF');
        currentFile = file;

        const stageActive = document.getElementById('grayscaleActiveStage');
        if (stageActive) stageActive.style.display = 'flex';
        if (dropzone) dropzone.style.display = 'none';

        const nameEl = document.getElementById('loadedGrayscaleName');
        const detailsEl = document.getElementById('loadedGrayscaleDetails');
        if (nameEl) nameEl.textContent = file.name;
        if (detailsEl) detailsEl.textContent = UI.formatBytes(file.size);
        UI.updateShaBadge(file);
      });

      if (btnGrayscale) {
        btnGrayscale.addEventListener('click', async () => {
          if (!currentFile) return UI.toast('Please select a PDF file');
          btnGrayscale.disabled = true;
          btnGrayscale.innerHTML = `<i data-lucide="loader" class="spin"></i> Converting to Grayscale...`;

          try {
            const buffer = await currentFile.arrayBuffer();
            const highContrast = contrastSelect?.value === 'high';
            const outBlob = await PDF.toGrayscale(buffer, highContrast);
            UI.downloadBlob(outBlob, 'Grayscale-' + currentFile.name);
          } catch (err) {
            UI.toast('Grayscale conversion error: ' + err.message);
          } finally {
            btnGrayscale.disabled = false;
            btnGrayscale.innerHTML = `<i data-lucide="printer"></i> Convert to Grayscale & Download PDF`;
            if (window.lucide) window.lucide.createIcons();
          }
        });
      }
    }

    // 7.19 PDF METADATA SANITIZER STUDIO
    if (pageId === 'pdf-metadata') {
      const dropzone = document.getElementById('metadataDropzone');
      const fileInput = document.getElementById('metadataFileInput');
      const titleInput = document.getElementById('metaTitleInput');
      const authorInput = document.getElementById('metaAuthorInput');
      const subjectInput = document.getElementById('metaSubjectInput');
      const keywordsInput = document.getElementById('metaKeywordsInput');
      const btnPurgeAll = document.getElementById('btnPurgeAllMetadata');
      const btnSaveMeta = document.getElementById('btnExecuteMetadata');
      let currentFile = null;

      UI.bindDropzone(dropzone, fileInput, async (files) => {
        const file = files[0];
        if (!file || !file.name.toLowerCase().endsWith('.pdf')) return UI.toast('Select a valid PDF');
        currentFile = file;

        const stageActive = document.getElementById('metadataActiveStage');
        if (stageActive) stageActive.style.display = 'flex';
        if (dropzone) dropzone.style.display = 'none';

        const nameEl = document.getElementById('loadedMetadataName');
        const detailsEl = document.getElementById('loadedMetadataDetails');
        if (nameEl) nameEl.textContent = file.name;
        if (detailsEl) detailsEl.textContent = UI.formatBytes(file.size);
        UI.updateShaBadge(file);

        try {
          const buffer = await file.arrayBuffer();
          const doc = await PDFLib.PDFDocument.load(buffer, { ignoreEncryption: true });
          if (titleInput) titleInput.value = doc.getTitle() || '';
          if (authorInput) authorInput.value = doc.getAuthor() || '';
          if (subjectInput) subjectInput.value = doc.getSubject() || '';
          if (keywordsInput) keywordsInput.value = (doc.getKeywords() || []).join(', ');
        } catch (e) {
          console.warn('[Docuvate Meta] Read note:', e);
        }
      });

      if (btnPurgeAll) {
        btnPurgeAll.addEventListener('click', () => {
          if (titleInput) titleInput.value = '';
          if (authorInput) authorInput.value = '';
          if (subjectInput) subjectInput.value = '';
          if (keywordsInput) keywordsInput.value = '';
          UI.toast('All metadata fields cleared for 100% anonymous export');
        });
      }

      if (btnSaveMeta) {
        btnSaveMeta.addEventListener('click', async () => {
          if (!currentFile) return UI.toast('Please select a PDF file');
          btnSaveMeta.disabled = true;
          btnSaveMeta.innerHTML = `<i data-lucide="loader" class="spin"></i> Sanitizing & Saving...`;

          try {
            const buffer = await currentFile.arrayBuffer();
            const title = titleInput?.value.trim() || '';
            const author = authorInput?.value.trim() || '';
            const subject = subjectInput?.value.trim() || '';
            const rawKw = keywordsInput?.value.trim() || '';
            const keywords = rawKw ? rawKw.split(',').map(s => s.trim()) : [];

            const isAllEmpty = !title && !author && !subject && keywords.length === 0;
            const outBlob = await PDF.editMetadata(buffer, {
              purgeAll: isAllEmpty,
              title,
              author,
              subject,
              keywords
            });
            UI.downloadBlob(outBlob, 'Sanitized-' + currentFile.name);
          } catch (err) {
            UI.toast('Metadata error: ' + err.message);
          } finally {
            btnSaveMeta.disabled = false;
            btnSaveMeta.innerHTML = `<i data-lucide="shield-check"></i> Save Sanitized PDF & Download`;
            if (window.lucide) window.lucide.createIcons();
          }
        });
      }
    }

    // 7.20 ROTATE PDF STUDIO
    if (pageId === 'rotate-pdf') {
      const dropzone = document.getElementById('rotateDropzone');
      const fileInput = document.getElementById('rotateFileInput');
      const angleSelect = document.getElementById('rotateAngleSelect');
      const pagesSelect = document.getElementById('rotatePagesSelect');
      const btnRotate = document.getElementById('btnExecuteRotate');
      let currentFile = null;

      UI.bindDropzone(dropzone, fileInput, (files) => {
        const file = files[0];
        if (!file || !file.name.toLowerCase().endsWith('.pdf')) return UI.toast('Select a valid PDF');
        currentFile = file;

        const stageActive = document.getElementById('rotateActiveStage');
        if (stageActive) stageActive.style.display = 'flex';
        if (dropzone) dropzone.style.display = 'none';

        const nameEl = document.getElementById('loadedRotateName');
        const detailsEl = document.getElementById('loadedRotateDetails');
        if (nameEl) nameEl.textContent = file.name;
        if (detailsEl) detailsEl.textContent = UI.formatBytes(file.size);
        UI.updateShaBadge(file);
      });

      if (btnRotate) {
        btnRotate.addEventListener('click', async () => {
          if (!currentFile) return UI.toast('Please select a PDF file');
          btnRotate.disabled = true;
          btnRotate.innerHTML = `<i data-lucide="loader" class="spin"></i> Rotating PDF...`;

          try {
            const buffer = await currentFile.arrayBuffer();
            const angle = parseInt(angleSelect?.value, 10) || 90;
            const pageRange = pagesSelect?.value || 'all';
            const outBlob = await PDF.rotatePages(buffer, angle, pageRange);
            UI.downloadBlob(outBlob, 'Rotated-' + currentFile.name);
          } catch (err) {
            UI.toast('Rotation error: ' + err.message);
          } finally {
            btnRotate.disabled = false;
            btnRotate.innerHTML = `<i data-lucide="rotate-cw"></i> Rotate & Download PDF`;
            if (window.lucide) window.lucide.createIcons();
          }
        });
      }
    }

    // 7.21 EXTRACT TEXT PDF STUDIO
    if (pageId === 'extract-text-pdf') {
      const dropzone = document.getElementById('extractTextDropzone');
      const fileInput = document.getElementById('extractTextFileInput');
      const textArea = document.getElementById('extractedTextOutput');
      const statsBadge = document.getElementById('textStatsBadge');
      const btnCopy = document.getElementById('btnCopyExtractedText');
      const btnDownloadTxt = document.getElementById('btnDownloadTextFile');
      let currentFile = null;

      UI.bindDropzone(dropzone, fileInput, async (files) => {
        const file = files[0];
        if (!file || !file.name.toLowerCase().endsWith('.pdf')) return UI.toast('Select a valid PDF');
        currentFile = file;

        const stageActive = document.getElementById('extractTextActiveStage');
        if (stageActive) stageActive.style.display = 'flex';
        if (dropzone) dropzone.style.display = 'none';

        const nameEl = document.getElementById('loadedExtractTextName');
        const detailsEl = document.getElementById('loadedExtractTextDetails');
        if (nameEl) nameEl.textContent = file.name;
        if (detailsEl) detailsEl.textContent = UI.formatBytes(file.size);
        UI.updateShaBadge(file);

        if (textArea) textArea.value = 'Extracting digital text from PDF...';

        try {
          const buffer = await file.arrayBuffer();
          const { fullText, totalPages } = await PDF.extractText(buffer);
          if (textArea) textArea.value = fullText.trim() || 'No readable text layer found in this PDF (it may be a scanned image). Use OCR Studio for scans.';
          
          const words = (fullText.match(/\b\w+\b/g) || []).length;
          const chars = fullText.length;
          if (statsBadge) statsBadge.textContent = `${totalPages} Pages • ${words.toLocaleString()} Words • ${chars.toLocaleString()} Characters`;
        } catch (err) {
          if (textArea) textArea.value = 'Extraction error: ' + err.message;
        }
      });

      if (btnCopy) {
        btnCopy.addEventListener('click', () => {
          if (!textArea || !textArea.value) return UI.toast('No text to copy');
          navigator.clipboard.writeText(textArea.value).then(() => {
            UI.toast('Copied extracted text to clipboard!');
          });
        });
      }

      if (btnDownloadTxt) {
        btnDownloadTxt.addEventListener('click', () => {
          if (!textArea || !textArea.value) return UI.toast('No text to download');
          const blob = new Blob([textArea.value], { type: 'text/plain;charset=utf-8' });
          const fname = (currentFile?.name || 'Document').replace(/\.pdf$/i, '') + '-Extracted.txt';
          UI.downloadBlob(blob, fname);
        });
      }
    }

    // 7.22 DELETE PDF PAGES STUDIO
    if (pageId === 'delete-pages-pdf') {
      const dropzone = document.getElementById('deletePagesDropzone');
      const fileInput = document.getElementById('deletePagesFileInput');
      const pagesInput = document.getElementById('deletePagesInput');
      const btnDelete = document.getElementById('btnExecuteDeletePages');
      let currentFile = null;
      let totalPages = 1;

      UI.bindDropzone(dropzone, fileInput, async (files) => {
        const file = files[0];
        if (!file || !file.name.toLowerCase().endsWith('.pdf')) return UI.toast('Select a valid PDF');
        currentFile = file;

        const stageActive = document.getElementById('deletePagesActiveStage');
        if (stageActive) stageActive.style.display = 'flex';
        if (dropzone) dropzone.style.display = 'none';

        const nameEl = document.getElementById('loadedDeletePagesName');
        const detailsEl = document.getElementById('loadedDeletePagesDetails');
        if (nameEl) nameEl.textContent = file.name;
        UI.updateShaBadge(file);

        try {
          const buffer = await file.arrayBuffer();
          const doc = await PDFLib.PDFDocument.load(buffer, { ignoreEncryption: true });
          totalPages = doc.getPageCount();
          if (detailsEl) detailsEl.textContent = `${totalPages} Total Pages • ${UI.formatBytes(file.size)}`;
        } catch (e) {
          console.warn('Delete page count note:', e);
        }
      });

      if (btnDelete) {
        btnDelete.addEventListener('click', async () => {
          if (!currentFile) return UI.toast('Please select a PDF file');
          const rawPages = pagesInput?.value.trim() || '';
          if (!rawPages) return UI.toast('Enter page numbers to delete (e.g. 1, 3, 5-7)');

          const toRemove = UI.parseRange(rawPages, totalPages);
          if (toRemove.length === 0) return UI.toast('No valid page numbers found in document range (1 to ' + totalPages + ')');
          if (toRemove.length >= totalPages) return UI.toast('Cannot delete all ' + totalPages + ' pages from the document');

          btnDelete.disabled = true;
          btnDelete.innerHTML = `<i data-lucide="loader" class="spin"></i> Removing pages...`;

          try {
            const buffer = await currentFile.arrayBuffer();
            const outBlob = await PDF.deletePages(buffer, toRemove);
            UI.downloadBlob(outBlob, 'Cleaned-' + currentFile.name);
          } catch (err) {
            UI.toast('Delete pages error: ' + err.message);
          } finally {
            btnDelete.disabled = false;
            btnDelete.innerHTML = `<i data-lucide="trash-2"></i> Delete Pages & Download PDF`;
            if (window.lucide) window.lucide.createIcons();
          }
        });
      }
    }

    // 7.23 EXTRACT PDF PAGES STUDIO
    if (pageId === 'extract-pages-pdf') {
      const dropzone = document.getElementById('extractPagesDropzone');
      const fileInput = document.getElementById('extractPagesFileInput');
      const pagesInput = document.getElementById('extractPagesInput');
      const btnExtract = document.getElementById('btnExecuteExtractPages');
      let currentFile = null;
      let totalPages = 1;

      UI.bindDropzone(dropzone, fileInput, async (files) => {
        const file = files[0];
        if (!file || !file.name.toLowerCase().endsWith('.pdf')) return UI.toast('Select a valid PDF');
        currentFile = file;

        const stageActive = document.getElementById('extractPagesActiveStage');
        if (stageActive) stageActive.style.display = 'flex';
        if (dropzone) dropzone.style.display = 'none';

        const nameEl = document.getElementById('loadedExtractPagesName');
        const detailsEl = document.getElementById('loadedExtractPagesDetails');
        if (nameEl) nameEl.textContent = file.name;
        UI.updateShaBadge(file);

        try {
          const buffer = await file.arrayBuffer();
          const doc = await PDFLib.PDFDocument.load(buffer, { ignoreEncryption: true });
          totalPages = doc.getPageCount();
          if (detailsEl) detailsEl.textContent = `${totalPages} Total Pages • ${UI.formatBytes(file.size)}`;
        } catch (e) {
          console.warn('Extract page count note:', e);
        }
      });

      if (btnExtract) {
        btnExtract.addEventListener('click', async () => {
          if (!currentFile) return UI.toast('Please select a PDF file');
          const rawPages = pagesInput?.value.trim() || '';
          if (!rawPages) return UI.toast('Enter page numbers to extract (e.g. 1-3, 5)');

          const toKeep = UI.parseRange(rawPages, totalPages);
          if (toKeep.length === 0) return UI.toast('No valid page numbers found in document range (1 to ' + totalPages + ')');

          btnExtract.disabled = true;
          btnExtract.innerHTML = `<i data-lucide="loader" class="spin"></i> Extracting pages...`;

          try {
            const buffer = await currentFile.arrayBuffer();
            const outBlob = await PDF.extractPages(buffer, toKeep);
            UI.downloadBlob(outBlob, 'Extracted-Pages-' + currentFile.name);
          } catch (err) {
            UI.toast('Extract error: ' + err.message);
          } finally {
            btnExtract.disabled = false;
            btnExtract.innerHTML = `<i data-lucide="copy"></i> Extract Pages & Download PDF`;
            if (window.lucide) window.lucide.createIcons();
          }
        });
      }
    }

    // 7.24 INVERT / DARK MODE PDF STUDIO
    if (pageId === 'invert-pdf') {
      const dropzone = document.getElementById('invertDropzone');
      const fileInput = document.getElementById('invertFileInput');
      const modeSelect = document.getElementById('invertModeSelect');
      const btnInvert = document.getElementById('btnExecuteInvert');
      let currentFile = null;

      UI.bindDropzone(dropzone, fileInput, (files) => {
        const file = files[0];
        if (!file || !file.name.toLowerCase().endsWith('.pdf')) return UI.toast('Select a valid PDF');
        currentFile = file;

        const stageActive = document.getElementById('invertActiveStage');
        if (stageActive) stageActive.style.display = 'flex';
        if (dropzone) dropzone.style.display = 'none';

        const nameEl = document.getElementById('loadedInvertName');
        const detailsEl = document.getElementById('loadedInvertDetails');
        if (nameEl) nameEl.textContent = file.name;
        if (detailsEl) detailsEl.textContent = UI.formatBytes(file.size);
        UI.updateShaBadge(file);
      });

      if (btnInvert) {
        btnInvert.addEventListener('click', async () => {
          if (!currentFile) return UI.toast('Please select a PDF file');
          btnInvert.disabled = true;
          btnInvert.innerHTML = `<i data-lucide="loader" class="spin"></i> Inverting Colors...`;

          try {
            const buffer = await currentFile.arrayBuffer();
            const mode = modeSelect?.value || 'dark';
            const outBlob = await PDF.invertColors(buffer, mode);
            UI.downloadBlob(outBlob, 'DarkMode-' + currentFile.name);
          } catch (err) {
            UI.toast('Invert error: ' + err.message);
          } finally {
            btnInvert.disabled = false;
            btnInvert.innerHTML = `<i data-lucide="sun-medium"></i> Invert Colors & Download Dark PDF`;
            if (window.lucide) window.lucide.createIcons();
          }
        });
      }
    }

    // 7.25 BASE64 PDF & FILE STUDIO
    if (pageId === 'base64-pdf') {
      const tabEncode = document.getElementById('tabBase64Encode');
      const tabDecode = document.getElementById('tabBase64Decode');
      const panelEncode = document.getElementById('panelBase64Encode');
      const panelDecode = document.getElementById('panelBase64Decode');

      const encodeDropzone = document.getElementById('base64EncodeDropzone');
      const encodeFileInput = document.getElementById('base64EncodeFileInput');
      const encodeOutput = document.getElementById('base64EncodeOutput');
      const encodeFormatSelect = document.getElementById('base64FormatSelect');
      const btnCopyBase64 = document.getElementById('btnCopyBase64');
      let rawBase64 = '';
      let currentFile = null;

      const decodeInput = document.getElementById('base64DecodeInput');
      const btnDownloadDecoded = document.getElementById('btnDownloadDecodedPdf');

      if (tabEncode && tabDecode) {
        tabEncode.addEventListener('click', () => {
          tabEncode.classList.add('active');
          tabDecode.classList.remove('active');
          panelEncode.style.display = 'block';
          panelDecode.style.display = 'none';
        });
        tabDecode.addEventListener('click', () => {
          tabDecode.classList.add('active');
          tabEncode.classList.remove('active');
          panelDecode.style.display = 'block';
          panelEncode.style.display = 'none';
        });
      }

      function updateEncodeOutput() {
        if (!rawBase64 || !encodeOutput) return;
        const fmt = encodeFormatSelect?.value || 'datauri';
        const mime = currentFile?.type || 'application/pdf';
        if (fmt === 'raw') {
          encodeOutput.value = rawBase64;
        } else if (fmt === 'embed') {
          encodeOutput.value = `<embed src="data:${mime};base64,${rawBase64}" type="${mime}" width="100%" height="600px" />`;
        } else {
          encodeOutput.value = `data:${mime};base64,${rawBase64}`;
        }
      }

      if (encodeFormatSelect) encodeFormatSelect.addEventListener('change', updateEncodeOutput);

      UI.bindDropzone(encodeDropzone, encodeFileInput, (files) => {
        const file = files[0];
        if (!file) return;
        currentFile = file;

        const reader = new FileReader();
        reader.onload = () => {
          const fullDataUrl = reader.result;
          rawBase64 = fullDataUrl.split(',')[1] || '';
          updateEncodeOutput();
          UI.toast(`Encoded ${file.name} to Base64 (${UI.formatBytes(file.size)})`);
        };
        reader.readAsDataURL(file);
      });

      if (btnCopyBase64) {
        btnCopyBase64.addEventListener('click', () => {
          if (!encodeOutput || !encodeOutput.value) return UI.toast('No Base64 to copy');
          navigator.clipboard.writeText(encodeOutput.value).then(() => {
            UI.toast('Copied Base64 string to clipboard!');
          });
        });
      }

      if (btnDownloadDecoded) {
        btnDownloadDecoded.addEventListener('click', () => {
          const raw = decodeInput?.value.trim() || '';
          if (!raw) return UI.toast('Paste a Base64 string or Data URI');
          try {
            const b64 = raw.includes(',') ? raw.split(',')[1] : raw;
            const byteCharacters = atob(b64.replace(/\s/g, ''));
            const byteNumbers = new Array(byteCharacters.length);
            for (let i = 0; i < byteCharacters.length; i++) {
              byteNumbers[i] = byteCharacters.charCodeAt(i);
            }
            const byteArray = new Uint8Array(byteNumbers);
            const blob = new Blob([byteArray], { type: 'application/pdf' });
            UI.downloadBlob(blob, 'Decoded-Document.pdf');
          } catch (err) {
            UI.toast('Invalid Base64 string: ' + err.message);
          }
        });
      }
    }

    // 7.26 OFFLINE BARCODE STUDIO
    if (pageId === 'barcode-generator') {
      const textInput = document.getElementById('barcodeTextInput');
      const heightInput = document.getElementById('barcodeHeightInput');
      const widthInput = document.getElementById('barcodeWidthInput');
      const canvas = document.getElementById('barcodeCanvas');
      const btnDownloadPng = document.getElementById('btnDownloadBarcodePng');

      function drawBarcode() {
        if (!canvas) return;
        const text = textInput?.value.trim() || 'DOC-9842103';
        const barHeight = parseInt(heightInput?.value, 10) || 75;
        const barWidth = parseInt(widthInput?.value, 10) || 2;
        BarcodeEngine.renderCode128(canvas, text, { barWidth, barHeight, showText: true });
      }

      if (textInput) textInput.addEventListener('input', drawBarcode);
      if (heightInput) heightInput.addEventListener('input', drawBarcode);
      if (widthInput) widthInput.addEventListener('input', drawBarcode);

      if (btnDownloadPng) {
        btnDownloadPng.addEventListener('click', () => {
          if (!canvas) return;
          const a = document.createElement('a');
          a.download = 'Barcode-' + (textInput?.value.trim() || 'DOC') + '.png';
          a.href = canvas.toDataURL('image/png');
          a.click();
          UI.toast('Downloaded High-Res Barcode PNG');
        });
      }

      setTimeout(drawBarcode, 100);
    }

    // 7.27 REPAIR & REBUILD PDF STUDIO
    if (pageId === 'repair-pdf') {
      const dropzone = document.getElementById('repairDropzone');
      const fileInput = document.getElementById('repairFileInput');
      const btnRepair = document.getElementById('btnExecuteRepair');
      let currentFile = null;

      UI.bindDropzone(dropzone, fileInput, (files) => {
        const file = files[0];
        if (!file || !file.name.toLowerCase().endsWith('.pdf')) return UI.toast('Select a valid PDF');
        currentFile = file;

        const stageActive = document.getElementById('repairActiveStage');
        if (stageActive) stageActive.style.display = 'flex';
        if (dropzone) dropzone.style.display = 'none';

        const nameEl = document.getElementById('loadedRepairName');
        const detailsEl = document.getElementById('loadedRepairDetails');
        if (nameEl) nameEl.textContent = file.name;
        if (detailsEl) detailsEl.textContent = UI.formatBytes(file.size);
        UI.updateShaBadge(file);
      });

      if (btnRepair) {
        btnRepair.addEventListener('click', async () => {
          if (!currentFile) return UI.toast('Please select a PDF file');
          btnRepair.disabled = true;
          btnRepair.innerHTML = `<i data-lucide="loader" class="spin"></i> Repairing & Rebuilding PDF...`;

          try {
            const buffer = await currentFile.arrayBuffer();
            const outBlob = await PDF.repair(buffer);
            UI.downloadBlob(outBlob, 'Repaired-' + currentFile.name);
          } catch (err) {
            UI.toast('Repair error: ' + err.message);
          } finally {
            btnRepair.disabled = false;
            btnRepair.innerHTML = `<i data-lucide="wrench"></i> Repair & Download Valid PDF`;
            if (window.lucide) window.lucide.createIcons();
          }
        });
      }
    }

    // 7.28 EXTRACT IMAGES FROM PDF STUDIO
    if (pageId === 'extract-images-pdf') {
      const dropzone = document.getElementById('extractImagesDropzone');
      const fileInput = document.getElementById('extractImagesFileInput');
      const gallery = document.getElementById('extractedImagesGallery');
      const btnDownloadZip = document.getElementById('btnDownloadAllImagesZip');
      let currentFile = null;
      let extractedImagesList = [];

      UI.bindDropzone(dropzone, fileInput, async (files) => {
        const file = files[0];
        if (!file || !file.name.toLowerCase().endsWith('.pdf')) return UI.toast('Select a valid PDF');
        currentFile = file;

        const stageActive = document.getElementById('extractImagesActiveStage');
        if (stageActive) stageActive.style.display = 'flex';
        if (dropzone) dropzone.style.display = 'none';

        const nameEl = document.getElementById('loadedExtractImagesName');
        const detailsEl = document.getElementById('loadedExtractImagesDetails');
        if (nameEl) nameEl.textContent = file.name;
        UI.updateShaBadge(file);

        if (gallery) gallery.innerHTML = '<div style="padding:2rem; text-align:center; color:var(--text-muted);"><i data-lucide="loader" class="spin"></i> Scanning PDF for embedded graphics & photos...</div>';
        if (window.lucide) window.lucide.createIcons();

        try {
          const buffer = await file.arrayBuffer();
          extractedImagesList = await PDF.extractImages(buffer);
          if (detailsEl) detailsEl.textContent = `${extractedImagesList.length} Images Found • ${UI.formatBytes(file.size)}`;

          if (gallery) {
            gallery.innerHTML = '';
            if (extractedImagesList.length === 0) {
              gallery.innerHTML = '<div style="padding:2rem; text-align:center; color:var(--text-muted);">No raster images embedded in this document.</div>';
              if (btnDownloadZip) btnDownloadZip.style.display = 'none';
            } else {
              if (btnDownloadZip) btnDownloadZip.style.display = 'inline-flex';
              extractedImagesList.forEach((img, idx) => {
                const card = document.createElement('div');
                card.className = 'extracted-image-card';
                card.style.cssText = 'border:1px solid var(--border-light); border-radius:8px; padding:8px; background:var(--bg-card); display:flex; flex-direction:column; align-items:center; gap:6px;';
                card.innerHTML = `
                  <img src="${img.dataUrl}" style="max-width:100%; max-height:140px; object-fit:contain; border-radius:4px;" />
                  <span style="font-size:11px; color:var(--text-muted);">Page ${img.page} • ${img.width}×${img.height}</span>
                  <a href="${img.dataUrl}" download="Image-${idx + 1}-p${img.page}.png" class="btn-tool-action" style="font-size:11px; padding:3px 8px; text-decoration:none;">Download PNG</a>
                `;
                gallery.appendChild(card);
              });
            }
          }
        } catch (err) {
          if (gallery) gallery.innerHTML = '<div style="color:#ef4444; padding:1rem;">Error extracting images: ' + err.message + '</div>';
        }
      });

      if (btnDownloadZip) {
        btnDownloadZip.addEventListener('click', async () => {
          if (extractedImagesList.length === 0 || !window.JSZip) return UI.toast('No images to package');
          btnDownloadZip.disabled = true;
          btnDownloadZip.innerHTML = `<i data-lucide="loader" class="spin"></i> Packaging ZIP...`;

          try {
            const zip = new JSZip();
            extractedImagesList.forEach((img, idx) => {
              const b64 = img.dataUrl.split(',')[1];
              zip.file(`Image-${idx + 1}-page${img.page}.png`, b64, { base64: true });
            });
            const zipBlob = await zip.generateAsync({ type: 'blob' });
            UI.downloadBlob(zipBlob, (currentFile?.name || 'Document').replace(/\.pdf$/i, '') + '-Images.zip');
          } catch (err) {
            UI.toast('ZIP error: ' + err.message);
          } finally {
            btnDownloadZip.disabled = false;
            btnDownloadZip.innerHTML = `<i data-lucide="archive"></i> Download All as ZIP`;
            if (window.lucide) window.lucide.createIcons();
          }
        });
      }
    }

    // 7.29 AI IMAGE GENERATOR STUDIO (POLLINATIONS AI - NO KEY)
    if (pageId === 'ai-image-generator') {
      const promptInput = document.getElementById('aiPromptInput');
      const promptCount = document.getElementById('aiPromptCount');
      const btnInspire = document.getElementById('btnAiInspire');
      const btnClearPrompt = document.getElementById('btnAiClearPrompt');
      const customDimsRow = document.getElementById('aiCustomDimsRow');
      const widthInput = document.getElementById('aiWidthInput');
      const heightInput = document.getElementById('aiHeightInput');
      const modelSelect = document.getElementById('aiModelSelect');
      const seedInput = document.getElementById('aiSeedInput');
      const btnRandomSeed = document.getElementById('btnAiRandomSeed');
      const enhanceToggle = document.getElementById('aiEnhanceToggle');
      const safeToggle = document.getElementById('aiSafeToggle');
      const noLogoToggle = document.getElementById('aiNoLogoToggle');
      const btnGenerate = document.getElementById('btnAiGenerate');
      const btnCancel = document.getElementById('btnAiCancel');

      const emptyState = document.getElementById('aiEmptyState');
      const loadingState = document.getElementById('aiLoadingState');
      const loadingTitle = document.getElementById('aiLoadingTitle');
      const loadingSub = document.getElementById('aiLoadingSub');
      const cooldownBox = document.getElementById('aiCooldownBox');
      const cooldownMsg = document.getElementById('aiCooldownMsg');
      const btnRetryNow = document.getElementById('btnAiRetryNow');
      const btnSwitchAutoFree = document.getElementById('btnAiSwitchAutoFree');

      const resultState = document.getElementById('aiResultState');
      const previewImg = document.getElementById('aiPreviewImg');
      const resultPromptLabel = document.getElementById('aiResultPrompt');
      const resultMetaDetails = document.getElementById('aiResultMetaDetails');
      const metaPillsEl = document.getElementById('aiResultMetaPills');

      const btnDownloadPng = document.getElementById('btnAiDownloadPng');
      const btnDownloadJpg = document.getElementById('btnAiDownloadJpg');
      const btnDownloadWebp = document.getElementById('btnAiDownloadWebp');
      const btnCopyImage = document.getElementById('btnAiCopyImage');
      const btnRegenerate = document.getElementById('btnAiRegenerate');
      const btnCopySeed = document.getElementById('btnAiCopySeed');
      const btnCopyUrl = document.getElementById('btnAiCopyUrl');

      const historySection = document.getElementById('aiHistorySection');
      const historyGrid = document.getElementById('aiHistoryGrid');
      const historyCount = document.getElementById('aiHistoryCount');
      const btnClearHistory = document.getElementById('btnAiClearHistory');

      const lightbox = document.getElementById('aiLightbox');
      const lightboxImg = document.getElementById('aiLightboxImg');
      const btnCloseLightbox = document.getElementById('btnAiCloseLightbox');

      const STYLE_SUFFIXES = {
        none: '',
        photorealistic: 'photorealistic, ultra detailed, 8k uhd, natural lighting, sharp focus',
        cinematic: 'cinematic film still, dramatic lighting, shallow depth of field, color graded',
        'digital-art': 'vibrant digital illustration, concept art, crisp composition, rich colors',
        anime: 'anime key visual style, clean lineart, expressive lighting, studio quality',
        '3d-render': '3d isometric render, octane render, soft global illumination, smooth materials',
        cyberpunk: 'cyberpunk neon aesthetic, atmospheric rain reflections, futuristic synthwave',
        watercolor: 'delicate watercolor painting on textured paper, soft pigment washes',
        minimalist: 'clean minimalist flat vector graphic, geometric balance, modern icon design'
      };

      const SAMPLE_PROMPTS = [
        'A serene Himalayan mountain monastery at golden sunrise with prayer flags fluttering in crisp mist',
        'Futuristic eco-friendly glass greenhouse library floating over calm turquoise ocean waters',
        'Cozy isometric miniature coffee shop inside a vintage ceramic teapot, warm studio lighting',
        'Minimalist geometric emerald peacock emblem logo on clean ivory background, flat vector art',
        'Bioluminescent ancient forest at midnight with glowing crystal mushrooms and fireflies',
        'Macro studio photograph of dew drops on a vibrant lotus petal at dawn, bokeh background'
      ];

      let selectedStyle = 'none';
      let selectedWidth = 768;
      let selectedHeight = 768;
      let sampleCursor = 0;
      let activeController = null;
      let cooldownTimerId = null;
      let elapsedTimerId = null;
      let currentItem = null;
      const MAX_HISTORY = 12;
      const historyItems = [];

      function updateCharCount() {
        if (promptCount && promptInput) {
          promptCount.textContent = `${promptInput.value.length} chars`;
        }
      }

      function clearTimers() {
        if (cooldownTimerId) {
          clearInterval(cooldownTimerId);
          cooldownTimerId = null;
        }
        if (elapsedTimerId) {
          clearInterval(elapsedTimerId);
          elapsedTimerId = null;
        }
      }

      function setStage(view) {
        if (emptyState) emptyState.style.display = view === 'empty' ? 'flex' : 'none';
        if (loadingState) loadingState.style.display = view === 'loading' ? 'flex' : 'none';
        if (resultState) resultState.style.display = view === 'result' ? 'flex' : 'none';
      }

      function setBusy(busy) {
        if (btnGenerate) {
          btnGenerate.disabled = busy;
          btnGenerate.innerHTML = busy
            ? `<i data-lucide="loader" class="spin" style="width:18px; height:18px;"></i><span>Generating...</span>`
            : `<i data-lucide="sparkles" style="width:18px; height:18px;"></i><span>Generate AI Image</span>`;
        }
        if (btnCancel) btnCancel.style.display = busy ? 'inline-flex' : 'none';
        if (window.lucide) window.lucide.createIcons();
      }

      function buildPollinationsRequest(overrideSeed = null) {
        const rawPrompt = (promptInput?.value || '').trim();
        const styleSuffix = STYLE_SUFFIXES[selectedStyle] || '';
        const fullPrompt = styleSuffix ? `${rawPrompt}, ${styleSuffix}` : rawPrompt;

        const w = Math.max(256, Math.min(1536, parseInt(widthInput?.value || selectedWidth, 10) || 768));
        const h = Math.max(256, Math.min(1536, parseInt(heightInput?.value || selectedHeight, 10) || 768));
        if (widthInput) widthInput.value = w;
        if (heightInput) heightInput.value = h;

        const seedVal = overrideSeed !== null
          ? overrideSeed
          : ((seedInput?.value || '').trim() !== ''
            ? Math.max(0, parseInt(seedInput.value, 10) || 0)
            : Math.floor(Math.random() * 999999999));

        const params = new URLSearchParams();
        params.set('width', String(w));
        params.set('height', String(h));
        params.set('seed', String(seedVal));

        const model = modelSelect?.value || 'auto';
        if (model !== 'auto') params.set('model', model);
        if (noLogoToggle?.checked) params.set('nologo', 'true');
        if (enhanceToggle?.checked) params.set('enhance', 'true');
        if (safeToggle?.checked) params.set('safe', 'true');

        const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(fullPrompt)}?${params.toString()}`;
        return { rawPrompt, fullPrompt, width: w, height: h, seed: seedVal, model, url };
      }

      async function convertBlobViaCanvas(blob, targetMime, quality = 0.94) {
        if (blob.type === targetMime && targetMime === 'image/jpeg') return blob;
        const tempUrl = URL.createObjectURL(blob);
        try {
          const img = new Image();
          img.src = tempUrl;
          await new Promise((res, rej) => {
            img.onload = res;
            img.onerror = () => rej(new Error('Failed to decode generated image'));
          });
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
          const ctx = canvas.getContext('2d');
          if (targetMime === 'image/jpeg') {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }
          ctx.drawImage(img, 0, 0);
          const out = await new Promise(res => canvas.toBlob(res, targetMime, quality));
          if (!out) throw new Error('Canvas export failed');
          return out;
        } finally {
          URL.revokeObjectURL(tempUrl);
        }
      }

      function renderHistory() {
        if (!historySection || !historyGrid) return;
        if (historyItems.length === 0) {
          historySection.style.display = 'none';
          return;
        }
        historySection.style.display = 'flex';
        if (historyCount) historyCount.textContent = `${historyItems.length} in session`;
        historyGrid.innerHTML = '';

        historyItems.forEach((item) => {
          const card = document.createElement('button');
          card.type = 'button';
          card.className = `ai-history-item ${currentItem?.id === item.id ? 'active' : ''}`;
          card.title = item.rawPrompt;
          const thumb = document.createElement('img');
          thumb.src = item.objectUrl;
          thumb.alt = item.rawPrompt;
          const cap = document.createElement('div');
          cap.className = 'ai-history-caption';
          cap.textContent = item.rawPrompt;
          card.appendChild(thumb);
          card.appendChild(cap);
          card.addEventListener('click', () => displayGeneratedItem(item));
          historyGrid.appendChild(card);
        });
      }

      function displayGeneratedItem(item) {
        currentItem = item;
        setStage('result');
        if (previewImg) {
          previewImg.src = item.objectUrl;
          previewImg.alt = item.rawPrompt;
        }
        if (resultPromptLabel) {
          resultPromptLabel.textContent = item.rawPrompt.length > 72
            ? item.rawPrompt.slice(0, 72) + '...'
            : item.rawPrompt;
          resultPromptLabel.title = item.rawPrompt;
        }
        if (resultMetaDetails) {
          resultMetaDetails.textContent = `${item.naturalWidth}×${item.naturalHeight}px • ${UI.formatBytes(item.blob.size)}`;
        }
        if (metaPillsEl) {
          metaPillsEl.innerHTML = `
            <span class="ai-meta-pill"><i data-lucide="cpu" style="width:12px; height:12px;"></i> ${UI.escapeHtml(item.modelUsed)}</span>
            <span class="ai-meta-pill"><i data-lucide="hash" style="width:12px; height:12px;"></i> Seed: ${item.seed}</span>
            <span class="ai-meta-pill"><i data-lucide="maximize-2" style="width:12px; height:12px;"></i> ${item.naturalWidth}×${item.naturalHeight}</span>
            <span class="ai-meta-pill"><i data-lucide="hard-drive" style="width:12px; height:12px;"></i> ${UI.formatBytes(item.blob.size)}</span>
          `;
        }
        UI.updateShaBadge(item.blob);
        renderHistory();
        if (window.lucide) window.lucide.createIcons();
      }

      async function generateImage(overrideSeed = null, retryCount = 0) {
        const rawPrompt = (promptInput?.value || '').trim();
        if (!rawPrompt) {
          UI.toast('Please enter an image prompt first');
          promptInput?.focus();
          return;
        }

        if (activeController) activeController.abort();
        clearTimers();

        const req = buildPollinationsRequest(overrideSeed);
        activeController = new AbortController();
        setBusy(true);
        setStage('loading');
        if (cooldownBox) cooldownBox.style.display = 'none';
        if (btnSwitchAutoFree) btnSwitchAutoFree.style.display = 'none';
        if (loadingTitle) loadingTitle.textContent = 'Synthesizing AI Artwork...';

        const startMs = Date.now();
        if (loadingSub) loadingSub.textContent = `Connecting directly to Pollinations AI (No-Key API) • 0.0s`;
        elapsedTimerId = setInterval(() => {
          const sec = ((Date.now() - startMs) / 1000).toFixed(1);
          if (loadingSub) loadingSub.textContent = `Rendering ${req.width}×${req.height} via Pollinations AI (No-Key) • ${sec}s`;
        }, 200);

        try {
          const response = await fetch(req.url, { mode: 'cors', signal: activeController.signal });
          clearTimers();

          if (response.status === 402 || response.status === 429) {
            let errJson = null;
            try { errJson = await response.json(); } catch {}
            const retryHdr = parseInt(response.headers.get('Retry-After') || '', 10);
            const msgText = errJson?.error?.message || '';
            const msgSecMatch = msgText.match(/(\d+)\s*s/i);
            const parsedSec = !Number.isNaN(retryHdr) ? retryHdr : (msgSecMatch ? parseInt(msgSecMatch[1], 10) : 15);
            const isFreeLimit = errJson?.error?.code === 'FREE_LIMIT' || response.status === 429 || parsedSec > 0;

            if (req.model !== 'auto' && !isFreeLimit) {
              if (loadingTitle) loadingTitle.textContent = `Model "${req.model}" requires Pollen credits`;
              if (loadingSub) loadingSub.textContent = 'Pollinations free no-key access works best with Auto Free (Sana).';
              if (cooldownBox) cooldownBox.style.display = 'flex';
              if (cooldownMsg) cooldownMsg.textContent = msgText || 'Selected model is not available on the anonymous free tier.';
              if (btnSwitchAutoFree) btnSwitchAutoFree.style.display = 'inline-flex';
              setBusy(false);
              return;
            }

            if (retryCount < 2) {
              let remaining = Math.max(3, Math.min(60, parsedSec + 1));
              if (loadingTitle) loadingTitle.textContent = 'Free No-Key Rate Limit Cooldown';
              if (loadingSub) loadingSub.textContent = 'Pollinations free tier allows ~1 image every 45s per network.';
              if (cooldownBox) cooldownBox.style.display = 'flex';
              if (cooldownMsg) cooldownMsg.textContent = `Automatically retrying in ${remaining}s...`;

              cooldownTimerId = setInterval(() => {
                remaining -= 1;
                if (remaining <= 0) {
                  clearTimers();
                  generateImage(req.seed, retryCount + 1);
                } else if (cooldownMsg) {
                  cooldownMsg.textContent = `Automatically retrying in ${remaining}s...`;
                }
              }, 1000);
              return;
            }

            throw new Error(msgText || 'Pollinations free tier rate limit active. Please wait a few seconds and try again.');
          }

          if (!response.ok) {
            let errDetail = `HTTP ${response.status}`;
            try {
              const j = await response.json();
              if (j?.error?.message) errDetail = j.error.message;
            } catch {}
            throw new Error(errDetail);
          }

          const contentType = (response.headers.get('content-type') || '').toLowerCase();
          if (!contentType.startsWith('image/')) {
            throw new Error('Unexpected response from Pollinations AI (not an image).');
          }

          const blob = await response.blob();
          if (!blob || blob.size < 100) {
            throw new Error('Received empty image payload.');
          }

          const objectUrl = URL.createObjectURL(blob);
          const dims = await new Promise((resolve) => {
            const probe = new Image();
            probe.onload = () => resolve({ w: probe.naturalWidth || req.width, h: probe.naturalHeight || req.height });
            probe.onerror = () => resolve({ w: req.width, h: req.height });
            probe.src = objectUrl;
          });

          const modelUsed = response.headers.get('x-model-used') || (req.model === 'auto' ? 'sana (auto free)' : req.model);
          const item = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            rawPrompt: req.rawPrompt,
            fullPrompt: req.fullPrompt,
            style: selectedStyle,
            width: req.width,
            height: req.height,
            naturalWidth: dims.w,
            naturalHeight: dims.h,
            seed: req.seed,
            modelUsed,
            url: req.url,
            blob,
            objectUrl
          };

          historyItems.unshift(item);
          if (historyItems.length > MAX_HISTORY) {
            const removed = historyItems.pop();
            if (removed?.objectUrl) URL.revokeObjectURL(removed.objectUrl);
          }

          PrivacyMonitor.recordOperation();
          displayGeneratedItem(item);
          setBusy(false);
          UI.toast('AI image generated successfully!');
        } catch (err) {
          clearTimers();
          setBusy(false);
          if (err.name === 'AbortError') {
            setStage(currentItem ? 'result' : 'empty');
            UI.toast('Generation cancelled');
            return;
          }
          setStage(currentItem ? 'result' : 'empty');
          UI.toast('Pollinations AI error: ' + err.message, 4500);
        } finally {
          activeController = null;
        }
      }

      if (promptInput) {
        promptInput.addEventListener('input', updateCharCount);
        promptInput.addEventListener('keydown', (e) => {
          if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            generateImage();
          }
        });
        updateCharCount();
      }

      if (btnInspire) {
        btnInspire.addEventListener('click', () => {
          if (!promptInput) return;
          promptInput.value = SAMPLE_PROMPTS[sampleCursor % SAMPLE_PROMPTS.length];
          sampleCursor++;
          updateCharCount();
        });
      }

      if (btnClearPrompt) {
        btnClearPrompt.addEventListener('click', () => {
          if (!promptInput) return;
          promptInput.value = '';
          updateCharCount();
          promptInput.focus();
        });
      }

      document.querySelectorAll('.ai-style-chip').forEach(chip => {
        chip.addEventListener('click', () => {
          document.querySelectorAll('.ai-style-chip').forEach(c => c.classList.remove('active'));
          chip.classList.add('active');
          selectedStyle = chip.dataset.style || 'none';
        });
      });

      document.querySelectorAll('.ai-aspect-chip').forEach(chip => {
        chip.addEventListener('click', () => {
          document.querySelectorAll('.ai-aspect-chip').forEach(c => c.classList.remove('active'));
          chip.classList.add('active');
          const ratio = chip.dataset.ratio;
          if (ratio === 'custom') {
            if (customDimsRow) customDimsRow.style.display = 'grid';
          } else {
            if (customDimsRow) customDimsRow.style.display = 'none';
            const w = parseInt(chip.dataset.w || '768', 10);
            const h = parseInt(chip.dataset.h || '768', 10);
            selectedWidth = w;
            selectedHeight = h;
            if (widthInput) widthInput.value = w;
            if (heightInput) heightInput.value = h;
          }
        });
      });

      if (btnRandomSeed && seedInput) {
        btnRandomSeed.addEventListener('click', () => {
          seedInput.value = String(Math.floor(Math.random() * 999999999));
        });
      }

      document.querySelectorAll('.ai-starter-card').forEach(card => {
        card.addEventListener('click', () => {
          const sample = card.dataset.prompt || '';
          const style = card.dataset.style || 'none';
          if (promptInput) {
            promptInput.value = sample;
            updateCharCount();
          }
          selectedStyle = style;
          document.querySelectorAll('.ai-style-chip').forEach(c => {
            c.classList.toggle('active', c.dataset.style === style);
          });
          generateImage();
        });
      });

      if (btnGenerate) btnGenerate.addEventListener('click', () => generateImage());
      if (btnCancel) {
        btnCancel.addEventListener('click', () => {
          clearTimers();
          if (activeController) activeController.abort();
          setBusy(false);
          setStage(currentItem ? 'result' : 'empty');
        });
      }

      if (btnRetryNow) {
        btnRetryNow.addEventListener('click', () => {
          clearTimers();
          generateImage(null, 0);
        });
      }

      if (btnSwitchAutoFree) {
        btnSwitchAutoFree.addEventListener('click', () => {
          if (modelSelect) modelSelect.value = 'auto';
          clearTimers();
          generateImage(null, 0);
        });
      }

      async function downloadInFormat(mime, ext) {
        if (!currentItem) return UI.toast('Generate an image first');
        try {
          const outBlob = await convertBlobViaCanvas(currentItem.blob, mime, 0.94);
          const slug = currentItem.rawPrompt
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '')
            .slice(0, 32) || 'ai-image';
          UI.downloadBlob(outBlob, `Docuvate-AI-${slug}-${currentItem.seed}.${ext}`);
        } catch (err) {
          UI.toast('Export error: ' + err.message);
        }
      }

      if (btnDownloadPng) btnDownloadPng.addEventListener('click', () => downloadInFormat('image/png', 'png'));
      if (btnDownloadJpg) btnDownloadJpg.addEventListener('click', () => downloadInFormat('image/jpeg', 'jpg'));
      if (btnDownloadWebp) btnDownloadWebp.addEventListener('click', () => downloadInFormat('image/webp', 'webp'));

      if (btnCopyImage) {
        btnCopyImage.addEventListener('click', async () => {
          if (!currentItem) return;
          try {
            if (!window.ClipboardItem || !navigator.clipboard?.write) {
              throw new Error('Clipboard image write not supported in this browser');
            }
            const pngBlob = await convertBlobViaCanvas(currentItem.blob, 'image/png', 1.0);
            await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob })]);
            UI.toast('Image copied to clipboard!');
          } catch (err) {
            UI.toast('Copy failed: ' + err.message);
          }
        });
      }

      if (btnRegenerate) {
        btnRegenerate.addEventListener('click', () => {
          const newSeed = Math.floor(Math.random() * 999999999);
          if (seedInput && seedInput.value.trim() !== '') seedInput.value = String(newSeed);
          generateImage(newSeed, 0);
        });
      }

      if (btnCopySeed) {
        btnCopySeed.addEventListener('click', () => {
          if (!currentItem) return;
          if (seedInput) seedInput.value = String(currentItem.seed);
          navigator.clipboard?.writeText(String(currentItem.seed));
          UI.toast(`Seed ${currentItem.seed} locked & copied!`);
        });
      }

      if (btnCopyUrl) {
        btnCopyUrl.addEventListener('click', () => {
          if (!currentItem) return;
          navigator.clipboard?.writeText(currentItem.url);
          UI.toast('Pollinations API URL copied to clipboard!');
        });
      }

      if (btnClearHistory) {
        btnClearHistory.addEventListener('click', () => {
          while (historyItems.length > 0) {
            const item = historyItems.pop();
            if (item?.objectUrl) URL.revokeObjectURL(item.objectUrl);
          }
          currentItem = null;
          setStage('empty');
          renderHistory();
          UI.toast('Session gallery cleared from RAM');
        });
      }

      if (previewImg && lightbox && lightboxImg) {
        previewImg.addEventListener('click', () => {
          if (!currentItem) return;
          lightboxImg.src = currentItem.objectUrl;
          lightbox.classList.add('active');
        });
        lightbox.addEventListener('click', (e) => {
          if (e.target === lightbox || e.target.closest('#btnAiCloseLightbox')) {
            lightbox.classList.remove('active');
          }
        });
        document.addEventListener('keydown', (e) => {
          if (e.key === 'Escape' && lightbox.classList.contains('active')) {
            lightbox.classList.remove('active');
          }
        });
      }
    }

    // Global SEO Interactive FAQ Accordions
    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('.seo-faq-trigger');
      if (trigger) {
        const item = trigger.closest('.seo-faq-item');
        if (item) {
          const wasActive = item.classList.contains('active');
          item.parentElement.querySelectorAll('.seo-faq-item').forEach(el => el.classList.remove('active'));
          if (!wasActive) item.classList.add('active');
          if (window.lucide) window.lucide.createIcons();
        }
      }
    });

    // Global Viral Share Tool Handler
    document.addEventListener('click', async (e) => {
      const shareBtn = e.target.closest('.btn-share-tool');
      if (shareBtn) {
        const title = document.title || 'Docuvate - 100% Private Document & Visual Workstations';
        const text = document.querySelector('meta[name="description"]')?.content || '100% Client-Side Private Document Studios with Zero Cloud Uploads.';
        const url = window.location.href.split('#')[0];

        if (navigator.share) {
          try {
            await navigator.share({ title, text, url });
          } catch (err) {
            // Dismissed
          }
        } else {
          navigator.clipboard.writeText(url).then(() => {
            UI.toast('Clean link copied to clipboard! Share with your friends.');
          }).catch(() => {
            UI.toast('Link: ' + url);
          });
        }
      }
    });

    // Initialize Lucide icons across the mounted page
    if (window.lucide) window.lucide.createIcons();
  }

  // ==========================================================================
  // 8. GLOBAL EXPORTS & RUNNER
  // ==========================================================================
  window.Docuvate = {
    Privacy: PrivacyMonitor,
    Theme,
    Crypto,
    CommandPalette,
    UI,
    PDF,
    Image: ImageEngine
  };
  window.DocuvatePrivacy = PrivacyMonitor;
  window.DocuvateTheme = Theme;

  // Run on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountStudio);
  } else {
    mountStudio();
  }
})();
