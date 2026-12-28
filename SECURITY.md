# Security Policy

## Privacy & Architecture Statement

**Docuvate** is built on a privacy-first, client-side architecture with no Docuvate backend servers, user accounts, or databases:

* **Local File Processing (Core Studios):** All core PDF, image editing, OCR, QR, and barcode studios run locally in your browser memory using bundled `vendor/` libraries. Files are never uploaded to Docuvate.
* **Direct Public Endpoints (Online Studios Only):**
  * **AI Image Generator** calls [Pollinations AI](https://pollinations.ai/) (`image.pollinations.ai`) directly from the browser with no API key. Prompts sent to this tool are processed by Pollinations AI under its own terms.
  * **AI Summarizer & Translate PDF** call Pollinations AI (`text.pollinations.ai`) directly when generating AI output (with a local extractive fallback for summarization).
  * **Odisha e-District Downloader** connects directly to its public gateway endpoint when fetching issued certificates.
* **No Ads or Trackers:** Docuvate does not run advertising scripts or behavioral tracking.
* **Client-Side Integrity:** Supports local WebCrypto SHA-256 checksums and local PDF password protection.

For full legal disclosures, see [disclaimer.html](disclaimer.html) and [terms.html](terms.html).

## Supported Versions

Only the latest commit on the **`master`** branch (deployed live to GitHub Pages) receives security fixes and updates.

| Version | Supported |
| :--- | :--- |
| Latest (`master` / v4.1.0) | :white_check_mark: |
| Older commits / tags | :x: |

## Reporting a Vulnerability

If you discover a security vulnerability (for example: Cross-Site Scripting (XSS), unsafe HTML injection, Service Worker cache poisoning, or unintended data exposure), please do **not** open a public GitHub issue.

Instead, report it responsibly by emailing **raju.chikitigada@gmail.com** with:

1. A clear description of the vulnerability and its potential impact.
2. Steps to reproduce (or a minimal proof of concept).
3. The affected file(s) or studio URL.

We aim to acknowledge reports within **48 hours** and address confirmed issues as promptly as possible.
