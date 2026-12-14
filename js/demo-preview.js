(function () {
  'use strict';

  var ISLAND_STORAGE_KEY = 'dg_demo_island';
  var overlayEl = null;
  var panelEl = null;
  var screenEl = null;
  var loadingEl = null;
  var newTabBtn = null;
  var islandBtn = null;
  var lastFocusedEl = null;

  function readIslandPref() {
    try {
      return localStorage.getItem(ISLAND_STORAGE_KEY) !== '0';
    } catch (e) {
      return true;
    }
  }

  function writeIslandPref(show) {
    try {
      localStorage.setItem(ISLAND_STORAGE_KEY, show ? '1' : '0');
    } catch (e) {}
  }

  function applyIslandState(show) {
    if (!panelEl || !islandBtn) return;
    panelEl.classList.toggle('no-island', !show);
    islandBtn.textContent = show ? 'Ẩn Dynamic Island' : 'Hiện Dynamic Island';
  }

  function ensureModal() {
    if (overlayEl) return;

    overlayEl = document.createElement('div');
    overlayEl.className = 'dp-overlay';
    overlayEl.hidden = true;

    overlayEl.innerHTML =
      '<div class="dp-panel" role="dialog" aria-modal="true" aria-label="Xem trước mẫu quà">' +
        '<button type="button" class="dp-close" aria-label="Đóng xem trước">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>' +
        '</button>' +
        '<div class="dp-phone"><i class="dp-phone__btn"></i>' +
          '<div class="dp-screen">' +
            '<div class="dp-island" aria-hidden="true"></div>' +
            '<div class="dp-loading" aria-hidden="true"><span></span></div>' +
            '<div class="dp-home" aria-hidden="true"></div>' +
          '</div>' +
        '</div>' +
        '<p class="dp-note">Nếu khung trống (trình duyệt hoặc tiện ích chặn nhúng), hãy dùng nút "Mở trong tab mới" bên dưới.</p>' +
        '<div class="dp-actions">' +
          '<button type="button" class="dp-btn dp-btn--island"></button>' +
          '<a class="dp-btn dp-btn--primary" target="_blank" rel="noopener noreferrer">Mở trong tab mới</a>' +
          '<button type="button" class="dp-btn dp-btn--close">Đóng</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(overlayEl);

    panelEl = overlayEl.querySelector('.dp-panel');
    screenEl = overlayEl.querySelector('.dp-screen');
    loadingEl = overlayEl.querySelector('.dp-loading');
    newTabBtn = overlayEl.querySelector('.dp-btn--primary');
    islandBtn = overlayEl.querySelector('.dp-btn--island');

    var closeTopBtn = overlayEl.querySelector('.dp-close');
    var closeMobileBtn = overlayEl.querySelector('.dp-btn--close');

    if (closeTopBtn) closeTopBtn.addEventListener('click', closePreview);
    if (closeMobileBtn) closeMobileBtn.addEventListener('click', closePreview);

    overlayEl.addEventListener('click', function (e) {
      if (e.target === overlayEl) closePreview();
    });

    if (islandBtn) {
      islandBtn.addEventListener('click', function () {
        var nextShow = panelEl.classList.contains('no-island');
        applyIslandState(nextShow);
        writeIslandPref(nextShow);
      });
    }

    applyIslandState(readIslandPref());

    document.addEventListener('keydown', function (e) {
      if (overlayEl && !overlayEl.hidden && e.key === 'Escape') {
        closePreview();
      }
    });
  }

  function openPreview(url, title) {
    ensureModal();
    lastFocusedEl = document.activeElement;

    newTabBtn.href = url;
    panelEl.setAttribute('aria-label', title ? ('Xem trước mẫu quà: ' + title) : 'Xem trước mẫu quà');

    var oldFrame = screenEl.querySelector('iframe');
    if (oldFrame) oldFrame.remove();

    loadingEl.classList.remove('is-done');

    var frame = document.createElement('iframe');
    frame.title = title || 'Xem trước mẫu quà';
    frame.allow = 'autoplay; fullscreen; clipboard-write; accelerometer; gyroscope';
    frame.addEventListener('load', function () {
      loadingEl.classList.add('is-done');
    });
    frame.addEventListener('error', function () {
      loadingEl.classList.add('is-done');
    });
    frame.src = url;

    screenEl.insertBefore(frame, loadingEl);
    overlayEl.hidden = false;
    document.body.classList.add('dp-lock');
    void overlayEl.offsetWidth;
    overlayEl.classList.add('is-open');

    var isSmall = window.matchMedia && window.matchMedia('(max-width:560px)').matches;
    var focusTarget = overlayEl.querySelector(isSmall ? '.dp-btn--close' : '.dp-close');
    if (focusTarget && typeof focusTarget.focus === 'function') {
      try {
        focusTarget.focus({ preventScroll: true });
      } catch (e) {
        focusTarget.focus();
      }
    }
  }

  function closePreview() {
    if (!overlayEl || overlayEl.hidden) return;
    var frame = screenEl.querySelector('iframe');
    if (frame) {
      frame.src = 'about:blank';
      frame.remove();
    }
    overlayEl.classList.remove('is-open');
    document.body.classList.remove('dp-lock');
    setTimeout(function () {
      if (overlayEl && !overlayEl.classList.contains('is-open')) {
        overlayEl.hidden = true;
      }
    }, 220);
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      try {
        lastFocusedEl.focus({ preventScroll: true });
      } catch (e) {}
    }
  }

  document.addEventListener('click', function (e) {
    var link = e.target && e.target.closest && e.target.closest('a[data-demo-preview]');
    if (!link) return;
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }
    e.preventDefault();
    openPreview(link.href, link.getAttribute('data-demo-title') || '');
  });

  window.DGDemoPreview = {
    open: openPreview,
    close: closePreview
  };
})();
