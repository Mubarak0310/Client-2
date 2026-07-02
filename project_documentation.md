# Technical & Project Documentation
## Project: Huafrid Billimoria Official Website & Campaign Portal

---

## 1. Executive Summary
This document outlines the technical architecture, security layout, directory structure, and functional specifications of the official portal for **Huafrid Billimoria** (Para Triathlete & Campaigner). 

The application is built as a high-performance, responsive static web application. It is engineered with modern frontend practices, an optimized security policy, and professional asset management to serve as a reliable platform for brand collaborations and media kit acquisition.

---

## 2. Directory Structure & Organization
The codebase has been refactored from a flat root layout to a structured directory configuration that matches industry standards. This clean separation of concerns ensures maintainability and modular deployments.

```
/ (Root Directory)
├── index.html                  # Main entrance page
├── robots.txt                  # Search engine crawl rules
├── .htaccess                   # Production server configuration
├── css/
│   └── styles.css              # Custom styled responsive theme
├── js/
│   ├── main.js                 # Primary interaction logic and security handlers
│   ├── gallery-data.js         # Structured data registry for the photo strip
│   └── anti-clickjack.js       # Standalone sync breakout script
└── assets/
    └── images/
        ├── hero/
        │   └── *.jpg           # High-resolution hero elements
        └── gallery/
            └── *.webp          # Compressed webp assets (thumbnails + full size)
```

---

## 3. Technology Stack & Specs
* **Markup:** HTML5 (semantic, SEO-optimized structure).
* **Styling:** Vanilla CSS3 (custom custom-variable design tokens, grid/flexbox layout).
* **Programming:** Modern JavaScript (ES6+, `'use strict'` compliant).
* **Font & Icon Assets:** Space Grotesk, Plus Jakarta Sans (via Google Fonts); FontAwesome v6.4.0 (delivered securely via CDN).

---

## 4. Security & Hardening Architecture

The application implements a multi-layer security configuration, defending the client-side portal against modern web threats.

| Security Layer | Implementation Method | Purpose |
| :--- | :--- | :--- |
| **Content Security Policy (CSP)** | `<meta http-equiv="Content-Security-Policy">` + `.htaccess` | Blocks unauthorized scripts, CSS, inline injectors, and cross-origin resources. |
| **Subresource Integrity (SRI)** | Cryptographic SHA-512 hashes on external links | Verifies that CDN resources (FontAwesome) have not been modified or compromised. |
| **Clickjacking Protection** | `anti-clickjack.js` + `X-Frame-Options: DENY` | Blocks attackers from rendering the website inside an invisible iframe to perform UI redressing attacks. |
| **Honeypot Anti-Spam** | Hidden form fields + JS evaluation | Captures bot auto-fills and rejects automated form spam without interrupting human users. |
| **Input Sanitization** | JavaScript RegEx parsing | Strips HTML markup from text inputs to neutralize scripting payloads before delivery. |
| **Submission Rate Limiting** | Map-based client-side cooldown (5 seconds) | Prevents rapid double-submitting and form resource exhaustion. |
| **Referrer Privacy** | `referrerpolicy` + `rel="noopener noreferrer"` | Prevents leaks of user search terms and pathing when navigating out to Instagram/LinkedIn. |
| **HTTPS Enforcement & HSTS** | `.htaccess` rule engine | Redirects standard HTTP requests to encrypted HTTPS, enabling Strict Transport Security. |

---

## 5. Feature & Logic Specifications

### 5.1 Interactive Navigation
The application tracks the scroll position relative to document sections (`#hero`, `#story`, `#records`, `#sponsorship`, `#contact`) and appends the `.active` class to current viewport links. The header switches to `.scrolled` (semi-transparent state) once scroll depth exceeds 40px.

### 5.2 Dynamic Gallery Lightbox
* **Safe DOM Creation:** Thumbnails are mapped out of `js/gallery-data.js` and appended to the `#gallery-strip` container using `document.createElement()` to completely avoid `innerHTML` injection paths.
* **Responsive Lightbox:** Implements arrow key navigation, click-outside-to-close behavior, loader indicators during full-resolution fetches, and ESC key exit handlers.

### 5.3 Secure Form Actions
The site exposes two intake forms:
1. **Sponsorship Inquiry Form:** Collects partnership interest, organization, and message details.
2. **Media Kit Modal Form:** Collects representative details to authorize access to the digital assets.

Both forms trigger local client-side validation first (lengths, valid email patterns) followed by rate limiters and honeypot validation checks before executing simulated submit routines.

---

## 6. Accessibility & Compatibility Fallbacks
* **No-JS Safe Fallback:** A fixed `<noscript>` warning banner displays at the top of the viewport if JavaScript is blocked by the client's browser, detailing that active components (forms/lightbox) require scripting.
* **Autocompletes:** Form elements utilize official parameters (`autocomplete="name"`, `autocomplete="email"`, `autocomplete="organization"`) to facilitate secure auto-fills on mobile and desktop web browsers.

---

## 7. Deployment Instructions
1. Upload the files exactly as they are ordered in the directory structure.
2. Ensure the hosting engine (Apache, LiteSpeed) respects the root `.htaccess` file.
3. Configure the destination domain to support SSL certificates to let the HSTS policies execute.
