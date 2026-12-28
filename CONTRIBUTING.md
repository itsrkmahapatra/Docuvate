# Contributing to Docuvate

Thank you for your interest in contributing to **Docuvate**! We welcome bug reports, documentation updates, accessibility/responsive improvements, and new client-side tool contributions.

## 🚀 Local Setup

Docuvate is a pure static web app (**HTML5, CSS3, Vanilla JavaScript**) with **no build step** and locally bundled libraries in `vendor/`.

1. **Fork & Clone** the repository:
   ```bash
   git clone https://github.com/YOUR-USERNAME/Docuvate.git
   cd Docuvate
   ```
2. **Serve Locally** over HTTP (required for Service Worker & ES/worker APIs):
   ```bash
   # Using Python
   python -m http.server 8000
   # Or using Node.js
   npx serve .
   ```
3. Open `http://localhost:8000` in your browser.

## 📐 Project Guidelines

When contributing to Docuvate, please follow these core conventions:

* **Privacy-First:** Core PDF, image, QR, and barcode tools must process user files strictly in local browser memory with zero uploads to any Docuvate server. Clearly document any external public endpoint calls (such as Pollinations AI or Odisha e-District).
* **No External Build Required:** Keep all vendor libraries bundled locally inside `vendor/`. Do not introduce unnecessary frameworks, trackers, ads, or CDN dependencies.
* **Consistent Layout & Navigation:** Keep the site header minimal (logo + Home link) and preserve the responsive layout rules in `css/style.css` across mobile, tablet, and desktop.
* **Bulk Support:** When adding a new batchable PDF or image studio, wire it up with `js/bulk-processor.js` so users can process multiple files and download a ZIP archive.
* **Service Worker & Sitemap:** When adding, renaming, or removing HTML pages or JS/CSS assets, update `sw.js` (and bump the cache version), `sitemap.xml`, and `index.html`.
* **Legal Pages:** Keep disclaimers consolidated in `disclaimer.html` and terms in `terms.html`.

## 🧪 Verification & Checks

Before opening a pull request, verify:

1. **JavaScript Syntax:** Run `node -c` on any modified JS files (mirrors our GitHub Actions CI workflow):
   ```bash
   node -c js/app.js
   node -c js/extra-studios.js
   node -c js/bulk-processor.js
   node -c sw.js
   ```
2. **Browser Testing:** Test your changes in the browser across desktop and mobile viewport sizes, in both light and dark themes, and confirm there are no console errors.
3. **JSON-LD / XML Validity:** If you edit `index.html` structured data or `sitemap.xml`, ensure the JSON-LD and XML remain valid.

## 🌿 Branching & Pull Requests

* Create a descriptive branch from `master`:
  * `feat/short-description` for new features
  * `fix/short-description` for bug fixes
  * `docs/short-description` for documentation updates
* Open your Pull Request targeting the **`master`** branch.
* Include a clear summary of what changed, why, and how you tested it.

## ✍️ Conventional Commit Messages

We use conventional commit messages:

* `feat:` — A new feature or tool
* `fix:` — A bug fix or responsive layout fix
* `docs:` — Documentation changes (README, FAQ, legal pages)
* `chore:` — Maintenance, cache version bumps, or CI updates
* `refactor:` — Code restructuring without changing behavior
* `style:` — CSS/formatting changes

Example: `feat: add batch ZIP download support to compress-pdf`
