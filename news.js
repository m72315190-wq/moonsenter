/* =========================================================================
   문스엔터 행사 소식 스크립트 (news.js)
   -------------------------------------------------------------------------
   · 목록은 news-data.js(NEWS_DATA)에서 불러와 그립니다.
   · admin.html(간편 편집기)에서 [변경사항 저장]을 누르면 이 브라우저의
     localStorage에 저장된 편집본(moonsenter.newsData.v1)을 먼저 보여줍니다.
   · 주소에 #소식id 를 붙이면(예: news.html#rakseongyeon-2026) 그 소식이
     바로 상세 보기로 열립니다.
   ========================================================================= */
(function () {
  'use strict';

  var STORAGE_KEYS = {
    site: 'moonsenter.siteData.v1',
    news: 'moonsenter.newsData.v1',
    portfolio: 'moonsenter.portfolioData.v1'
  };

  var CATEGORIES = ['전체', '행사 후기', '장비·렌탈', '공지'];

  var ICON = {
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>',
    image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" y1="12" x2="20" y2="12"></line><polyline points="14 6 20 12 14 18"></polyline></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>'
  };

  /* ---------------------------------------------------------------------
     작은 도구
     --------------------------------------------------------------------- */
  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  var escAttr = esc;

  function isPlainObject(v) { return v && typeof v === 'object' && !Array.isArray(v); }

  function deepMerge(base, over) {
    if (Array.isArray(base)) return Array.isArray(over) ? over.slice() : base.slice();
    if (isPlainObject(base)) {
      var out = {};
      Object.keys(base).forEach(function (k) { out[k] = base[k]; });
      if (isPlainObject(over)) {
        Object.keys(over).forEach(function (k) {
          out[k] = k in base ? deepMerge(base[k], over[k]) : over[k];
        });
      }
      return out;
    }
    return over !== undefined && over !== null ? over : base;
  }

  function clone(v) { return JSON.parse(JSON.stringify(v)); }

  function readJson(key) {
    try { var raw = window.localStorage.getItem(key); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  }

  function telHref(phone) { return 'tel:' + String(phone || '').replace(/[^0-9+]/g, ''); }

  function setText(id, value) {
    var el = document.getElementById(id);
    if (el) el.textContent = value == null ? '' : String(value);
  }

  function formatDate(d) {
    var s = String(d || '').trim();
    var m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (m) return m[1] + '.' + ('0' + m[2]).slice(-2) + '.' + ('0' + m[3]).slice(-2);
    return s.replace(/-/g, '.');
  }

  function catClass(cat) {
    if (cat === '공지') return ' news-cat--notice';
    if (cat === '장비·렌탈') return ' news-cat--gear';
    return '';
  }

  /* ---------------------------------------------------------------------
     데이터 불러오기
     --------------------------------------------------------------------- */
  var PREVIEW_OFF = false;
  try { PREVIEW_OFF = new URLSearchParams(window.location.search).get('preview') === 'off'; } catch (e) { PREVIEW_OFF = false; }

  var site = {};
  var news = [];
  var currentFilter = '전체';
  var activeId = null;
  var galleryIndex = 0;
  var lastFocus = null;

  function normalizeNews(arr) {
    if (!Array.isArray(arr)) return [];
    return arr.map(function (p, i) {
      var o = Object.assign({}, p);
      o.id = String(o.id || ('news-' + (i + 1)));
      o.category = o.category || '공지';
      o.date = o.date || '';
      o.title = o.title || '문스엔터 소식';
      o.location = o.location || '';
      o.summary = o.summary || '';
      if (Array.isArray(o.services)) o.services = o.services.map(function (s) { return String(s == null ? '' : s).trim(); }).filter(Boolean);
      else if (typeof o.services === 'string') o.services = o.services.split(/[\n,]/).map(function (s) { return s.trim(); }).filter(Boolean);
      else o.services = [];
      if (Array.isArray(o.body)) o.body = o.body.map(function (s) { return String(s == null ? '' : s); }).filter(function (s) { return s.trim() !== ''; });
      else if (typeof o.body === 'string') o.body = o.body.split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean);
      else o.body = [];
      var imgs = Array.isArray(o.images) ? o.images : [];
      o.images = imgs.map(function (im) {
        if (typeof im === 'string') return im ? { src: im, caption: '' } : null;
        if (im && im.src) return { src: im.src, caption: im.caption || '' };
        return null;
      }).filter(Boolean);
      if (!o.summary && o.body.length) o.summary = o.body[0];
      return o;
    });
  }

  function loadData() {
    var defaultsSite = window.SITE_DATA || {};
    var defaultsNews = window.NEWS_DATA || [];
    var storedSite = PREVIEW_OFF ? null : readJson(STORAGE_KEYS.site);
    var storedNews = PREVIEW_OFF ? null : readJson(STORAGE_KEYS.news);
    site = storedSite && isPlainObject(storedSite) ? deepMerge(clone(defaultsSite), storedSite) : clone(defaultsSite);
    news = normalizeNews(Array.isArray(storedNews) ? storedNews : clone(Array.isArray(defaultsNews) ? defaultsNews : []));
  }

  /* 사이트 기본정보(전화·이메일·상호 등)를 헤더·푸터에 반영 */
  function applySiteInfo() {
    var s = site || {};
    var b = s.brand || {};
    var c = s.company || {};
    var f = s.footer || {};
    var phone = c.phone || '010-7231-5190';
    var email = s.quoteEmail || c.email || 'feel71@hanmail.net';

    setText('brandName', b.name || '문스엔터');
    setText('brandEn', b.nameEn || "MOON'S ENTER");
    setText('headerPhoneText', phone);
    setText('mobileNavPhoneText', phone);
    setText('mobileCallText', (s.mobileBar && s.mobileBar.call) || '전화하기');
    setText('mobileQuoteText', (s.mobileBar && s.mobileBar.quote) || '무료 견적');

    ['headerPhone', 'mobileNavPhone', 'mobileCall', 'newsCtaPhone', 'nmPhone'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) { el.href = telHref(phone); if (id === 'newsCtaPhone') el.textContent = phone; }
    });
    var nmPhone = document.getElementById('nmPhone');
    if (nmPhone) { nmPhone.href = telHref(phone); nmPhone.textContent = phone; }
    var nmMail = document.getElementById('nmMail');
    if (nmMail) { nmMail.href = 'mailto:' + email; nmMail.textContent = email; }

    setText('footerName', b.name || '문스엔터');
    setText('footerNameEn', b.nameEn || "MOON'S ENTER");
    setText('footerTagline', b.tagline || 'EVENT · RENTAL · CASTING');
    setText('footerCertText', c.certLine || '여성기업 확인 · 경기지방중소벤처기업청');
    setText('footerCeo', c.ceo || '문수랑');
    setText('footerBizNo', c.bizNo || '486-70-00662');
    setText('footerAddress', c.address || '경기도 수원시 권선구 권중로 31, 307동 106호');
    setText('footerCopyright', f.copyright || '© 2026 문스엔터. All rights reserved.');
    setText('footerAdminLabel', f.adminLabel || '관리자 편집');
    var fp = document.getElementById('footerPhone');
    if (fp) { fp.href = telHref(phone); fp.textContent = phone; }
    var fe = document.getElementById('footerEmail');
    if (fe) { fe.href = 'mailto:' + email; fe.textContent = email; }
  }

  /* ---------------------------------------------------------------------
     목록 렌더링
     --------------------------------------------------------------------- */
  function cardHtml(item, i) {
    var cover = item.images.length ? item.images[0].src : '';
    var media = cover
      ? '<img src="' + escAttr(cover) + '" alt="' + escAttr(item.title) + '" loading="lazy" width="1200" height="675">'
      : '<span class="news-card-noimg"><img src="assets/logo-mark.webp" alt="" width="46" height="46"><span>' +
          (item.category === '공지' ? 'NOTICE' : "MOON'S ENTER") + '</span></span>';
    var countBadge = item.images.length > 1
      ? '<span class="news-badge-count">' + ICON.image + ' 사진 ' + item.images.length + '장</span>'
      : '';
    var loc = item.location
      ? '<span class="news-card-loc">' + ICON.pin + '<span>' + esc(item.location) + '</span></span>'
      : '<span class="news-card-loc"></span>';

    return '<article class="news-card">' +
      '<a class="news-card-link" href="#' + escAttr(item.id) + '" data-news-open="' + escAttr(item.id) + '" aria-label="' + escAttr(item.title) + ' 자세히 보기">' +
        '<div class="news-card-media">' + media + countBadge + '</div>' +
        '<div class="news-card-body">' +
          '<div class="news-card-meta">' +
            '<span class="news-cat' + catClass(item.category) + '">' + esc(item.category) + '</span>' +
            (item.date ? '<span>' + esc(formatDate(item.date)) + '</span>' : '') +
          '</div>' +
          '<h2 class="news-card-title">' + esc(item.title) + '</h2>' +
          (item.summary ? '<p class="news-card-summary">' + esc(item.summary) + '</p>' : '') +
          '<div class="news-card-foot">' + loc +
            '<span class="news-card-more">자세히 보기 ' + ICON.arrow + '</span>' +
          '</div>' +
        '</div>' +
      '</a>' +
    '</article>';
  }

  function renderList() {
    var host = document.getElementById('newsList');
    if (!host) return;
    var filtered = currentFilter === '전체'
      ? news.slice()
      : news.filter(function (n) { return n.category === currentFilter; });

    var countEl = document.getElementById('newsCount');
    if (countEl) countEl.innerHTML = '총 <strong>' + filtered.length + '</strong>건';

    if (!filtered.length) {
      var msg = currentFilter === '전체'
        ? '아직 등록된 행사 소식이 없습니다. 곧 새로운 현장 소식을 전해 드릴게요.'
        : '‘' + esc(currentFilter) + '’ 분류의 소식은 아직 준비 중입니다. 다른 분류를 선택해 보세요.';
      host.innerHTML = '<div class="news-empty">' + msg + '</div>';
      return;
    }
    host.innerHTML = filtered.map(cardHtml).join('');
  }

  function renderFilters() {
    var btns = document.querySelectorAll('.news-filter');
    Array.prototype.forEach.call(btns, function (btn) {
      var on = btn.getAttribute('data-filter') === currentFilter;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  /* ---------------------------------------------------------------------
     상세 보기 모달
     --------------------------------------------------------------------- */
  function findNews(id) {
    for (var i = 0; i < news.length; i++) if (news[i].id === id) return news[i];
    return null;
  }

  function setGalleryIndex(idx) {
    if (!activeId) return;
    var post = findNews(activeId);
    if (!post || !post.images.length) return;
    var len = post.images.length;
    galleryIndex = ((idx % len) + len) % len;
    var im = post.images[galleryIndex];
    var imgEl = document.getElementById('nmImg');
    if (imgEl) { imgEl.src = im.src; imgEl.alt = im.caption || post.title; }
    var cap = document.getElementById('nmCaption');
    if (cap) { cap.textContent = im.caption || ''; cap.hidden = !im.caption; }
    var counter = document.getElementById('nmCounter');
    if (counter) { counter.textContent = (galleryIndex + 1) + ' / ' + len; counter.hidden = len < 2; }
    var prev = document.getElementById('nmPrev');
    var next = document.getElementById('nmNext');
    if (prev) prev.hidden = len < 2;
    if (next) next.hidden = len < 2;
    var thumbs = document.getElementById('nmThumbs');
    if (thumbs) {
      thumbs.hidden = len < 2;
      var items = thumbs.querySelectorAll('.nm-thumb');
      Array.prototype.forEach.call(items, function (b, k) {
        b.classList.toggle('is-active', k === galleryIndex);
        b.setAttribute('aria-current', k === galleryIndex ? 'true' : 'false');
      });
    }
  }

  function renderGallery(post) {
    var box = document.getElementById('nmGallery');
    var thumbs = document.getElementById('nmThumbs');
    if (!box) return;
    if (!post.images.length) {
      box.hidden = true;
      if (thumbs) thumbs.innerHTML = '';
      return;
    }
    box.hidden = false;
    if (thumbs) {
      thumbs.innerHTML = post.images.map(function (im, k) {
        return '<button type="button" class="nm-thumb" data-gallery="' + k + '" aria-label="사진 ' + (k + 1) + ' 보기">' +
          '<img src="' + escAttr(im.src) + '" alt="" loading="lazy"></button>';
      }).join('');
    }
    setGalleryIndex(0);
  }

  function openPost(id, opts) {
    var post = findNews(id);
    if (!post) return;
    opts = opts || {};
    activeId = id;

    var cat = document.getElementById('nmCat');
    if (cat) { cat.textContent = post.category; cat.className = 'news-cat' + catClass(post.category); }
    setText('nmDate', formatDate(post.date));
    setText('nmTitle', post.title);

    var loc = document.getElementById('nmLoc');
    if (loc) {
      if (post.location) { loc.hidden = false; setText('nmLocText', post.location); }
      else loc.hidden = true;
    }

    renderGallery(post);

    var body = document.getElementById('nmBody');
    if (body) {
      var paras = post.body.length ? post.body : (post.summary ? [post.summary] : []);
      body.innerHTML = paras.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
    }

    var tags = document.getElementById('nmTags');
    if (tags) {
      if (post.services.length) {
        tags.hidden = false;
        tags.innerHTML = post.services.map(function (t) { return '<span class="nm-tag">' + esc(t) + '</span>'; }).join('');
      } else {
        tags.hidden = true;
        tags.innerHTML = '';
      }
    }

    var modal = document.getElementById('newsModal');
    if (!modal) return;
    if (!opts.silent) lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add('no-scroll');
    modal.scrollTop = 0;

    if (!opts.skipHash) {
      try { history.replaceState(null, '', '#' + encodeURIComponent(id)); } catch (e) { /* 무시 */ }
    }
    if (!opts.silent) {
      var closeBtn = document.getElementById('newsModalClose');
      if (closeBtn) closeBtn.focus();
    }
  }

  function closePost(opts) {
    var modal = document.getElementById('newsModal');
    if (!modal || modal.hidden) return;
    opts = opts || {};
    modal.hidden = true;
    document.body.classList.remove('no-scroll');
    activeId = null;
    if (!opts.skipHash) {
      try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch (e) { /* 무시 */ }
    }
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) { /* 무시 */ } }
    lastFocus = null;
  }

  function hashId() {
    var h = '';
    try { h = decodeURIComponent(window.location.hash.replace(/^#/, '')); } catch (e) { h = window.location.hash.replace(/^#/, ''); }
    return h;
  }

  function openFromHash() {
    var id = hashId();
    if (id && findNews(id)) openPost(id, { skipHash: true, silent: true });
    else closePost({ skipHash: true });
  }

  /* ---------------------------------------------------------------------
     헤더 · 모바일 메뉴
     --------------------------------------------------------------------- */
  function setupHeader() {
    var header = document.getElementById('siteHeader');
    var toggle = document.getElementById('navToggle');
    var mobileNav = document.getElementById('mobileNav');
    if (!header || !toggle || !mobileNav) return;

    var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 24); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    function setMenu(open) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
      mobileNav.classList.toggle('open', open);
      mobileNav.setAttribute('aria-hidden', open ? 'false' : 'true');
      header.classList.toggle('menu-open', open);
    }

    toggle.addEventListener('click', function () { setMenu(!mobileNav.classList.contains('open')); });
    mobileNav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('click', function (e) {
      if (!mobileNav.classList.contains('open')) return;
      if (e.target.closest('#mobileNav') || e.target.closest('#navToggle')) return;
      setMenu(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1024 && mobileNav.classList.contains('open')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileNav.classList.contains('open')) setMenu(false);
    });
  }

  /* ---------------------------------------------------------------------
     미리보기 배너
     --------------------------------------------------------------------- */
  function updatePreviewBanner() {
    var banner = document.getElementById('previewBanner');
    if (!banner) return;
    var hasStored = !PREVIEW_OFF && !!readJson(STORAGE_KEYS.news);
    banner.hidden = !hasStored;
    document.body.classList.toggle('has-preview-banner', hasStored);
    var btn = document.getElementById('previewOffBtn');
    if (btn && !btn.dataset.bound) {
      btn.dataset.bound = '1';
      btn.addEventListener('click', function () {
        var url = new URL(window.location.href);
        url.searchParams.set('preview', 'off');
        window.location.href = url.toString();
      });
    }
  }

  /* ---------------------------------------------------------------------
     이벤트 연결
     --------------------------------------------------------------------- */
  function setupEvents() {
    var filters = document.querySelector('.news-filters');
    if (filters) {
      filters.addEventListener('click', function (e) {
        var btn = e.target.closest('.news-filter');
        if (!btn) return;
        var f = btn.getAttribute('data-filter');
        if (CATEGORIES.indexOf(f) < 0) return;
        currentFilter = f;
        renderFilters();
        renderList();
      });
    }

    var list = document.getElementById('newsList');
    if (list) {
      list.addEventListener('click', function (e) {
        var link = e.target.closest('[data-news-open]');
        if (!link) return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1) return;
        e.preventDefault();
        openPost(link.getAttribute('data-news-open'));
      });
    }

    var modal = document.getElementById('newsModal');
    if (modal) {
      modal.addEventListener('click', function (e) {
        if (e.target === modal) closePost();
        var gbtn = e.target.closest('[data-gallery]');
        if (gbtn) {
          setGalleryIndex(parseInt(gbtn.getAttribute('data-gallery'), 10) || 0);
        }
      });
    }

    var closeBtn = document.getElementById('newsModalClose');
    if (closeBtn) closeBtn.addEventListener('click', function () { closePost(); });

    var prev = document.getElementById('nmPrev');
    if (prev) prev.addEventListener('click', function () { setGalleryIndex(galleryIndex - 1); });
    var next = document.getElementById('nmNext');
    if (next) next.addEventListener('click', function () { setGalleryIndex(galleryIndex + 1); });

    document.addEventListener('keydown', function (e) {
      var modalEl = document.getElementById('newsModal');
      if (!modalEl || modalEl.hidden) return;
      if (e.key === 'Escape') { closePost(); return; }
      if (e.key === 'ArrowLeft') { setGalleryIndex(galleryIndex - 1); return; }
      if (e.key === 'ArrowRight') { setGalleryIndex(galleryIndex + 1); return; }
      if (e.key === 'Tab') {
        var all = modalEl.querySelectorAll('button:not([hidden]), a[href]');
        var focusable = Array.prototype.filter.call(all, function (el) { return el.offsetParent !== null; });
        if (!focusable.length) return;
        var first = focusable[0];
        var last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    window.addEventListener('hashchange', openFromHash);

    window.addEventListener('storage', function (e) {
      if (e.key === STORAGE_KEYS.news || e.key === STORAGE_KEYS.site || e.key === null) {
        loadData();
        applySiteInfo();
        updatePreviewBanner();
        renderFilters();
        renderList();
        var openId = activeId;
        if (openId) {
          if (findNews(openId)) openPost(openId, { silent: true, skipHash: true });
          else closePost({ skipHash: true });
        }
      }
    });
  }

  /* ---------------------------------------------------------------------
     시작
     --------------------------------------------------------------------- */
  function init() {
    loadData();
    applySiteInfo();
    updatePreviewBanner();
    renderFilters();
    renderList();
    setupHeader();
    setupEvents();
    openFromHash();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
