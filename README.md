# Gibbon LMS – Bulk Report Downloader

![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)
![Browser: Firefox](https://img.shields.io/badge/Browser-Firefox%20%7C%20Chrome-orange)
![Platform: Gibbon LMS](https://img.shields.io/badge/Platform-Gibbon%20LMS-blue)

> A zero-install browser console script that bulk-downloads all student reports from Gibbon LMS in one go — no clicking required.

---

## The Problem

In Gibbon's **Generate Reports → Run → Single** page, each student has a separate download button. With large classes, clicking them one by one is slow and error-prone.

## The Solution

Paste this script into your browser's Developer Console. It automatically finds every unique student report link on the page and downloads them sequentially, with a 2-second delay between each to avoid overloading the server.

---

## Quick Start

### 1. Open the Reports Page

Navigate to:
```
Home > Reports > Generate Reports > Run > Single
```
Make sure all reports show **"Final"** status before proceeding.

### 2. Open the Browser Console

| Browser | Shortcut |
|---------|----------|
| Firefox | `F12` → Console tab |
| Chrome  | `F12` → Console tab |

### 3. Paste & Run the Script

```javascript
{
  // ─── Collect unique download links ───────────────────────────
  const seen = new Set();
  const urls = [];

  document.querySelectorAll('a[href*="archive_byStudent_download"]').forEach(a => {
    const url = new URL(a.href);
    const id  = url.searchParams.get('gibbonReportArchiveEntryID');
    if (id && !url.searchParams.has('action') && !url.searchParams.has('gibbonReportID') && !seen.has(id)) {
      seen.add(id);
      urls.push(a.href);
    }
  });

  // ─── Guard: nothing found ─────────────────────────────────────
  if (urls.length === 0) {
    console.warn('⚠️ No reports found. Make sure reports are set to Final and the page is fully loaded.');
    throw new Error('No reports found.');
  }

  console.log(`📋 Found ${urls.length} report(s). Starting downloads...`);

  // ─── Expose a cancel handle ───────────────────────────────────
  let cancelled = false;
  window.__cancelDownloads = () => { cancelled = true; console.warn('🛑 Downloads cancelled.'); };

  // ─── Download one at a time with recursive setTimeout ─────────
  const DELAY_MS = 2000;

  function downloadNext(idx) {
    if (cancelled || idx >= urls.length) {
      if (!cancelled) console.log('✅ All reports downloaded successfully!');
      delete window.__cancelDownloads;
      return;
    }

    const link = document.createElement('a');
    link.href     = urls[idx];
    link.download = '';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    console.log(`⬇️  Downloading ${idx + 1} of ${urls.length}`);
    setTimeout(() => downloadNext(idx + 1), DELAY_MS);
  }

  downloadNext(0);
}
```

### 4. Allow Popups (if prompted)

If your browser shows a **"Popups blocked"** warning:
1. Click **Allow** (or "Allow popups for this site")
2. Re-run the script

---

## How It Works

```
Page loads → Script scans all anchor tags
           → Filters to unique download links only (deduplicates)
           → Warns and stops if no reports are found
           → Downloads one report every 2 seconds (sequential, no overlap)
           → Logs progress to the Console
           → Prints "✅ All reports downloaded!" when done
```

To cancel mid-run, type this in the Console and press Enter:
```javascript
__cancelDownloads()
```

Each student's entry appears **three times** in the page HTML. The script picks only the correct direct-download link and ignores the duplicates.

---

## Requirements

| Item | Details |
|------|---------|
| Browser | Firefox or Chrome |
| Report status | Must be **Final** (not Draft) |
| Popups | Must be **allowed** for your LMS domain |
| Installation | None — runs directly in the browser console |

---

## Limitations

- **Single page only** — the script processes the currently visible page. If your class spans multiple pages, run the script once per page.
- **Downloads go to your default Downloads folder** — file names are set by the server.
- **Requires an active session** — you must be logged in to Gibbon LMS when running the script.

---

## Tested On

| Field | Value |
|-------|-------|
| Platform | Gibbon LMS |
| Browser | Firefox |
| Page | Generate Reports → Run → Single |

---

## License

[MIT](LICENSE) — free to use, modify, and share.