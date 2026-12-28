/**
 * ============================================================================
 * DOCUVATE SERVICE WORKER (v3.1.0 OFFLINE AIRPLANE-MODE ENGINE)
 * 100% Client-Side Sandboxed Processing • Zero Cloud Uploads
 * Engineered by Raj Kishor Mahapatra
 * ============================================================================
 */

const CACHE_NAME = 'docuvate-v4.1.0-enterprise';

const STATIC_ASSETS = [
  './',
  './ai-image-generator.html',
  './ai-summarizer.html',
  './barcode-generator.html',
  './base64-pdf.html',
  './blur-face.html',
  './certificate-downloader.html',
  './compare-pdf.html',
  './compress-pdf.html',
  './compress-pdf-to-100kb.html',
  './convert-from-jpg.html',
  './convert-image.html',
  './crop-image.html',
  './crop-pdf.html',
  './delete-pages-pdf.html',
  './disclaimer.html',
  './edit-pdf.html',
  './excel-to-pdf.html',
  './extract-images-pdf.html',
  './extract-pages-pdf.html',
  './extract-text-pdf.html',
  './grayscale-pdf.html',
  './html-to-image.html',
  './html-to-pdf.html',
  './image-resizer-kb.html',
  './image-to-pdf.html',
  './index.html',
  './invert-pdf.html',
  './meme-generator.html',
  './merge-pdf.html',
  './ocr-pdf.html',
  './organize-pdf.html',
  './page-numbers-pdf.html',
  './passport-photo.html',
  './pdf-forms.html',
  './pdf-metadata.html',
  './pdf-to-excel.html',
  './pdf-to-image.html',
  './pdf-to-markdown.html',
  './pdf-to-pdfa.html',
  './pdf-to-powerpoint.html',
  './pdf-to-word.html',
  './photo-editor.html',
  './powerpoint-to-pdf.html',
  './protect-pdf.html',
  './qr-code.html',
  './redact-pdf.html',
  './remove-background.html',
  './repair-pdf.html',
  './resize-image.html',
  './rotate-image.html',
  './rotate-pdf.html',
  './scan-to-pdf.html',
  './sign-pdf.html',
  './split-pdf.html',
  './terms.html',
  './translate-pdf.html',
  './unlock-pdf.html',
  './upscale-image.html',
  './watermark-image.html',
  './watermark-pdf.html',
  './word-to-pdf.html',
  './css/style.css',
  './js/app.js',
  './js/extra-studios.js',
  './js/bulk-processor.js',
  './js/upi-widget.js',
  './vendor/lucide.min.js',
  './vendor/pdf-lib.min.js',
  './vendor/pdf.min.js',
  './vendor/pdf.worker.min.js',
  './vendor/jszip.min.js',
  './vendor/heic2any.min.js',
  './vendor/tesseract.min.js',
  './vendor/html2canvas.min.js',
  './vendor/jspdf.umd.min.js',
  './vendor/mammoth.browser.min.js',
  './vendor/qrcode.min.js',
  './vendor/puter.js',
  './logo.png',
  './assets/developer.png',
  './assets/og-banner.png',
  './manifest.json',
  './opensearch.xml',
  './sitemap.xml'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting())
      .catch((err) => console.warn('[Docuvate PWA] Pre-cache partial warning:', err))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  if (req.url.includes('pollinations.ai')) return;

  event.respondWith(
    caches.match(req).then((cachedResponse) => {
      if (cachedResponse) {
        // Return cached copy immediately; fetch update in background for assets
        fetch(req).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            caches.open(CACHE_NAME).then((cache) => cache.put(req, networkResponse));
          }
        }).catch(() => {/* Offline */});
        return cachedResponse;
      }
      return fetch(req).then((networkResponse) => {
        if (!networkResponse || networkResponse.status !== 200) {
          return networkResponse;
        }
        const responseToCache = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(req, responseToCache);
        });
        return networkResponse;
      }).catch(() => {
        if (req.headers.get('accept')?.includes('text/html')) {
          return caches.match('./index.html');
        }
      });
    })
  );
});
