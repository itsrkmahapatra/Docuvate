# 📄 Docuvate (v4.1.0)

> **Privacy-First PDF, Image & AI Workstation Suite — 58 Dedicated Studios in Your Browser**  
> *Local Browser File Processing • Bulk Queue & ZIP Downloads • No-Key AI via Pollinations AI • Offline-Ready PWA*

[![Live Production](https://img.shields.io/badge/Production-Live%20on%20GitHub%20Pages-brightgreen.svg?style=flat-square)](https://itsrkmahapatra.github.io/Docuvate/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)
[![Tools](https://img.shields.io/badge/Studios-58%20Dedicated%20Tools-blue.svg?style=flat-square)](https://itsrkmahapatra.github.io/Docuvate/)
[![PWA Ready](https://img.shields.io/badge/PWA-Core%20Tools%20Offline%20Ready-emerald.svg?style=flat-square)](https://itsrkmahapatra.github.io/Docuvate/)
[![Built By](https://img.shields.io/badge/Author-Raj%20Kishor%20Mahapatra-purple.svg?style=flat-square)](https://itsrkmahapatra.qzz.io/)

---

## 🌟 What is Docuvate?

**Docuvate** is a free, open-source, privacy-first web suite offering **58 dedicated PDF, Image, AI, and Utility studios** (61 pages including homepage, [Terms](terms.html), and [Disclaimer](disclaimer.html)).

Unlike cloud document sites that upload your sensitive files to remote servers, **Docuvate processes core PDF, image, OCR, QR, and barcode tasks locally inside your browser's memory** using locally bundled engines (`pdf-lib`, `pdf.js`, `tesseract.js`, `heic2any`, `jszip`, `mammoth`, `html2canvas`, `jspdf`, `qrcode`, `lucide`) — with **no Docuvate backend, no accounts, no ads, and no paywalls**.

For online features, your browser communicates directly with their respective public endpoints:
* **AI Image Generator** — calls [Pollinations AI](https://pollinations.ai/) directly (`image.pollinations.ai`) with **no API key required**.
* **AI Summarizer & Translate PDF** — calls [Pollinations AI](https://pollinations.ai/) directly (`text.pollinations.ai`) with automatic local extractive fallback for summarization.
* **Odisha e-District Downloader** — connects directly to its public gateway endpoint for citizen certificate retrieval.

---

## 🏗️ Architecture & Processing Flow

```mermaid
graph TD
    UserFile["User File (PDF / Image / Doc)"] --> LocalRAM["Client Browser RAM"]

    subgraph BrowserSandbox["Local Browser Processing (Core Tools)"]
        LocalRAM --> EnginePDF["PDF Engines (PDF-Lib & PDF.js)"]
        LocalRAM --> EngineImg["Canvas 2D & HEIC Decoder"]
        LocalRAM --> EngineOCR["OCR Engine (Tesseract.js)"]
        LocalRAM --> BulkQueue["Universal Bulk Queue & ZIP Exporter"]
        EnginePDF --> CryptoAudit["WebCrypto SHA-256 Checksum"]
        EngineImg --> CryptoAudit
        EngineOCR --> CryptoAudit
    end

    subgraph DirectAPIs["Direct Public Endpoints (Online Tools Only)"]
        PollinationsImg["Pollinations AI Image (No Key)"]
        PollinationsTxt["Pollinations AI Text (No Key)"]
        ODishaGov["Odisha e-District Public Endpoint"]
    end

    CryptoAudit --> DownloadBlob["Direct Blob Download (.pdf / .png / .jpg / .webp / .zip)"]
    LocalRAM -.-> DirectAPIs
```

---

## 🧰 Complete Studio Catalog (58 Tools)

### 📑 PDF Tools (40 Studios)
* **Organize PDF (6):** [Merge PDF](merge-pdf.html) • [Split PDF](split-pdf.html) • [Remove Pages](delete-pages-pdf.html) • [Extract Pages](extract-pages-pdf.html) • [Organize PDF](organize-pdf.html) • [Scan to PDF](scan-to-pdf.html)
* **Optimize PDF (3):** [Compress PDF](compress-pdf.html) • [Repair PDF](repair-pdf.html) • [OCR PDF](ocr-pdf.html)
* **Convert to PDF (5):** [JPG to PDF](image-to-pdf.html) • [Word to PDF](word-to-pdf.html) • [PowerPoint to PDF](powerpoint-to-pdf.html) • [Excel to PDF](excel-to-pdf.html) • [HTML to PDF](html-to-pdf.html)
* **Convert from PDF (5):** [PDF to JPG](pdf-to-image.html) • [PDF to Word](pdf-to-word.html) • [PDF to PowerPoint](pdf-to-powerpoint.html) • [PDF to Excel](pdf-to-excel.html) • [PDF to PDF/A](pdf-to-pdfa.html)
* **Edit PDF (6):** [Rotate PDF](rotate-pdf.html) • [Add Page Numbers](page-numbers-pdf.html) • [Add Watermark](watermark-pdf.html) • [Crop PDF](crop-pdf.html) • [Edit PDF](edit-pdf.html) • [PDF Forms](pdf-forms.html)
* **PDF Security (5):** [Unlock PDF](unlock-pdf.html) • [Protect PDF](protect-pdf.html) • [Sign PDF](sign-pdf.html) • [Redact PDF](redact-pdf.html) • [Compare PDF](compare-pdf.html)
* **PDF AI (3):** [AI Summarizer](ai-summarizer.html) • [Translate PDF](translate-pdf.html) • [PDF to Markdown](pdf-to-markdown.html)
* **PDF Extract & Convert (5):** [Extract Images](extract-images-pdf.html) • [Extract Text](extract-text-pdf.html) • [Base64 PDF](base64-pdf.html) • [Grayscale PDF](grayscale-pdf.html) • [Invert PDF](invert-pdf.html)
* **PDF Security & Exam (2):** [Compress PDF to 100KB](compress-pdf-to-100kb.html) • [PDF Metadata](pdf-metadata.html)

### 🖼️ Image Tools (14 Studios)
* **Image AI (1):** [AI Image Generator](ai-image-generator.html)
* **Optimize (3):** [Compress Image](image-resizer-kb.html) • [Upscale](upscale-image.html) • [Remove Background](remove-background.html)
* **Create (2):** [Meme Generator](meme-generator.html) • [Photo Editor](photo-editor.html)
* **Modify (3):** [Resize Image](resize-image.html) • [Crop Image](crop-image.html) • [Rotate Image](rotate-image.html)
* **Convert (3):** [Convert to JPG](convert-image.html) • [Convert from JPG](convert-from-jpg.html) • [HTML to Image](html-to-image.html)
* **Security (2):** [Watermark Image](watermark-image.html) • [Blur Face](blur-face.html)

### 🛠️ Utilities & Govt (4 Studios)
* [Passport Photo](passport-photo.html) • [QR Code Generator](qr-code.html) • [Barcode Generator](barcode-generator.html) • [Odisha e-District Downloader](certificate-downloader.html)

---

## ⚡ Key Features

* **Universal Bulk Processing (`js/bulk-processor.js`):** Batch-process multiple files across 35+ studios with a live progress queue and 1-click ZIP archive download (plus native multi-file workflows in Merge PDF, JPG to PDF, and Scan to PDF).
* **Strict Target-KB Compression:** Binary-search compression presets (20KB, 50KB, 100KB, 200KB, 500KB) tailored for UPSC, SSC, IBPS, and state PSC portals.
* **Direct No-Key AI Studios:** Generate artwork with Pollinations AI (with automatic cooldown handling and local PNG/JPG/WebP export), summarize PDFs, and translate PDFs without API keys or accounts.
* **WebCrypto SHA-256 Integrity:** Client-side SHA-256 checksums and local PDF password protection.
* **Responsive & Themeable:** Fully responsive across mobile, tablet, and desktop with light/dark theme toggle.
* **Offline-Ready PWA (`sw.js`):** Pre-cached (`docuvate-v4.1.0-enterprise`) so core PDF, image, QR, and barcode studios work offline once loaded.
* **Consolidated Legal Docs:** Unified [Terms & Conditions](terms.html) and [Disclaimers](disclaimer.html) (covering local tools, AI image generation, and the Odisha e-District utility).

---

## 🛠️ Technology Stack

| Layer | Files / Libraries |
| :--- | :--- |
| **Core** | Pure HTML5, CSS3, Vanilla JavaScript (no build step required) |
| **Styling & Logic** | `css/style.css`, `js/app.js`, `js/extra-studios.js`, `js/bulk-processor.js`, `js/upi-widget.js` |
| **PDF Processing** | `vendor/pdf-lib.min.js`, `vendor/pdf.min.js`, `vendor/pdf.worker.min.js` |
| **Office & Documents** | `vendor/mammoth.browser.min.js` |
| **OCR & Vision** | `vendor/tesseract.min.js` |
| **Images & Export** | `vendor/heic2any.min.js`, `vendor/jszip.min.js`, `vendor/jspdf.umd.min.js`, `vendor/html2canvas.min.js`, `vendor/qrcode.min.js`, HTML5 Canvas 2D |
| **Icons** | `vendor/lucide.min.js` |
| **CI/CD** | GitHub Actions syntax checks (`node -c`) & GitHub Pages deployment |

---

## 💻 Local Development

Docuvate is a static site with zero build dependencies. Clone and serve it locally with any static HTTP server:

```bash
git clone https://github.com/itsrkmahapatra/Docuvate.git
cd Docuvate
# Using Python
python -m http.server 8000
# Or using Node.js
npx serve .
```

Then open `http://localhost:8000` in your browser.

---

## 📚 Project Links

* **Contributing Guide:** [CONTRIBUTING.md](CONTRIBUTING.md)
* **Code of Conduct:** [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)
* **Security Policy:** [SECURITY.md](SECURITY.md)
* **License:** [MIT License](LICENSE)
* **Terms & Conditions:** [terms.html](terms.html)
* **Disclaimers:** [disclaimer.html](disclaimer.html)

---

## 👨‍💻 Author

**Docuvate** is designed and maintained by **[Raj Kishor Mahapatra](https://itsrkmahapatra.qzz.io/)**.  
Licensed under the [MIT License](LICENSE).
