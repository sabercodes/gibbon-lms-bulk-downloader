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
    return; // or throw new Error(...) outside a function context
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