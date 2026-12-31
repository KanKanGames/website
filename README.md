# KanKan Studios Website

Portfolio and studio website for **KanKan Studios** — a performance-first game development studio. Live at [kankangames.com](https://kankangames.com).

## Stack

- Static HTML + pre-built Tailwind CSS (`css/tailwind.css`)
- Self-hosted fonts (`css/fonts.css` + `assets/fonts/*.woff2`) and EmailJS SDK (`js/email.min.js`) — zero third-party requests on initial load
- Static HTML wiki generated from `wiki/*.md` via `scripts/build-wiki.mjs` (`marked`)
- Vanilla JavaScript
- Hosted on GitHub Pages with a custom domain (`CNAME`)
- Contact & launch-notify forms powered by [EmailJS](https://emailjs.com) (no server required)

## Setup

### 1. Clone, build & serve locally

```bash
git clone https://github.com/Tikky1/KanKanGames-Website.git
cd KanKanGames-Website
npm install
npm run build
# Serve locally (fetch() calls don't work from file://), e.g.:
npx serve .
```

**Individual build scripts:**
- `npm run build:assets` — copies self-hosted `.woff2` fonts (`css/fonts.css`) and `js/email.min.js`
- `npm run build:partials` — bakes `partials/navbar.html` & `partials/footer.html` and resolves `data-link` hrefs
- `npm run build:css` — compiles & minifies `css/tailwind.css` from `tailwind.config.js`
- `npm run build:wiki` — compiles `wiki/*.md` into static HTML pages, updates `wiki/_media/search-index.json` & `sitemap.xml`, and validates all internal links/anchors

### 2. Email contact form (EmailJS)

The contact form uses EmailJS so no backend or credentials are stored in the repo. You only need three public identifiers.

**Steps:**

1. Sign up at [emailjs.com](https://emailjs.com)
2. **Add an Email Service** — connect your Gmail / Outlook account → copy the **Service ID**
3. **Create an Email Template** — use these variables in the template body:
   - `{{from_name}}` — sender's name
   - `{{from_email}}` — sender's email (set as Reply-To)
   - `{{subject}}` — subject line
   - `{{message}}` — message body
   - Copy the **Template ID**
4. Go to **Account → API Keys** → copy your **Public Key**
5. In `index.html`, replace the three placeholder values:

```html
<!-- In <head> -->
<script>emailjs.init("YOUR_PUBLIC_KEY");</script>
```

```javascript
// In the <script> block at the bottom
const EMAILJS_SERVICE_ID  = 'YOUR_SERVICE_ID';
const EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID';
```

> **Security note:** The Public Key, Service ID, and Template ID are all public identifiers — they are safe to commit. No passwords are ever needed client-side. You can additionally restrict which domains can call your EmailJS account under *Account → Security*.

### 3. Social media & project links

All external links are stored in one file: `data/links.json`. Edit it and push — no need to touch `index.html`.

```json
{
  "social": {
    "github":    "https://github.com/KanKanGames",
    "linkedin":  "https://linkedin.com/in/yourname",
    "twitter":   "https://twitter.com/KanKanGames",
    "instagram": "https://instagram.com/kankangames",
    "youtube":   "https://youtube.com/@KanKanGames",
    "tiktok":    "https://tiktok.com/@kankangames"
  },
  "projects": {
    "deepbound": {
      "steam": ""
    },
    "shadowOfRoles": {
      "playStore": "https://play.google.com/store/apps/details?id=..."
    }
  }
}
```

After editing `links.json` or anything in `partials/`, run:

```bash
node scripts/build-partials.mjs
```

This bakes the navbar/footer into every page (between `<!-- @partial ... -->` / `<!-- @end ... -->` markers — don't hand-edit inside them) and writes the `links.json` URLs into every `data-link` href. The site still fetches `links.json` on page load as a fallback. Empty strings (`""`) leave the link as `#`. When `projects.deepbound.steam` is filled, the "Coming Soon" badge on the Deepbound card is automatically removed.

### 4. Deepbound version

The game version lives in one file: `data/deepbound.json` (`{ "version": "0.1.2" }`). Bump it on every release. In the wiki, write `{{version}}` in any `.md` file (cover page included) and it is filled in from that JSON — never hard-code the number.

### 5. Images & Press Kit Assets

Page-displayed images are served as compressed `.webp` files alongside the original `.jpg`/`.png` source assets:

| File | Used in |
|------|---------|
| `images/hero-bg.webp` | Hero section background |
| `images/deepbound.webp` | Deepbound key art — Steam box, homepage lightbox, press page |
| `images/deepbound-trailer.webp` | Deepbound trailer poster (matches the YouTube thumbnail) |
| `images/deepbound-card.webp` | Deepbound project card on the homepage |
| `images/deepbound-biomes.webp` | "Seven biomes" collage |
| `images/deepbound-logo.png` | Deepbound logo (site and wiki) |
| `images/shadow-of-roles.webp` | Shadow of Roles key art — trailer poster |
| `images/shadow-of-roles/*.webp` | Shadow of Roles screenshots (homepage strip + lightbox) |
| `images/press/screenshot1.webp` – `12.webp` | Homepage gameplay showcase, About cards, and Press Kit |
| `assets/hero-preview.mp4` + `images/hero-poster.webp` | Silent gameplay loop (cut from the v0.2.0 trailer) and its poster |
| `images/og-cover.jpg` | Open Graph / social share preview (1200×630) |
| `assets/deepbound-press-kit.zip` | Downloadable press kit bundle (full-res PNGs, icons, factsheet) |

## Deployment

Pushes to `main` are automatically deployed via GitHub Pages. The custom domain is configured in `CNAME`.

## Projects featured

- **Deepbound** — 2D modular sandbox powered by KanKan Engine (C++20) (Free Demo · [Steam](https://store.steampowered.com/app/4508390/Deepbound/))
- **Shadow of Roles** — Turn-based social deduction game ([Google Play](https://play.google.com/store/apps/details?id=com.kankangames.shadowofroles))
