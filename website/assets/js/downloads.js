/**
 * BitChat Download Center — OS Detection, Platform Filter & Search Filter
 */
(function () {
  'use strict';

  function detectOS() {
    const ua = (window.navigator.userAgent || '').toLowerCase();
    const plat = (
      (window.navigator.userAgentData && window.navigator.userAgentData.platform) ||
      window.navigator.platform ||
      ''
    ).toLowerCase();

    if (plat.includes('win') || ua.includes('windows')) return 'windows';
    if (plat.includes('mac') || ua.includes('macintosh') || ua.includes('mac os')) return 'macos';
    if (plat.includes('linux') || ua.includes('linux') || ua.includes('x11')) return 'linux';
    return 'unknown';
  }

  function initDownloads() {
    const os = detectOS();
    const osBadge = document.getElementById('detected-os-badge');
    const osTitle = document.getElementById('detected-os-title');

    if (osBadge && osTitle) {
      if (os === 'windows') {
        osBadge.textContent = 'Detected OS: Windows (x64)';
        osTitle.textContent = 'BitChat v0.5.0 for Windows';
      } else if (os === 'linux') {
        osBadge.textContent = 'Detected OS: Linux (x86_64)';
        osTitle.textContent = 'BitChat v0.5.0 for Linux';
      } else if (os === 'macos') {
        osBadge.textContent = 'Detected OS: macOS (Apple Silicon / Source)';
        osTitle.textContent = 'BitChat v0.5.0 for macOS';
      }
    }

    const tableRows = document.querySelectorAll('.package-table tbody tr');
    let activeFilter = 'all';

    let activeQuery = '';

    function applyFilters() {
      const searchInput = document.getElementById('pkg-search');
      const query = (searchInput ? searchInput.value : activeQuery).toLowerCase().trim();

      tableRows.forEach(function (row) {
        const rowPlatform = row.getAttribute('data-platform') || '';
        const matchesTab = activeFilter === 'all' || rowPlatform === activeFilter;
        const matchesQuery = !query || row.textContent.toLowerCase().includes(query);
        row.style.display = matchesTab && matchesQuery ? '' : 'none';
      });
    }

    // Listen to unified Liquid Glass filter buttons & GlassInput search
    window.addEventListener('bitchat:filter-change', function (event) {
      const next = event && event.detail && event.detail.filter;
      if (typeof next === 'string') {
        activeFilter = next;
        applyFilters();
      }
    });

    window.addEventListener('bitchat:search-change', function (event) {
      const next = event && event.detail && event.detail.query;
      if (typeof next === 'string') {
        activeQuery = next;
        applyFilters();
      }
    });

    // Fallback listener if JS runs before React hydration
    document.querySelectorAll('[data-glass-filter-group] button[data-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeFilter = btn.getAttribute('data-filter') || 'all';
        applyFilters();
      });
    });

    const searchInput = document.getElementById('pkg-search');
    if (searchInput) {
      searchInput.addEventListener('input', applyFilters);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDownloads);
  } else {
    initDownloads();
  }
})();
