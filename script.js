/* =========================================================================
   문스엔터 홈페이지 스크립트 (script.js)
   -------------------------------------------------------------------------
   [설정]
   · QUOTE_EMAIL   : 견적 문의를 받을 이메일 (site-data.js의 quoteEmail 값이 있으면 그 값을 사용)
   · FORMSPREE_URL : 비워두면 '메일 앱 열기 + 내용 자동 복사' 방식으로 동작합니다.
                     Formspree 같은 폼 전송 서비스를 쓸 때만 주소를 넣으세요.
                     예) 'https://formspree.io/f/xxxxxxxx'
   · 화면의 모든 문구는 site-data.js / portfolio-data.js 에서 불러와 그립니다.
     admin.html(간편 편집기)에서 [변경사항 저장]을 누르면 이 브라우저(localStorage)의
     편집본을 먼저 불러와 보여줍니다.
   ========================================================================= */
(function () {
  'use strict';

  var QUOTE_EMAIL = 'feel71@hanmail.net';
  var FORMSPREE_URL = '';

  var STORAGE_KEYS = {
    site: 'moonsenter.siteData.v1',
    portfolio: 'moonsenter.portfolioData.v1',
    updatedAt: 'moonsenter.updatedAt.v1'
  };

  /* ---------------------------------------------------------------------
     작은 도구들
     --------------------------------------------------------------------- */
  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  var escAttr = esc;

  function isPlainObject(v) {
    return v && typeof v === 'object' && !Array.isArray(v);
  }

  function deepMerge(base, over) {
    if (Array.isArray(base)) {
      return Array.isArray(over) ? over.slice() : base.slice();
    }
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

  function clone(v) {
    return JSON.parse(JSON.stringify(v));
  }

  function readJson(key) {
    try {
      var raw = window.localStorage.getItem(key);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (err) {
      return null;
    }
  }

  function setText(id, value) {
    var el = document.getElementById(id);
    if (el) el.textContent = value == null ? '' : String(value);
  }

  function setHTML(id, html) {
    var el = document.getElementById(id);
    if (el) el.innerHTML = html;
  }

  function telHref(phone) {
    return 'tel:' + String(phone || '').replace(/[^0-9+]/g, '');
  }

  var ICON_PATHS = {
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    screen: '<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>',
    light: '<path d="M7 3h10l2 6H5l2-6z"/><line x1="12" y1="3" x2="12" y2="9"/><path d="M5 9l-2 10"/><path d="M19 9l2 10"/><line x1="8" y1="19" x2="16" y2="19"/>',
    sound: '<rect x="6" y="2" width="12" height="20" rx="2"/><circle cx="12" cy="14" r="3.2"/><circle cx="12" cy="7" r="1.2"/>',
    tent: '<path d="M12 3L2 20h20L12 3z"/><line x1="12" y1="3" x2="12" y2="20"/><path d="M7.5 20l4.5-6 4.5 6"/>',
    mic: '<rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><line x1="12" y1="17" x2="12" y2="21"/><line x1="8" y1="21" x2="16" y2="21"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 6l-10 7L2 6"/>',
    pin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="M15.5 13l1.5 8-5-3-5 3 1.5-8"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    arrow: '<line x1="4" y1="12" x2="20" y2="12"/><polyline points="14 6 20 12 14 18"/>',
    zoom: '<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>'
  };

  function icon(name) {
    var path = ICON_PATHS[name] || ICON_PATHS.calendar;
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
  }

  /* ---------------------------------------------------------------------
     데이터 불러오기
     --------------------------------------------------------------------- */
  var PREVIEW_OFF = false;
  try {
    PREVIEW_OFF = new URLSearchParams(window.location.search).get('preview') === 'off';
  } catch (err) { PREVIEW_OFF = false; }

  var site = null;
  var currentPortfolio = [];
  var openFaq = 0;

  function loadData() {
    var defaultsSite = window.SITE_DATA || {};
    var defaultsPortfolio = window.PORTFOLIO_DATA || [];
    var storedSite = PREVIEW_OFF ? null : readJson(STORAGE_KEYS.site);
    var storedPortfolio = PREVIEW_OFF ? null : readJson(STORAGE_KEYS.portfolio);

    site = storedSite && isPlainObject(storedSite) ? deepMerge(clone(defaultsSite), storedSite) : clone(defaultsSite);
    currentPortfolio = normalizePortfolio(
      Array.isArray(storedPortfolio) ? storedPortfolio : clone(Array.isArray(defaultsPortfolio) ? defaultsPortfolio : [])
    );
  }

  function normalizePortfolio(arr) {
    if (!Array.isArray(arr)) return [];
    return arr.map(function (p, i) {
      var o = Object.assign({}, p);
      o.id = o.id || 'item-' + (i + 1);
      o.title = o.title || '수행실적';
      o.category = o.category || '';
      o.date = o.date || '';
      o.location = o.location || '';
      o.host = o.host || '';
      o.summary = o.summary || '';
      o.cover = o.cover || '';
      o.gallery = Array.isArray(o.gallery) ? o.gallery.filter(Boolean) : [];
      if (Array.isArray(o.points)) {
        o.points = o.points.filter(function (x) { return String(x).trim() !== ''; });
      } else if (typeof o.points === 'string') {
        o.points = o.points.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
      } else {
        o.points = [];
      }
      if (!o.cover && o.gallery.length) o.cover = o.gallery[0];
      return o;
    });
  }

  /* ---------------------------------------------------------------------
     렌더링
     --------------------------------------------------------------------- */
  function highlightHtml(text, hl) {
    var t = String(text == null ? '' : text);
    var key = String(hl == null ? '' : hl);
    if (!key) return esc(t);
    var idx = t.indexOf(key);
    if (idx < 0) return esc(t);
    return esc(t.slice(0, idx)) + '<span class="gold-text">' + esc(key) + '</span>' + esc(t.slice(idx + key.length));
  }

  function headHtml(obj) {
    obj = obj || {};
    return '<p class="eyebrow">' + esc(obj.eyebrow) + '</p>' +
      '<h2>' + esc(obj.title) + '</h2>' +
      (obj.lead ? '<p class="lead">' + esc(obj.lead) + '</p>' : '');
  }

  function applyBranding() {
    var b = site.brand || {};
    var c = site.company || {};
    var f = site.footer || {};
    var m = site.mobileBar || {};
    var email = site.quoteEmail || c.email || QUOTE_EMAIL;
    var tel = telHref(c.phone);

    setText('brandName', b.name);
    setText('brandEn', b.nameEn);
    var mark = document.getElementById('brandMark');
    if (mark && b.mark) mark.src = b.mark;

    var headerPhone = document.getElementById('headerPhone');
    if (headerPhone) headerPhone.href = tel;
    setText('headerPhoneText', c.phone);

    var mp = document.getElementById('mobileNavPhone');
    if (mp) mp.href = tel;
    setText('mobileNavPhoneText', c.phone);

    var logo = document.getElementById('footerLogo');
    if (logo && b.logo) logo.src = b.logo;
    setText('footerName', b.name);
    setText('footerNameEn', b.nameEn);
    setText('footerTagline', b.tagline);
    setText('footerCeo', c.ceo);
    setText('footerBizNo', c.bizNo);
    setText('footerAddress', c.address);
    setText('footerPhone', c.phone);
    var fp = document.getElementById('footerPhone');
    if (fp) fp.href = tel;
    setText('footerEmail', email);
    var fe = document.getElementById('footerEmail');
    if (fe) fe.href = 'mailto:' + email;
    setText('footerCertText', c.certLine);
    setText('footerCopyright', f.copyright);
    setText('footerAdminLabel', f.adminLabel || '관리자 편집');

    setText('mobileCallText', m.call);
    setText('mobileQuoteText', m.quote);
    var mc = document.getElementById('mobileCall');
    if (mc) mc.href = tel;
  }

  function renderHero() {
    var h = site.hero || {};
    var bg = document.getElementById('heroBg');
    if (bg && h.background) bg.style.backgroundImage = 'url("' + String(h.background).replace(/"/g, '%22') + '")';
    setText('heroEyebrow', h.eyebrow);
    setHTML('heroTitle', esc(h.titleLine1) + '<br>' + highlightHtml(h.titleLine2, h.titleHighlight));
    setText('heroSub', h.subtitle);
    setText('heroBtnSecondaryText', h.btnSecondary);
    setText('heroBtnPrimaryText', h.btnPrimary);
  }

  function renderStats() {
    var items = Array.isArray(site.metrics) ? site.metrics : [];
    setHTML('statsGrid', items.map(function (m, i) {
      return '<div class="stat" data-reveal style="--d:' + (i * 90) + 'ms">' +
        '<div class="stat-value">' + esc(m.value) + '</div>' +
        '<div class="stat-label">' + esc(m.label) + '</div></div>';
    }).join(''));
  }

  function renderServices() {
    var s = site.services || {};
    setHTML('servicesHead', headHtml(s));
    var items = Array.isArray(s.items) ? s.items : [];
    setHTML('servicesGrid', items.map(function (it, i) {
      return '<a class="service-card" data-reveal href="#contact" style="--d:' + ((i % 3) * 90) + 'ms" aria-label="' + escAttr(it.title) + ' 상담하기">' +
        '<div class="service-media">' +
          '<img src="' + escAttr(it.image) + '" alt="' + escAttr(it.title) + '" loading="lazy" width="800" height="600">' +
          '<span class="service-icon">' + icon(it.icon || 'calendar') + '</span>' +
        '</div>' +
        '<div class="service-body">' +
          '<span class="service-num">' + String(i + 1).padStart(2, '0') + '</span>' +
          '<h3>' + esc(it.title) + '</h3>' +
          '<p>' + esc(it.desc) + '</p>' +
          '<span class="service-link">상담하기 ' + icon('arrow') + '</span>' +
        '</div>' +
      '</a>';
    }).join(''));
  }

  function renderWhy() {
    var w = site.why || {};
    setHTML('whyHead', headHtml(w));
    var items = Array.isArray(w.items) ? w.items : [];
    setHTML('strengthList', items.map(function (it, i) {
      return '<article class="strength" data-reveal style="--d:' + (i * 80) + 'ms">' +
        '<div class="strength-icon">' + icon('check') + '</div>' +
        '<div><h3>' + esc(it.title) + '</h3><p>' + esc(it.desc) + '</p></div>' +
      '</article>';
    }).join(''));

    var cert = w.cert || {};
    var label = cert.button || '여성기업 확인서 크게 보기';
    setHTML('certCard',
      '<aside class="cert-card" data-reveal>' +
        '<button type="button" class="cert-thumb" data-cert-open aria-label="' + escAttr(label) + '">' +
          '<img src="' + escAttr(cert.image) + '" alt="' + escAttr(cert.title || '여성기업 확인서') + '" loading="lazy">' +
          '<span class="cert-zoom">' + icon('zoom') + ' 크게 보기</span>' +
        '</button>' +
        '<div class="cert-meta">' +
          '<strong>' + icon('check') + ' ' + esc(cert.title) + '</strong>' +
          '<span>' + esc(cert.issuer) + '</span>' +
        '</div>' +
        '<button type="button" class="btn btn-outline-plum cert-btn" data-cert-open>' + icon('zoom') + ' <span>' + esc(label) + '</span></button>' +
      '</aside>');
  }

  function portfolioPhotos(p) {
    var g = (p.gallery || []).filter(Boolean);
    if (g.length) return g;
    return p.cover ? [p.cover] : [];
  }

  function renderPortfolio() {
    var p = site.portfolio || {};
    setHTML('portfolioHead', headHtml(p));

    var items = currentPortfolio;
    setHTML('portfolioCount', '<span>총 <strong>' + items.length + '</strong>건</span>');

    var list = document.getElementById('portfolioList');
    if (!list) return;

    if (!items.length) {
      list.innerHTML = '<div class="pf-empty">등록된 수행실적이 아직 없습니다.<br>관리자 편집기에서 실적을 추가해 보세요.</div>';
      return;
    }

    list.innerHTML = items.map(function (item, i) {
      var photos = portfolioPhotos(item);
      var hasGallery = item.gallery.length > 1;
      var num = String(i + 1).padStart(2, '0');
      return '<article class="pf-card" data-reveal style="--d:' + ((i % 2) * 80) + 'ms">' +
        '<div class="pf-media">' +
          '<button type="button" class="pf-cover-btn" data-pf="' + i + '" data-photo="0" aria-label="' + escAttr(item.title) + ' 사진 크게 보기">' +
            '<img class="pf-cover" src="' + escAttr(item.cover) + '" alt="' + escAttr(item.title) + '" loading="lazy" width="1200" height="800">' +
            '<span class="pf-zoom">' + icon('zoom') + '</span>' +
          '</button>' +
          (item.category ? '<span class="pf-badge-cat">' + esc(item.category) + '</span>' : '') +
          (hasGallery ? '<span class="pf-badge-count">' + icon('image') + ' 사진 ' + item.gallery.length + '장</span>' : '') +
          (hasGallery ? '<div class="pf-thumbs">' + item.gallery.map(function (src, k) {
            return '<button type="button" class="pf-thumb' + (k === 0 ? ' is-active' : '') + '" data-pf="' + i + '" data-photo="' + k + '" aria-label="사진 ' + (k + 1) + ' 크게 보기">' +
              '<img src="' + escAttr(src) + '" alt="" loading="lazy"></button>';
          }).join('') + '</div>' : '') +
        '</div>' +
        '<div class="pf-body">' +
          '<div class="pf-meta">' +
            (item.category ? '<span class="pf-cat">' + esc(item.category) + '</span>' : '') +
            (item.date ? '<span>' + esc(item.date) + '</span>' : '') +
            '<span class="pf-num">' + num + '</span>' +
          '</div>' +
          '<h3 class="pf-title">' + esc(item.title) + '</h3>' +
          ((item.location || item.host) ?
            '<div class="pf-info">' +
              (item.location ? '<div class="pf-info-row">' + icon('pin') + '<span>' + esc(item.location) + '</span></div>' : '') +
              (item.host ? '<div class="pf-info-row">' + icon('award') + '<span>주최 · ' + esc(item.host) + '</span></div>' : '') +
            '</div>' : '') +
          (item.summary ? '<p class="pf-summary">' + esc(item.summary) + '</p>' : '') +
          (item.points.length ? '<ul class="pf-points">' + item.points.map(function (pt) {
            return '<li>' + esc(pt) + '</li>';
          }).join('') + '</ul>' : '') +
        '</div>' +
      '</article>';
    }).join('');
  }

  function renderProcess() {
    var pr = site.process || {};
    setHTML('processHead', headHtml(pr));
    var items = Array.isArray(pr.items) ? pr.items : [];
    setHTML('processList', items.map(function (it, i) {
      return '<li class="process-step" data-reveal style="--d:' + (i * 90) + 'ms">' +
        '<span class="step-num">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<div class="step-body">' +
          '<h3>' + esc(it.title) + '</h3>' +
          '<p>' + esc(it.desc) + '</p>' +
        '</div>' +
      '</li>';
    }).join(''));
  }

  function renderFaq() {
    var f = site.faq || {};
    var c = site.company || {};
    setHTML('faqSide', '<div class="section-head left">' + headHtml(f) + '</div>' +
      '<p class="faq-side-cta">전화가 더 빠르면 <a href="' + escAttr(telHref(c.phone)) + '">' + esc(c.phone) + '</a></p>');

    var items = Array.isArray(f.items) ? f.items : [];
    if (openFaq >= items.length) openFaq = items.length ? 0 : -1;

    setHTML('faqList', items.map(function (it, i) {
      var open = i === openFaq;
      return '<div class="faq-item' + (open ? ' open' : '') + '" data-reveal style="--d:' + (i * 60) + 'ms">' +
        '<h3 style="margin:0">' +
          '<button type="button" class="faq-q" data-faq="' + i + '" aria-expanded="' + open + '" aria-controls="faqPanel' + i + '">' +
            '<span class="q-mark">Q.</span>' +
            '<span class="q-text">' + esc(it.q) + '</span>' +
            '<span class="faq-icon">' + icon('plus') + '</span>' +
          '</button>' +
        '</h3>' +
        '<div class="faq-a" id="faqPanel' + i + '"><div class="faq-a-inner"><p>' + esc(it.a) + '</p></div></div>' +
      '</div>';
    }).join(''));
  }

  function renderContact() {
    var c = site.contact || {};
    var co = site.company || {};
    var email = site.quoteEmail || co.email || QUOTE_EMAIL;

    setHTML('contactInfo', '<div class="section-head left">' + headHtml(c) + '</div>' +
      '<a class="contact-phone" href="' + escAttr(telHref(co.phone)) + '">' +
        '<span class="cp-icon">' + icon('phone') + '</span><span>' + esc(co.phone) + '</span>' +
      '</a>' +
      '<div class="contact-rows">' +
        '<div class="contact-row">' + icon('mail') + '<div><span class="cr-label">이메일</span>' +
          '<a class="cr-value" href="mailto:' + escAttr(email) + '">' + esc(email) + '</a></div></div>' +
        '<div class="contact-row">' + icon('pin') + '<div><span class="cr-label">주소</span>' +
          '<p>' + esc(co.address) + '</p></div></div>' +
      '</div>');

    var sel = document.getElementById('qType');
    if (sel) {
      var cur = sel.value;
      var types = Array.isArray(c.eventTypes) ? c.eventTypes : [];
      sel.innerHTML = '<option value="">선택해 주세요</option>' +
        types.map(function (t) { return '<option value="' + escAttr(t) + '">' + esc(t) + '</option>'; }).join('');
      sel.value = cur;
    }
    setText('quoteSubmitLabel', c.submitLabel || '무료 견적 요청하기');
    setText('quoteNote', c.note || '');
  }

  function renderAll() {
    applyBranding();
    renderHero();
    renderStats();
    renderServices();
    renderWhy();
    renderPortfolio();
    renderProcess();
    renderFaq();
    renderContact();
    setupReveal();
  }

  /* ---------------------------------------------------------------------
     미리보기 배너 (localStorage에 편집본이 있을 때)
     --------------------------------------------------------------------- */
  function updatePreviewBanner() {
    var banner = document.getElementById('previewBanner');
    if (!banner) return;
    var hasStored = !PREVIEW_OFF && !!(readJson(STORAGE_KEYS.site) || readJson(STORAGE_KEYS.portfolio));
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
     헤더 · 모바일 메뉴 · 스크롤 스파이
     --------------------------------------------------------------------- */
  function setupHeader() {
    var header = document.getElementById('siteHeader');
    var toggle = document.getElementById('navToggle');
    var mobileNav = document.getElementById('mobileNav');
    if (!header || !toggle || !mobileNav) return;

    var onScroll = function () {
      header.classList.toggle('scrolled', window.scrollY > 24);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    function setMenu(open) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
      mobileNav.classList.toggle('open', open);
      mobileNav.setAttribute('aria-hidden', open ? 'false' : 'true');
      header.classList.toggle('menu-open', open);
    }

    toggle.addEventListener('click', function () {
      setMenu(!mobileNav.classList.contains('open'));
    });
    mobileNav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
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

    /* 스크롤 스파이: 현재 보고 있는 섹션 메뉴 강조 */
    var links = Array.prototype.slice.call(document.querySelectorAll('.main-nav a[href^="#"]'));
    if ('IntersectionObserver' in window && links.length) {
      var map = {};
      links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          links.forEach(function (a) { a.classList.remove('is-active'); });
          var active = map[en.target.id];
          if (active) active.classList.add('is-active');
        });
      }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
      Object.keys(map).forEach(function (id) {
        var sec = document.getElementById(id);
        if (sec) spy.observe(sec);
      });
    }
  }

  /* ---------------------------------------------------------------------
     스크롤 등장 애니메이션
     --------------------------------------------------------------------- */
  var revealObserver = null;
  function setupReveal() {
    var els = document.querySelectorAll('[data-reveal]');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(els, function (el) { el.classList.add('reveal', 'in'); });
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add('in');
            revealObserver.unobserve(en.target);
          }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    }
    Array.prototype.forEach.call(els, function (el) {
      if (el.classList.contains('in')) return;
      el.classList.add('reveal');
      revealObserver.observe(el);
    });
  }

  /* ---------------------------------------------------------------------
     라이트박스 (수행실적 사진 · 여성기업 확인서)
     --------------------------------------------------------------------- */
  var lb = {
    el: null, stage: null, img: null, title: null, sub: null, counter: null,
    prev: null, next: null, closeBtn: null,
    photos: [], index: 0, lastFocus: null, touchX: null
  };

  function openLightbox(photos, index, opts) {
    if (!lb.el || !photos || !photos.length) return;
    opts = opts || {};
    lb.photos = photos.map(function (p) { return typeof p === 'string' ? { src: p } : p; });
    lb.index = Math.min(Math.max(index || 0, 0), lb.photos.length - 1);
    lb.el.classList.toggle('is-cert', !!opts.cert);
    lb.title.textContent = opts.title || '';
    lb.sub.textContent = opts.sub || '';
    lb.lastFocus = document.activeElement;
    lb.el.hidden = false;
    lb.el.classList.add('open');
    document.body.classList.add('no-scroll');
    updateLightbox();
    if (lb.closeBtn) lb.closeBtn.focus();
  }

  function closeLightbox() {
    if (!lb.el || !lb.el.classList.contains('open')) return;
    lb.el.classList.remove('open');
    lb.el.hidden = true;
    document.body.classList.remove('no-scroll');
    lb.img.removeAttribute('src');
    if (lb.lastFocus && typeof lb.lastFocus.focus === 'function') lb.lastFocus.focus();
  }

  function updateLightbox() {
    var p = lb.photos[lb.index] || {};
    lb.img.src = p.src || '';
    lb.img.alt = p.alt || lb.title.textContent || '사진';
    var multi = lb.photos.length > 1;
    lb.counter.hidden = !multi;
    if (multi) lb.counter.textContent = (lb.index + 1) + ' / ' + lb.photos.length;
    lb.prev.hidden = !multi;
    lb.next.hidden = !multi;
    if (multi) {
      [lb.index + 1, lb.index - 1].forEach(function (k) {
        var q = lb.photos[(k + lb.photos.length) % lb.photos.length];
        if (q && q.src) { var im = new Image(); im.src = q.src; }
      });
    }
  }

  function stepLightbox(dir) {
    if (lb.photos.length < 2) return;
    lb.index = (lb.index + dir + lb.photos.length) % lb.photos.length;
    updateLightbox();
  }

  function setupLightbox() {
    lb.el = document.getElementById('lightbox');
    if (!lb.el) return;
    lb.stage = lb.el.querySelector('.lb-stage');
    lb.img = document.getElementById('lbImg');
    lb.title = document.getElementById('lbTitle');
    lb.sub = document.getElementById('lbSub');
    lb.counter = document.getElementById('lbCounter');
    lb.prev = document.getElementById('lbPrev');
    lb.next = document.getElementById('lbNext');
    lb.closeBtn = document.getElementById('lbClose');

    lb.closeBtn.addEventListener('click', closeLightbox);
    lb.prev.addEventListener('click', function () { stepLightbox(-1); });
    lb.next.addEventListener('click', function () { stepLightbox(1); });
    lb.el.addEventListener('click', function (e) {
      if (e.target === lb.el || e.target === lb.stage) closeLightbox();
    });
    document.addEventListener('keydown', function (e) {
      if (!lb.el.classList.contains('open')) return;
      if (e.key === 'Escape') { e.preventDefault(); closeLightbox(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); stepLightbox(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); stepLightbox(1); }
    });
    /* 모바일 손가락 스와이프 */
    lb.stage.addEventListener('touchstart', function (e) {
      if (e.touches.length === 1) lb.touchX = e.touches[0].clientX;
    }, { passive: true });
    lb.stage.addEventListener('touchend', function (e) {
      if (lb.touchX == null) return;
      var x = e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientX : lb.touchX;
      var dx = x - lb.touchX;
      lb.touchX = null;
      if (Math.abs(dx) > 44) stepLightbox(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  function openPortfolioItem(i, photoIndex) {
    var item = currentPortfolio[i];
    if (!item) return;
    var photos = portfolioPhotos(item);
    if (!photos.length) return;
    openLightbox(photos.map(function (src) { return { src: src }; }), photoIndex || 0, {
      title: item.title,
      sub: [item.category, item.date, item.location].filter(Boolean).join(' · ')
    });
  }

  function openCert() {
    var cert = (site.why && site.why.cert) || {};
    if (!cert.image) return;
    openLightbox([{ src: cert.image, alt: cert.title || '여성기업 확인서' }], 0, {
      title: cert.title || '여성기업 확인서',
      sub: cert.issuer || '',
      cert: true
    });
  }

  /* ---------------------------------------------------------------------
     FAQ 아코디언 · 수행실적/확인서 클릭 (컨테이너에 한 번만 위임)
     --------------------------------------------------------------------- */
  function setupDelegation() {
    var faqList = document.getElementById('faqList');
    if (faqList) {
      faqList.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-faq]');
        if (!btn) return;
        var idx = parseInt(btn.getAttribute('data-faq'), 10);
        var items = faqList.querySelectorAll('.faq-item');
        if (!items[idx]) return;
        var willOpen = !items[idx].classList.contains('open');
        Array.prototype.forEach.call(items, function (el, i) {
          var o = i === idx && willOpen;
          el.classList.toggle('open', o);
          var b = el.querySelector('.faq-q');
          if (b) b.setAttribute('aria-expanded', o ? 'true' : 'false');
        });
        openFaq = willOpen ? idx : -1;
      });
    }

    var pfList = document.getElementById('portfolioList');
    if (pfList) {
      pfList.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-pf]');
        if (!btn) return;
        openPortfolioItem(parseInt(btn.getAttribute('data-pf'), 10), parseInt(btn.getAttribute('data-photo'), 10) || 0);
      });
    }

    var certCard = document.getElementById('certCard');
    if (certCard) {
      certCard.addEventListener('click', function (e) {
        if (e.target.closest('[data-cert-open]')) openCert();
      });
    }
  }

  /* ---------------------------------------------------------------------
     히어로 파티클 네트워크 (마우스 반응 · 골드)
     --------------------------------------------------------------------- */
  function setupHeroCanvas() {
    var hero = document.getElementById('top');
    var canvas = document.getElementById('heroCanvas');
    if (!hero || !canvas) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var W = 0, H = 0, dpr = 1;
    var particles = [];
    var rafId = null;
    var inView = true;
    var LINK = 128;
    var MOUSE_R = 185;
    var mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999, active: false };

    function initParticles() {
      var count = Math.max(20, Math.min(84, Math.round((W * H) / 19500)));
      particles = [];
      for (var i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.26,
          vy: (Math.random() - 0.5) * 0.26 - 0.03,
          r: Math.random() * 1.5 + 0.9,
          tw: Math.random() * Math.PI * 2,
          sp: Math.random() * 0.02 + 0.008,
          depth: Math.random() * 0.65 + 0.35
        });
      }
    }

    function resize() {
      var rect = hero.getBoundingClientRect();
      W = Math.max(1, rect.width);
      H = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = W + 'px';
      canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initParticles();
      if (reduceMotion) draw();
    }

    function step() {
      if (mouse.active) {
        mouse.x += (mouse.tx - mouse.x) * 0.12;
        mouse.y += (mouse.ty - mouse.y) * 0.12;
      }
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        if (mouse.active) {
          var mdx = p.x - mouse.x;
          var mdy = p.y - mouse.y;
          var md = Math.sqrt(mdx * mdx + mdy * mdy) || 0.01;
          if (md < MOUSE_R) {
            var f = 1 - md / MOUSE_R;
            p.vx += (mdx / md) * f * 0.05 - (mdy / md) * f * 0.022;
            p.vy += (mdy / md) * f * 0.05 + (mdx / md) * f * 0.022;
          }
        }
        p.vx *= 0.984;
        p.vy *= 0.984;
        p.vx += (Math.random() - 0.5) * 0.012;
        p.vy += (Math.random() - 0.5) * 0.012 - 0.003;
        var sp = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        if (sp > 0.95) { p.vx = (p.vx / sp) * 0.95; p.vy = (p.vy / sp) * 0.95; }
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -24) p.x = W + 24; else if (p.x > W + 24) p.x = -24;
        if (p.y < -24) p.y = H + 24; else if (p.y > H + 24) p.y = -24;
        p.tw += p.sp;
      }
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);

      /* 입자 사이 연결선 */
      for (var i = 0; i < particles.length; i++) {
        var a = particles[i];
        for (var j = i + 1; j < particles.length; j++) {
          var b = particles[j];
          var dx = a.x - b.x;
          var dy = a.y - b.y;
          var d2 = dx * dx + dy * dy;
          if (d2 < LINK * LINK) {
            var d = Math.sqrt(d2);
            var alpha = (1 - d / LINK) * 0.22 * (0.6 + 0.4 * Math.min(a.depth, b.depth));
            ctx.strokeStyle = 'rgba(216, 178, 90, ' + alpha.toFixed(3) + ')';
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      /* 마우스와 가까운 입자 연결 + 골드 글로우 */
      if (mouse.active) {
        var g = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 120);
        g.addColorStop(0, 'rgba(226, 191, 108, 0.22)');
        g.addColorStop(0.45, 'rgba(201, 160, 66, 0.08)');
        g.addColorStop(1, 'rgba(201, 160, 66, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 120, 0, Math.PI * 2);
        ctx.fill();

        for (var k = 0; k < particles.length; k++) {
          var p2 = particles[k];
          var mx = p2.x - mouse.x;
          var my = p2.y - mouse.y;
          var mdist = Math.sqrt(mx * mx + my * my);
          if (mdist < MOUSE_R) {
            var ma = (1 - mdist / MOUSE_R) * 0.62;
            ctx.strokeStyle = 'rgba(236, 205, 140, ' + ma.toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p2.x, p2.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = 'rgba(244, 227, 181, 0.95)';
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }

      /* 입자 본체 */
      for (var n = 0; n < particles.length; n++) {
        var pt = particles[n];
        var twinkle = 0.5 + 0.5 * Math.sin(pt.tw);
        var pa = (0.32 + 0.5 * twinkle) * pt.depth + 0.12;
        var pr = pt.r * (0.8 + pt.depth * 0.55);

        ctx.fillStyle = 'rgba(216, 178, 90, ' + (pa * 0.22).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pr * 3.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(240, 216, 152, ' + Math.min(1, pa + 0.15).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pr, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function loop() {
      rafId = null;
      if (!inView || document.hidden) return;
      step();
      draw();
      rafId = window.requestAnimationFrame(loop);
    }

    function start() {
      if (reduceMotion || rafId != null) return;
      rafId = window.requestAnimationFrame(loop);
    }

    function stop() {
      if (rafId != null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    hero.addEventListener('pointermove', function (e) {
      var rect = hero.getBoundingClientRect();
      mouse.tx = e.clientX - rect.left;
      mouse.ty = e.clientY - rect.top;
      if (!mouse.active) {
        mouse.x = mouse.tx;
        mouse.y = mouse.ty;
      }
      mouse.active = true;
    });
    hero.addEventListener('pointerdown', function (e) {
      var rect = hero.getBoundingClientRect();
      mouse.tx = e.clientX - rect.left;
      mouse.ty = e.clientY - rect.top;
      mouse.x = mouse.tx;
      mouse.y = mouse.ty;
      mouse.active = true;
    });
    hero.addEventListener('pointerleave', function () { mouse.active = false; });
    hero.addEventListener('pointercancel', function () { mouse.active = false; });

    var resizeTimer = null;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        resize();
        if (reduceMotion) return;
      }, 150);
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop(); else start();
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          inView = en.isIntersecting;
          if (inView) start(); else stop();
        });
      }, { threshold: 0.02 }).observe(hero);
    }

    resize();
    if (!reduceMotion) start();
  }

  /* ---------------------------------------------------------------------
     견적 문의 폼
     --------------------------------------------------------------------- */
  var lastQuoteText = '';
  var toastTimer = null;

  function showToast(message, withIcon) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.innerHTML = (withIcon === false ? '' : icon('check')) + '<span>' + esc(message) + '</span>';
    el.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { el.classList.remove('show'); }, 3600);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () {
        return legacyCopy(text);
      });
    }
    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-2000px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return !!ok;
    } catch (err) {
      return false;
    }
  }

  function buildQuoteMessage(d) {
    var lines = [
      '담당자 성함: ' + d.name,
      '연락처: ' + d.phone,
      d.email ? '이메일: ' + d.email : null,
      d.date ? '행사 날짜: ' + d.date : null,
      '행사 종류: ' + d.eventType,
      '',
      '상세 내용:',
      d.detail ? d.detail : '(작성하지 않음)',
      '',
      '— 문스엔터 홈페이지 견적 문의 —'
    ];
    return lines.filter(function (l) { return l !== null; }).join('\n');
  }

  function showFormResult(r) {
    var box = document.getElementById('formResult');
    if (!box) return;
    var html;
    if (r.sent) {
      html = '<strong>' + icon('check') + ' 견적 문의가 접수되었습니다</strong>' +
        '<p>확인 후 영업일 기준 1~2일 내 <b>' + esc(r.email) + '</b> 또는 남겨주신 연락처로 안내드리겠습니다.</p>';
    } else {
      html = '<strong>' + icon('check') + ' 견적 요청 내용을 준비했습니다</strong>' +
        '<p>' + (r.failed ? '자동 전송에 실패해 대신 메일 앱을 열었습니다. ' : '') +
        (r.copied ? '요청 내용이 클립보드에 복사되었습니다. ' : '복사가 막혀 있다면 아래 [내용 복사] 버튼을 눌러 주세요. ') +
        '메일 앱이 열리면 그대로 전송해 주세요. 메일 앱이 열리지 않으면 <b>' + esc(r.email) + '</b> 으로 보내주시면 됩니다.</p>' +
        '<div class="fr-actions">' +
          '<a class="btn" href="' + escAttr(r.mailto) + '">메일 앱 다시 열기</a>' +
          '<button type="button" class="btn" data-copy-quote>내용 복사</button>' +
        '</div>';
    }
    box.innerHTML = html;
    box.hidden = false;
    if (typeof box.scrollIntoView === 'function') {
      box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function setupForm() {
    var form = document.getElementById('quoteForm');
    if (!form) return;

    var detail = document.getElementById('qDetail');
    var detailCount = document.getElementById('qDetailCount');
    if (detail && detailCount) {
      var updateCount = function () { detailCount.textContent = detail.value.length + '/500'; };
      detail.addEventListener('input', updateCount);
      updateCount();
    }

    /* 입력을 고치면 빨간 표시 해제 */
    form.addEventListener('input', function (e) {
      var field = e.target.closest('.field');
      if (field && field.classList.contains('invalid')) field.classList.remove('invalid');
    });
    form.addEventListener('change', function (e) {
      var field = e.target.closest('.field');
      if (field && field.classList.contains('invalid')) field.classList.remove('invalid');
    });

    /* 결과 박스의 [내용 복사] 버튼 */
    var resultBox = document.getElementById('formResult');
    if (resultBox) {
      resultBox.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-copy-quote]');
        if (!btn) return;
        copyText(lastQuoteText).then(function (ok) {
          showToast(ok ? '요청 내용을 클립보드에 복사했습니다.' : '복사가 되지 않았습니다. 내용을 길게 눌러 직접 복사해 주세요.');
        });
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var data = {
        name: (document.getElementById('qName').value || '').trim(),
        phone: (document.getElementById('qPhone').value || '').trim(),
        email: (document.getElementById('qEmail').value || '').trim(),
        date: (document.getElementById('qDate').value || '').trim(),
        eventType: (document.getElementById('qType').value || '').trim(),
        detail: (document.getElementById('qDetail').value || '').trim()
      };

      var firstInvalid = null;
      function mark(id, bad) {
        var input = document.getElementById(id);
        if (!input) return;
        var field = input.closest('.field');
        if (field) field.classList.toggle('invalid', !!bad);
        if (bad && !firstInvalid) firstInvalid = input;
      }
      mark('qName', !data.name);
      mark('qPhone', data.phone.replace(/[^0-9]/g, '').length < 8);
      mark('qEmail', !!data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email));
      mark('qType', !data.eventType);

      if (firstInvalid) {
        firstInvalid.focus();
        showToast('필수 항목을 확인해 주세요.', false);
        return;
      }

      var email = (site && site.quoteEmail) || QUOTE_EMAIL;
      var subject = '[문스엔터 무료 견적 요청] ' + data.eventType + ' · ' + data.name;
      var text = buildQuoteMessage(data);
      lastQuoteText = text;
      var mailto = 'mailto:' + email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text);

      var submitBtn = document.getElementById('quoteSubmit');
      var resetBtn = function () {
        if (!submitBtn) return;
        submitBtn.disabled = false;
        setText('quoteSubmitLabel', (site.contact && site.contact.submitLabel) || '무료 견적 요청하기');
      };

      if (FORMSPREE_URL) {
        if (submitBtn) {
          submitBtn.disabled = true;
          setText('quoteSubmitLabel', '전송 중…');
        }
        fetch(FORMSPREE_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            name: data.name,
            phone: data.phone,
            email: data.email,
            date: data.date,
            eventType: data.eventType,
            detail: data.detail,
            _subject: subject,
            message: text
          })
        }).then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          showFormResult({ sent: true, email: email });
          showToast('견적 문의가 접수되었습니다.');
          form.reset();
          if (detailCount) detailCount.textContent = '0/500';
          var s = document.getElementById('qType');
          if (s && site.contact && site.contact.eventTypes) {
            s.innerHTML = '<option value="">선택해 주세요</option>' + site.contact.eventTypes.map(function (t) {
              return '<option value="' + escAttr(t) + '">' + esc(t) + '</option>';
            }).join('');
          }
        }).catch(function () {
          return copyText(text).then(function (copied) {
            showFormResult({ sent: false, copied: copied, mailto: mailto, email: email, failed: true });
            showToast('전송에 실패해 메일 앱으로 연결합니다.', false);
            window.location.href = mailto;
          });
        }).then(resetBtn, resetBtn);
        return;
      }

      /* 기본 방식: 내용 복사 + 메일 앱(mailto) 열기 */
      copyText(text).then(function (copied) {
        showFormResult({ sent: false, copied: copied, mailto: mailto, email: email });
        showToast('견적 요청 내용을 준비했습니다. 메일 앱에서 전송해 주세요.');
        window.setTimeout(function () { window.location.href = mailto; }, 120);
      });
    });
  }

  /* ---------------------------------------------------------------------
     시작
     --------------------------------------------------------------------- */
  function init() {
    loadData();
    updatePreviewBanner();
    renderAll();
    setupHeader();
    setupLightbox();
    setupDelegation();
    setupHeroCanvas();
    setupForm();

    /* 편집기(admin.html)를 다른 탭에서 저장하면 이 화면도 자동으로 새로 고침 */
    window.addEventListener('storage', function (e) {
      if (e.key === STORAGE_KEYS.site || e.key === STORAGE_KEYS.portfolio || e.key === null) {
        loadData();
        updatePreviewBanner();
        renderAll();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
