/* =========================================================================
   문스엔터 간편 편집기 (admin.js)
   -------------------------------------------------------------------------
   · 왼쪽 탭에서 내용을 고치면 편집기 메모리에 바로 반영됩니다.
   · [변경사항 저장]을 누르면 이 브라우저의 localStorage에 저장되고,
     index.html을 열면 저장된 편집본이 먼저 보입니다(이 기기에서만).
   · 모든 방문자에게 공개하려면 [내려받기·백업] 탭에서
     portfolio-data.js / news-data.js / site-data.js 를 내려받아 배포할 파일에 덮어씁니다.
   ========================================================================= */
(function () {
  'use strict';

  var K_SITE = 'moonsenter.siteData.v1';
  var K_PORT = 'moonsenter.portfolioData.v1';
  var K_NEWS = 'moonsenter.newsData.v1';
  var K_TIME = 'moonsenter.updatedAt.v1';

  /* ------------------------------ 도구 ------------------------------ */
  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  var escAttr = esc;

  function clone(v) { return JSON.parse(JSON.stringify(v)); }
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

  function getPath(obj, path) {
    return path.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, obj);
  }
  function setPath(obj, path, value) {
    var keys = path.split('.');
    var cur = obj;
    for (var i = 0; i < keys.length - 1; i++) {
      var k = keys[i];
      if (cur[k] == null) cur[k] = /^\d+$/.test(keys[i + 1]) ? [] : {};
      cur = cur[k];
    }
    cur[keys[keys.length - 1]] = value;
  }

  function readJson(key) {
    try { var raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  }

  function normalizePortfolio(arr) {
    if (!Array.isArray(arr)) return [];
    return arr.map(function (p, i) {
      var o = Object.assign({}, p);
      o.id = o.id || ('pf-' + Date.now() + '-' + i);
      o.title = o.title || '';
      o.category = o.category || '';
      o.date = o.date || '';
      o.location = o.location || '';
      o.host = o.host || '';
      o.summary = o.summary || '';
      o.cover = o.cover || '';
      o.gallery = Array.isArray(o.gallery) ? o.gallery.filter(Boolean) : [];
      if (Array.isArray(o.points)) o.points = o.points.map(function (x) { return String(x == null ? '' : x); });
      else if (typeof o.points === 'string') o.points = o.points.split('\n');
      else o.points = [];
      return o;
    });
  }

  function cleanPortfolioForExport(arr) {
    return normalizePortfolio(arr).map(function (o) {
      var out = {
        id: o.id,
        title: o.title,
        category: o.category,
        date: o.date,
        location: o.location,
        host: o.host,
        summary: o.summary,
        points: o.points.map(function (s) { return s.trim(); }).filter(Boolean),
        cover: o.cover,
        gallery: o.gallery.slice()
      };
      if (!out.summary) delete out.summary;
      return out;
    });
  }

  /* ------------------------------ 행사 소식 데이터 ------------------------------ */
  var NEWS_CATS = ['행사 후기', '장비·렌탈', '공지'];

  function normalizeNews(arr) {
    if (!Array.isArray(arr)) return [];
    return arr.map(function (p, i) {
      var o = Object.assign({}, p);
      o.id = o.id || ('news-' + Date.now() + '-' + i);
      o.category = o.category || '공지';
      o.date = o.date || '';
      o.title = o.title || '';
      o.location = o.location || '';
      o.summary = o.summary || '';
      if (Array.isArray(o.services)) o.services = o.services.map(function (x) { return String(x == null ? '' : x); });
      else if (typeof o.services === 'string') o.services = o.services.split('\n');
      else o.services = [];
      if (Array.isArray(o.body)) o.body = o.body.map(function (x) { return String(x == null ? '' : x); });
      else if (typeof o.body === 'string') o.body = o.body.split('\n');
      else o.body = [];
      var imgs = Array.isArray(o.images) ? o.images : [];
      o.images = imgs.map(function (im) {
        if (typeof im === 'string') return im ? { src: im, caption: '' } : null;
        if (im && im.src) return { src: im.src, caption: im.caption || '' };
        return null;
      }).filter(Boolean);
      return o;
    });
  }

  function cleanNewsForExport(arr) {
    return normalizeNews(arr).map(function (o) {
      return {
        id: o.id,
        category: o.category,
        date: o.date,
        title: o.title,
        location: o.location,
        summary: o.summary.trim(),
        services: o.services.map(function (s) { return s.trim(); }).filter(Boolean),
        body: o.body.map(function (s) { return s.trim(); }).filter(Boolean),
        images: o.images.map(function (im) { return { src: im.src, caption: (im.caption || '').trim() }; })
      };
    });
  }

  /* ------------------------------ 상태 ------------------------------ */
  var DEFAULTS_SITE = window.SITE_DATA || {};
  var DEFAULTS_PORTFOLIO = window.PORTFOLIO_DATA || [];
  var DEFAULTS_NEWS = window.NEWS_DATA || [];

  var state = {
    site: clone(DEFAULTS_SITE),
    portfolio: normalizePortfolio(clone(DEFAULTS_PORTFOLIO)),
    news: normalizeNews(clone(DEFAULTS_NEWS))
  };
  var editingId = null;
  var editingNewsId = null;
  var dirty = false;
  var savedAt = null;
  var openBlocks = {};
  var toastTimer = null;

  var ICON_OPTIONS = [
    ['calendar', '달력 — 행사 기획·대행'],
    ['screen', '화면 — LED 스크린'],
    ['light', '조명 — 무대·조명'],
    ['sound', '스피커 — 음향'],
    ['tent', '천막 — 행사용품 임대'],
    ['mic', '마이크 — 연예인·출연진 섭외'],
    ['award', '리본 — 인증·수상'],
    ['check', '체크 — 기본'],
    ['pin', '위치'],
    ['phone', '전화'],
    ['mail', '이메일']
  ];

  /* ------------------------------ 알림 ------------------------------ */
  function toast(msg, isError, ms) {
    var el = document.getElementById('adminToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle('is-error', !!isError);
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, ms || 2800);
  }

  function updateStatus() {
    var el = document.getElementById('saveStatus');
    if (!el) return;
    el.classList.remove('is-dirty');
    if (dirty) {
      el.textContent = '저장되지 않은 변경사항 있음';
      el.classList.add('is-dirty');
      return;
    }
    if (savedAt) {
      var d = new Date(savedAt);
      if (!isNaN(d.getTime())) {
        var hh = String(d.getHours()).padStart(2, '0');
        var mm = String(d.getMinutes()).padStart(2, '0');
        el.textContent = '이 기기에 저장됨 · ' + hh + ':' + mm;
        return;
      }
    }
    el.textContent = '기본값 표시 중 · 아직 저장 안 함';
  }

  function markDirty() {
    dirty = true;
    updateStatus();
  }

  /* ------------------------------ 사진 도우미 ------------------------------ */
  function pickImages(multiple) {
    return new Promise(function (resolve) {
      var input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.multiple = !!multiple;
      input.style.position = 'fixed';
      input.style.left = '-9999px';
      document.body.appendChild(input);
      input.addEventListener('change', function () {
        var files = Array.prototype.slice.call(input.files || []);
        input.remove();
        resolve(files);
      });
      input.click();
    });
  }

  function fileToDataUrl(file, maxDim, quality) {
    maxDim = maxDim || 1200;
    quality = quality || 0.76;
    if (!file.type || !/^image\//.test(file.type)) {
      return Promise.reject(new Error('사진 파일(JPG·PNG·WebP)만 올릴 수 있습니다.'));
    }
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error('사진을 읽지 못했습니다.')); };
      reader.onload = function () {
        var img = new Image();
        img.onload = function () {
          var w = img.naturalWidth || img.width;
          var h = img.naturalHeight || img.height;
          var scale = Math.min(1, maxDim / Math.max(w, h));
          var cw = Math.max(1, Math.round(w * scale));
          var ch = Math.max(1, Math.round(h * scale));
          var canvas = document.createElement('canvas');
          canvas.width = cw;
          canvas.height = ch;
          var ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, cw, ch);
          ctx.drawImage(img, 0, 0, cw, ch);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.onerror = function () { reject(new Error('이 사진은 열 수 없는 형식입니다. JPG·PNG·WebP를 권장합니다.')); };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  /* ------------------------------ 사진 확대 ------------------------------ */
  function openZoom(src) {
    if (!src) return;
    var box = document.getElementById('adminZoom');
    var img = document.getElementById('adminZoomImg');
    img.src = src;
    box.hidden = false;
  }
  function closeZoom() {
    var box = document.getElementById('adminZoom');
    if (box) box.hidden = true;
  }

  /* =========================================================================
     ① 수행실적 편집
     ========================================================================= */
  function renderPortfolioAdmin() {
    var list = document.getElementById('pfAdminList');
    if (!list) return;
    var items = state.portfolio;
    var chip = document.getElementById('pfCountChip');
    if (chip) chip.textContent = items.length + '건';

    if (!items.length) {
      list.innerHTML = '<div class="g-empty" style="padding:36px">등록된 수행실적이 없습니다. 위쪽 [＋ 실적 추가] 버튼으로 첫 실적을 추가해 보세요.</div>';
      return;
    }
    list.innerHTML = items.map(portfolioCardHtml).join('');
  }

  function portfolioCardHtml(item, i) {
    var isOpen = editingId === item.id;
    var total = state.portfolio.length;
    var cover = item.cover || '';
    var sub = [item.category, item.date, item.location].filter(Boolean).join(' · ') || '분류 · 날짜를 입력해 주세요';
    if (item.gallery.length) sub += ' · 사진 ' + item.gallery.length + '장';

    var galleryHtml;
    if (item.gallery.length) {
      galleryHtml = '<div class="gallery-grid">' + item.gallery.map(function (src, k) {
        return '<div class="g-item">' +
          '<button type="button" class="g-thumb" data-gact="zoom" data-idx="' + k + '" aria-label="사진 ' + (k + 1) + ' 크게 보기"><img src="' + escAttr(src) + '" alt=""></button>' +
          '<div class="g-btns">' +
            '<button type="button" data-gact="left" data-idx="' + k + '" aria-label="앞으로" ' + (k === 0 ? 'disabled' : '') + '>←</button>' +
            '<button type="button" data-gact="right" data-idx="' + k + '" aria-label="뒤로" ' + (k === item.gallery.length - 1 ? 'disabled' : '') + '>→</button>' +
            '<button type="button" data-gact="del" data-idx="' + k + '" aria-label="삭제">✕</button>' +
          '</div>' +
        '</div>';
      }).join('') + '</div>';
    } else {
      galleryHtml = '<div class="g-empty">추가 사진 없음 — 대표 사진 1장만 표시됩니다.</div>';
    }

    return '<article class="acard' + (isOpen ? ' is-open' : '') + '" data-id="' + escAttr(item.id) + '">' +
      '<div class="acard-head">' +
        '<span class="acard-num">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<div class="acard-thumb">' + (cover ? '<img src="' + escAttr(cover) + '" alt="">' : '사진<br>없음') + '</div>' +
        '<div class="acard-title">' +
          '<strong>' + esc(item.title || '(행사명을 입력해 주세요)') + '</strong>' +
          '<span>' + esc(sub) + '</span>' +
        '</div>' +
        '<div class="acard-actions">' +
          '<button type="button" class="abtn abtn-ghost abtn-sm icon-btn" data-pf-act="up" ' + (i === 0 ? 'disabled' : '') + ' aria-label="위로 이동">↑</button>' +
          '<button type="button" class="abtn abtn-ghost abtn-sm icon-btn" data-pf-act="down" ' + (i === total - 1 ? 'disabled' : '') + ' aria-label="아래로 이동">↓</button>' +
          '<button type="button" class="abtn abtn-plum abtn-sm" data-pf-act="toggle">' + (isOpen ? '접기' : '수정') + '</button>' +
          '<button type="button" class="abtn abtn-danger abtn-sm" data-pf-act="delete">삭제</button>' +
        '</div>' +
      '</div>' +
      '<div class="acard-body"' + (isOpen ? '' : ' hidden') + '>' +
        '<div class="agrid">' +
          '<div class="afield"><label>행사명<span class="req">*</span></label>' +
            '<input type="text" data-pf-field="title" value="' + escAttr(item.title) + '" placeholder="예) K-뮤직축제 「락성연」"></div>' +
          '<div class="afield"><label>분류</label>' +
            '<input type="text" data-pf-field="category" list="pfCategories" value="' + escAttr(item.category) + '" placeholder="축제 · 기념식 · 기업행사 등">' +
            '<span class="hint">홈페이지 사진 위 골드 배지에 표시됩니다.</span></div>' +
          '<div class="afield"><label>날짜</label>' +
            '<input type="text" data-pf-field="date" value="' + escAttr(item.date) + '" placeholder="2026.09.05"></div>' +
          '<div class="afield"><label>장소</label>' +
            '<input type="text" data-pf-field="location" value="' + escAttr(item.location) + '" placeholder="예) 수원남문시장 지동교"></div>' +
          '<div class="afield full"><label>주최</label>' +
            '<input type="text" data-pf-field="host" value="' + escAttr(item.host) + '" placeholder="예) 수원시 · 수원도시재단"></div>' +
          '<div class="afield full"><label>핵심 내용</label>' +
            '<textarea data-pf-field="points" rows="4" placeholder="한 줄에 한 항목씩 입력하세요.&#10;예) 방문객 약 10,000명&#10;예) 무대 · LED · 조명 · 음향 일괄">' + esc(item.points.join('\n')) + '</textarea>' +
            '<span class="hint">한 줄에 한 항목씩 입력하면 홈페이지에 골드 다이아 불릿으로 보입니다.</span></div>' +
          '<div class="afield full"><label>짧은 소개 (선택)</label>' +
            '<input type="text" data-pf-field="summary" value="' + escAttr(item.summary || '') + '" placeholder="목록 아래 한 문단으로 보여 줄 소개 (비워 두어도 됩니다)"></div>' +
          '<div class="afield full">' +
            '<span class="alabel">대표 사진</span>' +
            '<div class="img-field">' +
              '<div class="img-preview" data-pf-cover-preview>' +
                (cover ? '<img src="' + escAttr(cover) + '" alt="" data-pf-act="zoom-cover">' : '<span>사진 없음</span>') +
              '</div>' +
              '<div class="img-controls">' +
                '<input type="text" data-pf-field="cover" value="' + escAttr(cover) + '" placeholder="assets/파일명.jpg 또는 https://... (사진을 올리면 자동 입력)">' +
                '<div class="img-btns">' +
                  '<button type="button" class="abtn abtn-plum abtn-sm" data-pf-act="upload-cover">사진 올리기</button>' +
                  (cover ? '<button type="button" class="abtn abtn-ghost abtn-sm" data-pf-act="zoom-cover">미리보기</button>' : '') +
                '</div>' +
                '<span class="hint">사진을 올리면 가로 1200px로 자동 축소해 저장합니다.</span>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="afield full">' +
            '<span class="alabel">추가 사진 <span class="hint">— 2장 이상이면 홈페이지에 ‘사진 N장’ 배지와 썸네일이 보입니다.</span></span>' +
            galleryHtml +
            '<div class="gallery-add">' +
              '<button type="button" class="abtn abtn-plum abtn-sm" data-pf-act="upload-gallery">＋ 사진 올리기</button>' +
              '<input type="text" class="g-url-input" placeholder="또는 사진 주소로 추가 (assets/... 또는 https://...)">' +
              '<button type="button" class="abtn abtn-ghost abtn-sm" data-pf-act="add-gallery-url">주소로 추가</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function updatePortfolioCoverPreview(card, src) {
    var box = card.querySelector('[data-pf-cover-preview]');
    if (!box) return;
    if (src) {
      var img = box.querySelector('img');
      if (!img) {
        box.innerHTML = '<img alt="" data-pf-act="zoom-cover">';
        img = box.querySelector('img');
      }
      img.src = src;
    } else {
      box.innerHTML = '<span>사진 없음</span>';
    }
  }

  function focusCardTitle(id) {
    window.setTimeout(function () {
      var card = document.querySelector('#pfAdminList .acard[data-id="' + String(id).replace(/"/g, '\\"') + '"]');
      if (!card) return;
      var input = card.querySelector('[data-pf-field="title"]');
      if (input) {
        input.focus();
        if (input.scrollIntoView) input.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else if (card.scrollIntoView) {
        card.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 40);
  }

  function addPortfolioItem() {
    var id = 'pf-' + Date.now();
    state.portfolio.push({
      id: id, title: '', category: '', date: '', location: '', host: '',
      summary: '', points: [], cover: '', gallery: []
    });
    editingId = id;
    markDirty();
    renderPortfolioAdmin();
    focusCardTitle(id);
    toast('새 실적을 추가했습니다. 내용을 입력하고 [변경사항 저장]을 눌러 주세요.');
  }

  function setupPortfolioHandlers() {
    var list = document.getElementById('pfAdminList');
    if (!list) return;

    list.addEventListener('click', function (e) {
      var card = e.target.closest('.acard');
      if (!card) return;
      var id = card.getAttribute('data-id');
      var idx = -1;
      for (var i = 0; i < state.portfolio.length; i++) if (state.portfolio[i].id === id) { idx = i; break; }
      if (idx < 0) return;
      var item = state.portfolio[idx];

      var pfBtn = e.target.closest('[data-pf-act]');
      if (pfBtn) {
        var act = pfBtn.getAttribute('data-pf-act');
        if (act === 'toggle') {
          editingId = editingId === id ? null : id;
          renderPortfolioAdmin();
          if (editingId) focusCardTitleKeepScroll(id);
        } else if (act === 'up') {
          if (idx > 0) {
            var tmp = state.portfolio[idx - 1];
            state.portfolio[idx - 1] = state.portfolio[idx];
            state.portfolio[idx] = tmp;
            markDirty();
            renderPortfolioAdmin();
          }
        } else if (act === 'down') {
          if (idx < state.portfolio.length - 1) {
            var tmp2 = state.portfolio[idx + 1];
            state.portfolio[idx + 1] = state.portfolio[idx];
            state.portfolio[idx] = tmp2;
            markDirty();
            renderPortfolioAdmin();
          }
        } else if (act === 'delete') {
          var name = item.title || '새 실적';
          if (window.confirm('「' + name + '」을(를) 삭제할까요?\n삭제 후 [변경사항 저장]을 눌러야 이 기기에 반영됩니다.')) {
            state.portfolio.splice(idx, 1);
            if (editingId === id) editingId = null;
            markDirty();
            renderPortfolioAdmin();
            toast('실적을 삭제했습니다. [변경사항 저장]을 눌러 주세요.');
          }
        } else if (act === 'zoom-cover') {
          if (item.cover) openZoom(item.cover);
        } else if (act === 'upload-cover') {
          pickImages(false).then(function (files) {
            if (!files.length) return;
            toast('사진을 줄이는 중…', false, 1500);
            return fileToDataUrl(files[0]).then(function (data) {
              item.cover = data;
              markDirty();
              renderPortfolioAdmin();
              toast('대표 사진을 넣었습니다.');
            }).catch(function (err) {
              toast(err.message || '사진을 처리하지 못했습니다.', true, 4000);
            });
          });
        } else if (act === 'upload-gallery') {
          pickImages(true).then(function (files) {
            if (!files.length) return;
            toast('사진 ' + files.length + '장을 줄이는 중…', false, 1500);
            var added = 0, failed = 0;
            return files.reduce(function (chain, f) {
              return chain.then(function () {
                return fileToDataUrl(f).then(function (data) {
                  item.gallery.push(data);
                  added++;
                }).catch(function () { failed++; });
              });
            }, Promise.resolve()).then(function () {
              markDirty();
              renderPortfolioAdmin();
              toast(added + '장의 사진을 추가했습니다.' + (failed ? ' (' + failed + '장은 실패)' : ''));
            });
          });
        } else if (act === 'add-gallery-url') {
          var input = card.querySelector('.g-url-input');
          var v = (input && input.value || '').trim();
          if (!v) { if (input) input.focus(); return; }
          item.gallery.push(v);
          markDirty();
          renderPortfolioAdmin();
          toast('사진을 추가했습니다.');
        }
        return;
      }

      var gBtn = e.target.closest('[data-gact]');
      if (gBtn) {
        var gi = parseInt(gBtn.getAttribute('data-idx'), 10);
        var gact = gBtn.getAttribute('data-gact');
        if (gact === 'zoom') {
          if (item.gallery[gi]) openZoom(item.gallery[gi]);
          return;
        }
        if (gact === 'left' && gi > 0) {
          var t = item.gallery[gi - 1]; item.gallery[gi - 1] = item.gallery[gi]; item.gallery[gi] = t;
        } else if (gact === 'right' && gi < item.gallery.length - 1) {
          var t2 = item.gallery[gi + 1]; item.gallery[gi + 1] = item.gallery[gi]; item.gallery[gi] = t2;
        } else if (gact === 'del') {
          item.gallery.splice(gi, 1);
        } else {
          return;
        }
        markDirty();
        renderPortfolioAdmin();
      }
    });

    /* 수행실적 입력값 반영 */
    list.addEventListener('input', function (e) {
      var el = e.target;
      if (!el.matches('[data-pf-field]')) return;
      var card = el.closest('.acard');
      if (!card) return;
      var id = card.getAttribute('data-id');
      var item = null;
      for (var i = 0; i < state.portfolio.length; i++) if (state.portfolio[i].id === id) { item = state.portfolio[i]; break; }
      if (!item) return;
      var field = el.getAttribute('data-pf-field');
      if (field === 'points') item.points = el.value.split('\n');
      else item[field] = el.value;
      if (field === 'cover') updatePortfolioCoverPreview(card, el.value);
      if (field === 'title') {
        var strong = card.querySelector('.acard-title strong');
        if (strong) strong.textContent = el.value || '(행사명을 입력해 주세요)';
      }
      markDirty();
    });
  }

  function focusCardTitleKeepScroll(id) {
    window.setTimeout(function () {
      var card = document.querySelector('#pfAdminList .acard[data-id="' + String(id).replace(/"/g, '\\"') + '"]');
      if (card && card.scrollIntoView) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  }

  /* =========================================================================
     ② 행사 소식 편집
     ========================================================================= */
  function todayIso() {
    var d = new Date();
    var p = function (n) { return String(n).padStart(2, '0'); };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }

  function newsCategoryOptions(current) {
    var list = NEWS_CATS.slice();
    if (current && list.indexOf(current) < 0) list.push(current);
    return list.map(function (c) {
      return '<option value="' + escAttr(c) + '"' + (c === current ? ' selected' : '') + '>' + esc(c) + '</option>';
    }).join('');
  }

  function newsSub(item) {
    var parts = [item.category, item.date, item.location].filter(Boolean);
    if (item.images.length) parts.push('사진 ' + item.images.length + '장');
    return parts.join(' · ') || '분류 · 날짜를 입력해 주세요';
  }

  function newsImagesHtml(item) {
    if (!item.images.length) return '<div class="g-empty">사진 없음 — 사진 없이도 소식이 게시됩니다.</div>';
    return '<div class="gallery-grid">' + item.images.map(function (im, k) {
      return '<div class="g-item">' +
        '<button type="button" class="g-thumb" data-nact="zoom" data-idx="' + k + '" aria-label="사진 ' + (k + 1) + ' 크게 보기"><img src="' + escAttr(im.src) + '" alt=""></button>' +
        '<div class="g-btns">' +
          '<button type="button" data-nact="left" data-idx="' + k + '" aria-label="앞으로" ' + (k === 0 ? 'disabled' : '') + '>←</button>' +
          '<button type="button" data-nact="right" data-idx="' + k + '" aria-label="뒤로" ' + (k === item.images.length - 1 ? 'disabled' : '') + '>→</button>' +
          '<button type="button" data-nact="del" data-idx="' + k + '" aria-label="삭제">✕</button>' +
        '</div>' +
        '<input type="text" class="g-cap" data-news-cap="' + k + '" value="' + escAttr(im.caption || '') + '" placeholder="사진 설명" aria-label="사진 ' + (k + 1) + ' 설명">' +
      '</div>';
    }).join('') + '</div>';
  }

  function renderNewsAdmin() {
    var list = document.getElementById('newsAdminList');
    if (!list) return;
    var items = state.news;
    var chip = document.getElementById('newsCountChip');
    if (chip) chip.textContent = items.length + '건';
    if (!items.length) {
      list.innerHTML = '<div class="g-empty" style="padding:36px">등록된 행사 소식이 없습니다. 위쪽 [＋ 소식 추가] 버튼으로 첫 소식을 추가해 보세요.</div>';
      return;
    }
    list.innerHTML = items.map(newsCardHtml).join('');
  }

  function newsCardHtml(item, i) {
    var isOpen = editingNewsId === item.id;
    var total = state.news.length;
    var thumb = item.images.length ? item.images[0].src : '';
    return '<article class="acard' + (isOpen ? ' is-open' : '') + '" data-nid="' + escAttr(item.id) + '">' +
      '<div class="acard-head">' +
        '<span class="acard-num">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<div class="acard-thumb">' + (thumb ? '<img src="' + escAttr(thumb) + '" alt="">' : '사진<br>없음') + '</div>' +
        '<div class="acard-title">' +
          '<strong>' + esc(item.title || '(제목을 입력해 주세요)') + '</strong>' +
          '<span>' + esc(newsSub(item)) + '</span>' +
        '</div>' +
        '<div class="acard-actions">' +
          '<button type="button" class="abtn abtn-ghost abtn-sm icon-btn" data-news-act="up" ' + (i === 0 ? 'disabled' : '') + ' aria-label="위로 이동">↑</button>' +
          '<button type="button" class="abtn abtn-ghost abtn-sm icon-btn" data-news-act="down" ' + (i === total - 1 ? 'disabled' : '') + ' aria-label="아래로 이동">↓</button>' +
          '<button type="button" class="abtn abtn-plum abtn-sm" data-news-act="toggle">' + (isOpen ? '접기' : '수정') + '</button>' +
          '<button type="button" class="abtn abtn-danger abtn-sm" data-news-act="delete">삭제</button>' +
        '</div>' +
      '</div>' +
      '<div class="acard-body"' + (isOpen ? '' : ' hidden') + '>' +
        '<div class="agrid">' +
          '<div class="afield full"><label>제목<span class="req">*</span></label>' +
            '<input type="text" data-news-field="title" value="' + escAttr(item.title) + '" placeholder="예) 수원시 자원봉사자의 날"></div>' +
          '<div class="afield"><label>분류</label>' +
            '<select data-news-field="category">' + newsCategoryOptions(item.category) + '</select>' +
            '<span class="hint">목록 필터와 카드 배지에 표시됩니다.</span></div>' +
          '<div class="afield"><label>날짜</label>' +
            '<input type="date" data-news-field="date" value="' + escAttr(item.date) + '"></div>' +
          '<div class="afield full"><label>장소</label>' +
            '<input type="text" data-news-field="location" value="' + escAttr(item.location) + '" placeholder="예) 수원남문시장 지동교 (비워 두어도 됩니다)"></div>' +
          '<div class="afield full"><label>짧은 요약</label>' +
            '<textarea data-news-field="summary" rows="2" placeholder="목록 카드에 보여 줄 한두 문장">' + esc(item.summary) + '</textarea></div>' +
          '<div class="afield full"><label>서비스 태그</label>' +
            '<textarea data-news-field="services" rows="3" placeholder="한 줄에 한 태그씩&#10;예) 무대&#10;예) LED">' + esc(item.services.join('\n')) + '</textarea>' +
            '<span class="hint">상세 보기 아래 골드 태그로 보입니다. 한 줄에 하나씩 입력하세요.</span></div>' +
          '<div class="afield full"><label>본문</label>' +
            '<textarea data-news-field="body" rows="7" placeholder="한 줄에 한 문단씩 입력하세요.">' + esc(item.body.join('\n')) + '</textarea>' +
            '<span class="hint">한 줄이 문단 하나가 됩니다. 빈 줄은 넣지 않아도 됩니다.</span></div>' +
          '<div class="afield full">' +
            '<span class="alabel">사진 <span class="hint">— 첫 번째 사진이 목록 카드의 대표 사진이 됩니다. 사진마다 설명을 달 수 있어요.</span></span>' +
            newsImagesHtml(item) +
            '<div class="gallery-add">' +
              '<button type="button" class="abtn abtn-plum abtn-sm" data-nact="upload">＋ 사진 올리기</button>' +
              '<input type="text" class="g-url-input" placeholder="또는 사진 주소로 추가 (assets/... 또는 https://...)">' +
              '<button type="button" class="abtn abtn-ghost abtn-sm" data-nact="add-url">주소로 추가</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function addNewsItem() {
    var id = 'news-' + Date.now();
    state.news.push({
      id: id, category: '행사 후기', date: todayIso(), title: '', location: '',
      summary: '', services: [], body: [], images: []
    });
    editingNewsId = id;
    markDirty();
    renderNewsAdmin();
    window.setTimeout(function () {
      var card = document.querySelector('#newsAdminList .acard[data-nid="' + String(id).replace(/"/g, '\\"') + '"]');
      if (!card) return;
      var input = card.querySelector('[data-news-field="title"]');
      if (input) {
        input.focus();
        if (input.scrollIntoView) input.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else if (card.scrollIntoView) {
        card.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 40);
    toast('새 소식을 추가했습니다. 내용을 입력하고 [변경사항 저장]을 눌러 주세요.');
  }

  function updateNewsField(el, card, item) {
    var field = el.getAttribute('data-news-field');
    if (field === 'services') item.services = el.value.split('\n');
    else if (field === 'body') item.body = el.value.split('\n');
    else item[field] = el.value;
    if (field === 'title') {
      var strong = card.querySelector('.acard-title strong');
      if (strong) strong.textContent = el.value || '(제목을 입력해 주세요)';
    }
    markDirty();
  }

  function setupNewsHandlers() {
    var list = document.getElementById('newsAdminList');
    if (!list) return;

    list.addEventListener('click', function (e) {
      var card = e.target.closest('.acard');
      if (!card) return;
      var id = card.getAttribute('data-nid');
      var idx = -1;
      for (var i = 0; i < state.news.length; i++) if (state.news[i].id === id) { idx = i; break; }
      if (idx < 0) return;
      var item = state.news[idx];

      var actBtn = e.target.closest('[data-news-act]');
      if (actBtn) {
        var act = actBtn.getAttribute('data-news-act');
        if (act === 'toggle') {
          editingNewsId = editingNewsId === id ? null : id;
          renderNewsAdmin();
          if (editingNewsId) {
            window.setTimeout(function () {
              var c = document.querySelector('#newsAdminList .acard[data-nid="' + String(id).replace(/"/g, '\\"') + '"]');
              if (c && c.scrollIntoView) c.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 40);
          }
        } else if (act === 'up') {
          if (idx > 0) {
            var t = state.news[idx - 1]; state.news[idx - 1] = state.news[idx]; state.news[idx] = t;
            markDirty(); renderNewsAdmin();
          }
        } else if (act === 'down') {
          if (idx < state.news.length - 1) {
            var t2 = state.news[idx + 1]; state.news[idx + 1] = state.news[idx]; state.news[idx] = t2;
            markDirty(); renderNewsAdmin();
          }
        } else if (act === 'delete') {
          var name = item.title || '새 소식';
          if (window.confirm('「' + name + '」을(를) 삭제할까요?\n삭제 후 [변경사항 저장]을 눌러야 이 기기에 반영됩니다.')) {
            state.news.splice(idx, 1);
            if (editingNewsId === id) editingNewsId = null;
            markDirty(); renderNewsAdmin();
            toast('소식을 삭제했습니다. [변경사항 저장]을 눌러 주세요.');
          }
        }
        return;
      }

      var nBtn = e.target.closest('[data-nact]');
      if (nBtn) {
        var nact = nBtn.getAttribute('data-nact');
        if (nact === 'upload') {
          pickImages(true).then(function (files) {
            if (!files.length) return;
            toast('사진 ' + files.length + '장을 줄이는 중…', false, 1500);
            var added = 0, failed = 0;
            return files.reduce(function (chain, f) {
              return chain.then(function () {
                return fileToDataUrl(f).then(function (data) {
                  item.images.push({ src: data, caption: '' });
                  added++;
                }).catch(function () { failed++; });
              });
            }, Promise.resolve()).then(function () {
              markDirty(); renderNewsAdmin();
              toast(added + '장의 사진을 추가했습니다.' + (failed ? ' (' + failed + '장은 실패)' : ''));
            });
          });
        } else if (nact === 'add-url') {
          var input = card.querySelector('.g-url-input');
          var v = (input && input.value || '').trim();
          if (!v) { if (input) input.focus(); return; }
          item.images.push({ src: v, caption: '' });
          markDirty(); renderNewsAdmin();
          toast('사진을 추가했습니다.');
        } else {
          var ni = parseInt(nBtn.getAttribute('data-idx'), 10);
          if (nact === 'zoom') {
            if (item.images[ni]) openZoom(item.images[ni].src);
            return;
          }
          if (nact === 'left' && ni > 0) {
            var ti = item.images[ni - 1]; item.images[ni - 1] = item.images[ni]; item.images[ni] = ti;
          } else if (nact === 'right' && ni < item.images.length - 1) {
            var tj = item.images[ni + 1]; item.images[ni + 1] = item.images[ni]; item.images[ni] = tj;
          } else if (nact === 'del') {
            item.images.splice(ni, 1);
          } else {
            return;
          }
          markDirty(); renderNewsAdmin();
        }
      }
    });

    list.addEventListener('input', function (e) {
      var el = e.target;
      var card = el.closest('.acard');
      if (!card) return;
      var id = card.getAttribute('data-nid');
      var item = null;
      for (var i = 0; i < state.news.length; i++) if (state.news[i].id === id) { item = state.news[i]; break; }
      if (!item) return;
      if (el.matches('[data-news-field]')) {
        updateNewsField(el, card, item);
      } else if (el.matches('[data-news-cap]')) {
        var ci = parseInt(el.getAttribute('data-news-cap'), 10);
        if (item.images[ci]) { item.images[ci].caption = el.value; markDirty(); }
      }
    });

    list.addEventListener('change', function (e) {
      var el = e.target;
      if (!el.matches || !el.matches('select[data-news-field], input[type="date"][data-news-field]')) return;
      var card = el.closest('.acard');
      if (!card) return;
      var id = card.getAttribute('data-nid');
      var item = null;
      for (var i = 0; i < state.news.length; i++) if (state.news[i].id === id) { item = state.news[i]; break; }
      if (!item) return;
      updateNewsField(el, card, item);
    });
  }

  /* =========================================================================
     ③ 기본정보 · 히어로 · 연락처
     ========================================================================= */
  function textField(label, path, value, opts) {
    opts = opts || {};
    var type = opts.type || 'text';
    return '<div class="afield"><label for="f-' + path.replace(/\./g, '-') + '">' + label + (opts.req ? '<span class="req">*</span>' : '') + '</label>' +
      '<input id="f-' + path.replace(/\./g, '-') + '" type="' + type + '" data-bind="' + path + '" value="' + escAttr(value) + '"' +
      (opts.placeholder ? ' placeholder="' + escAttr(opts.placeholder) + '"' : '') + '>' +
      (opts.hint ? '<span class="hint">' + opts.hint + '</span>' : '') +
      '</div>';
  }

  function imgPreviewHtml(path, src) {
    return src ? '<img src="' + escAttr(src) + '" alt="" data-img-zoom="' + path + '">' : '<span>사진 없음</span>';
  }

  function renderBasicForm() {
    var host = document.getElementById('basicForm');
    if (!host) return;
    var s = state.site;
    host.innerHTML =
      '<div class="form-section">' +
        '<h3>회사 정보</h3>' +
        '<div class="agrid">' +
          textField('상호(회사 이름)', 'brand.name', s.brand.name, { req: true }) +
          textField('영문 상호', 'brand.nameEn', s.brand.nameEn) +
          textField('영문 태그라인', 'brand.tagline', s.brand.tagline) +
          textField('대표자명', 'company.ceo', s.company.ceo) +
          textField('사업자등록번호', 'company.bizNo', s.company.bizNo) +
          textField('전화번호', 'company.phone', s.company.phone, { hint: '헤더·견적 문의·모바일 하단 바의 전화 버튼에 모두 반영됩니다.' }) +
          textField('견적 받을 이메일', 'quoteEmail', s.quoteEmail, { type: 'email', req: true, hint: '견적 폼을 제출했을 때 메일을 받을 주소입니다. 푸터 이메일에도 표시됩니다.' }) +
          textField('여성기업 인증 문구', 'company.certLine', s.company.certLine) +
          '<div class="afield full"><label>주소</label><input type="text" data-bind="company.address" value="' + escAttr(s.company.address) + '"></div>' +
          textField('저작권 문구', 'footer.copyright', s.footer.copyright) +
          textField('관리자 링크 문구 (푸터)', 'footer.adminLabel', s.footer.adminLabel) +
        '</div>' +
      '</div>' +

      '<div class="form-section">' +
        '<h3>첫 화면(히어로) 문구</h3>' +
        '<div class="agrid">' +
          textField('영문 라벨', 'hero.eyebrow', s.hero.eyebrow, { hint: '예) EVENT · RENTAL · CASTING' }) +
          textField('골드로 강조할 단어', 'hero.titleHighlight', s.hero.titleHighlight, { hint: '2번째 줄에서 골드색으로 강조됩니다. 예) 문스엔터' }) +
          textField('제목 1번째 줄', 'hero.titleLine1', s.hero.titleLine1) +
          textField('제목 2번째 줄', 'hero.titleLine2', s.hero.titleLine2) +
          '<div class="afield full"><label>부제목</label><input type="text" data-bind="hero.subtitle" value="' + escAttr(s.hero.subtitle) + '"></div>' +
          textField('왼쪽 버튼 문구 (테두리 버튼)', 'hero.btnSecondary', s.hero.btnSecondary, { hint: '→ 홈페이지 [수행실적]으로 이동' }) +
          textField('오른쪽 버튼 문구 (골드 버튼)', 'hero.btnPrimary', s.hero.btnPrimary, { hint: '→ 홈페이지 [견적 문의]로 이동' }) +
          '<div class="afield full">' +
            '<span class="alabel">첫 화면 배경 사진</span>' +
            '<div class="img-field">' +
              '<div class="img-preview" data-preview-for="hero.background">' + imgPreviewHtml('hero.background', s.hero.background) + '</div>' +
              '<div class="img-controls">' +
                '<input type="text" data-bind="hero.background" value="' + escAttr(s.hero.background) + '" placeholder="assets/hero-stage.jpg 또는 https://...">' +
                '<div class="img-btns">' +
                  '<button type="button" class="abtn abtn-plum abtn-sm" data-img-action="upload" data-bind="hero.background">사진 올리기</button>' +
                  '<button type="button" class="abtn abtn-ghost abtn-sm" data-img-action="zoom" data-bind="hero.background">미리보기</button>' +
                '</div>' +
                '<span class="hint">어두운 야경 무대 사진을 권장합니다. 사진 위에 어두운 오버레이가 자동으로 깔립니다.</span>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="form-section">' +
        '<h3>견적 문의 영역</h3>' +
        '<div class="agrid">' +
          textField('영문 라벨', 'contact.eyebrow', s.contact.eyebrow) +
          textField('제목', 'contact.title', s.contact.title) +
          '<div class="afield full"><label>설명 문구</label><input type="text" data-bind="contact.lead" value="' + escAttr(s.contact.lead) + '"></div>' +
          '<div class="afield full"><label>행사 종류 선택지 (한 줄에 하나씩)</label>' +
            '<textarea data-bind="contact.eventTypes" rows="5">' + esc((s.contact.eventTypes || []).join('\n')) + '</textarea>' +
            '<span class="hint">견적 폼의 ‘행사 종류’ 선택 목록이 됩니다.</span></div>' +
          textField('제출 버튼 문구', 'contact.submitLabel', s.contact.submitLabel) +
          '<div class="afield full"><label>입력 안내 문구</label><input type="text" data-bind="contact.note" value="' + escAttr(s.contact.note) + '"></div>' +
        '</div>' +
      '</div>' +

      '<div class="form-section">' +
        '<h3>모바일 하단 고정 바</h3>' +
        '<div class="agrid">' +
          textField('전화 버튼 문구', 'mobileBar.call', s.mobileBar.call) +
          textField('견적 버튼 문구', 'mobileBar.quote', s.mobileBar.quote) +
        '</div>' +
      '</div>';
  }

  /* =========================================================================
     ④ 핵심지표 · 서비스 · 강점 · 진행과정 · FAQ
     ========================================================================= */
  var BLOCK_KEYS = ['metrics', 'services', 'why', 'portfolio-title', 'process', 'faq'];

  function rowBtns(listPath, i, len) {
    return '<button type="button" data-action="up" data-list="' + listPath + '" data-idx="' + i + '" ' + (i === 0 ? 'disabled' : '') + ' aria-label="위로">↑</button>' +
      '<button type="button" data-action="down" data-list="' + listPath + '" data-idx="' + i + '" ' + (i === len - 1 ? 'disabled' : '') + ' aria-label="아래로">↓</button>' +
      '<button type="button" class="danger" data-action="del" data-list="' + listPath + '" data-idx="' + i + '" aria-label="삭제">✕</button>';
  }

  function headingFields(base, obj) {
    obj = obj || {};
    return '<div class="agrid">' +
      '<div class="afield"><label>영문 라벨</label><input type="text" data-bind="' + base + '.eyebrow" value="' + escAttr(obj.eyebrow) + '"></div>' +
      '<div class="afield"><label>제목</label><input type="text" data-bind="' + base + '.title" value="' + escAttr(obj.title) + '"></div>' +
      '<div class="afield full"><label>설명 문구</label><textarea data-bind="' + base + '.lead" rows="2">' + esc(obj.lead || '') + '</textarea></div>' +
      '</div>';
  }

  function iconOptions(current) {
    return ICON_OPTIONS.map(function (o) {
      return '<option value="' + o[0] + '"' + (o[0] === current ? ' selected' : '') + '>' + o[1] + '</option>';
    }).join('');
  }

  function imageFieldHtml(label, path, src, hint) {
    return '<div class="afield full">' +
      '<span class="alabel">' + label + '</span>' +
      '<div class="img-field">' +
        '<div class="img-preview" data-preview-for="' + path + '">' + imgPreviewHtml(path, src) + '</div>' +
        '<div class="img-controls">' +
          '<input type="text" data-bind="' + path + '" value="' + escAttr(src) + '" placeholder="assets/파일명.jpg 또는 https://...">' +
          '<div class="img-btns">' +
            '<button type="button" class="abtn abtn-plum abtn-sm" data-img-action="upload" data-bind="' + path + '">사진 올리기</button>' +
            '<button type="button" class="abtn abtn-ghost abtn-sm" data-img-action="zoom" data-bind="' + path + '">미리보기</button>' +
          '</div>' +
          (hint ? '<span class="hint">' + hint + '</span>' : '') +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function blockOpen(key) { return openBlocks[key] !== false; }

  function secBlock(key, title, sub, bodyHtml) {
    return '<details class="sec-block" data-block="' + key + '"' + (blockOpen(key) ? ' open' : '') + '>' +
      '<summary>' + title + (sub ? ' <small>' + sub + '</small>' : '') + '</summary>' +
      '<div class="sec-body">' + bodyHtml + '</div>' +
    '</details>';
  }

  function renderSectionsAdmin() {
    var host = document.getElementById('sectionsForm');
    if (!host) return;
    var s = state.site;

    /* 1) 핵심 지표 */
    var metrics = s.metrics || [];
    var metricsHtml =
      '<div class="sec-subhead"><h4>지표 목록 (' + metrics.length + '개)</h4>' +
        '<button type="button" class="abtn abtn-ghost abtn-sm" data-action="add" data-list="metrics">＋ 지표 추가</button></div>' +
      metrics.map(function (m, i) {
        return '<div class="list-row cols-2">' +
          '<div class="afield"><label>숫자 · 키워드</label><input type="text" data-bind="metrics.' + i + '.value" value="' + escAttr(m.value) + '" placeholder="예) 10,000+"></div>' +
          '<div class="afield"><label>설명</label><input type="text" data-bind="metrics.' + i + '.label" value="' + escAttr(m.label) + '" placeholder="예) 락성연 축제 방문객"></div>' +
          '<div class="row-actions">' + rowBtns('metrics', i, metrics.length) + '</div>' +
        '</div>';
      }).join('');

    /* 2) 서비스 */
    var services = (s.services && s.services.items) || [];
    var servicesHtml =
      headingFields('services', s.services) +
      '<div class="sec-subhead"><h4>서비스 카드 (' + services.length + '개)</h4>' +
        '<button type="button" class="abtn abtn-ghost abtn-sm" data-action="add" data-list="services.items">＋ 서비스 추가</button></div>' +
      services.map(function (it, i) {
        var p = 'services.items.' + i;
        return '<div class="list-row cols-item">' +
          '<div class="lfields">' +
            '<div class="agrid">' +
              '<div class="afield"><label>서비스 이름</label><input type="text" data-bind="' + p + '.title" value="' + escAttr(it.title) + '"></div>' +
              '<div class="afield"><label>아이콘</label><select data-bind="' + p + '.icon">' + iconOptions(it.icon) + '</select></div>' +
              '<div class="afield full"><label>한 줄 설명</label><input type="text" data-bind="' + p + '.desc" value="' + escAttr(it.desc) + '"></div>' +
              imageFieldHtml('사진', p + '.image', it.image, '') +
            '</div>' +
          '</div>' +
          '<div class="row-actions">' + rowBtns('services.items', i, services.length) + '</div>' +
        '</div>';
      }).join('');

    /* 3) 왜 문스엔터인가 */
    var strengths = (s.why && s.why.items) || [];
    var cert = (s.why && s.why.cert) || {};
    var whyHtml =
      headingFields('why', s.why) +
      '<div class="sec-subhead"><h4>강점 카드 (' + strengths.length + '개)</h4>' +
        '<button type="button" class="abtn abtn-ghost abtn-sm" data-action="add" data-list="why.items">＋ 강점 추가</button></div>' +
      strengths.map(function (it, i) {
        return '<div class="list-row cols-2">' +
          '<div class="afield"><label>강점 제목</label><input type="text" data-bind="why.items.' + i + '.title" value="' + escAttr(it.title) + '"></div>' +
          '<div class="afield"><label>한 줄 설명</label><input type="text" data-bind="why.items.' + i + '.desc" value="' + escAttr(it.desc) + '"></div>' +
          '<div class="row-actions">' + rowBtns('why.items', i, strengths.length) + '</div>' +
        '</div>';
      }).join('') +
      '<div class="sec-subhead"><h4>여성기업 확인서 카드</h4></div>' +
      '<div class="agrid">' +
        '<div class="afield"><label>확인서 이름</label><input type="text" data-bind="why.cert.title" value="' + escAttr(cert.title) + '"></div>' +
        '<div class="afield"><label>발급 기관</label><input type="text" data-bind="why.cert.issuer" value="' + escAttr(cert.issuer) + '"></div>' +
        '<div class="afield full"><label>버튼 문구</label><input type="text" data-bind="why.cert.button" value="' + escAttr(cert.button) + '"></div>' +
        imageFieldHtml('확인서 사진', 'why.cert.image', cert.image, '클릭하면 크게 보는 원본 사진입니다.') +
      '</div>';

    /* 4) 수행실적 영역 제목 */
    var portfolioTitleHtml = headingFields('portfolio', s.portfolio);

    /* 5) 진행과정 */
    var processItems = (s.process && s.process.items) || [];
    var processHtml =
      headingFields('process', s.process) +
      '<div class="sec-subhead"><h4>단계 (' + processItems.length + '개)</h4>' +
        '<button type="button" class="abtn abtn-ghost abtn-sm" data-action="add" data-list="process.items">＋ 단계 추가</button></div>' +
      processItems.map(function (it, i) {
        return '<div class="list-row cols-2">' +
          '<div class="afield"><label>단계 이름</label><input type="text" data-bind="process.items.' + i + '.title" value="' + escAttr(it.title) + '"></div>' +
          '<div class="afield"><label>한 줄 설명</label><input type="text" data-bind="process.items.' + i + '.desc" value="' + escAttr(it.desc) + '"></div>' +
          '<div class="row-actions">' + rowBtns('process.items', i, processItems.length) + '</div>' +
        '</div>';
      }).join('');

    /* 6) FAQ */
    var faqItems = (s.faq && s.faq.items) || [];
    var faqHtml =
      headingFields('faq', s.faq) +
      '<div class="sec-subhead"><h4>질문 · 답변 (' + faqItems.length + '개)</h4>' +
        '<button type="button" class="abtn abtn-ghost abtn-sm" data-action="add" data-list="faq.items">＋ 질문 추가</button></div>' +
      faqItems.map(function (it, i) {
        return '<div class="list-row cols-qa">' +
          '<div class="lfields">' +
            '<div class="afield"><label>질문</label><input type="text" data-bind="faq.items.' + i + '.q" value="' + escAttr(it.q) + '"></div>' +
            '<div class="afield"><label>답변</label><textarea rows="2" data-bind="faq.items.' + i + '.a">' + esc(it.a) + '</textarea></div>' +
          '</div>' +
          '<div class="row-actions">' + rowBtns('faq.items', i, faqItems.length) + '</div>' +
        '</div>';
      }).join('');

    host.innerHTML =
      secBlock('metrics', '핵심 지표', metrics.length + '개', metricsHtml) +
      secBlock('services', '서비스', services.length + '개', servicesHtml) +
      secBlock('why', '왜 문스엔터인가', strengths.length + '개 강점', whyHtml) +
      secBlock('portfolio-title', '수행실적 영역 제목', '목록은 ① 탭에서 편집', portfolioTitleHtml) +
      secBlock('process', '진행과정', processItems.length + '단계', processHtml) +
      secBlock('faq', 'FAQ', faqItems.length + '개', faqHtml);
  }

  function makeNewItem(listPath) {
    if (listPath === 'metrics') return { value: '', label: '' };
    if (listPath === 'services.items') return { icon: 'calendar', title: '', desc: '', image: '' };
    if (listPath === 'why.items') return { title: '', desc: '' };
    if (listPath === 'process.items') return { title: '', desc: '' };
    if (listPath === 'faq.items') return { q: '', a: '' };
    return {};
  }

  function setupSectionsHandlers() {
    var host = document.getElementById('sectionsForm');
    if (!host) return;

    host.addEventListener('toggle', function (e) {
      var d = e.target;
      if (d && d.matches && d.matches('details.sec-block')) {
        openBlocks[d.getAttribute('data-block')] = d.open;
      }
    }, true);

    host.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-action]');
      if (btn) {
        var listPath = btn.getAttribute('data-list');
        var arr = getPath(state.site, listPath);
        if (!Array.isArray(arr)) return;
        var i = parseInt(btn.getAttribute('data-idx'), 10);
        var act = btn.getAttribute('data-action');
        if (act === 'add') {
          arr.push(makeNewItem(listPath));
          markDirty();
          renderSectionsAdmin();
          focusLastInBlock(listPath);
          return;
        }
        if (act === 'up' && i > 0) {
          var t = arr[i - 1]; arr[i - 1] = arr[i]; arr[i] = t;
          markDirty(); renderSectionsAdmin();
        } else if (act === 'down' && i < arr.length - 1) {
          var t2 = arr[i + 1]; arr[i + 1] = arr[i]; arr[i] = t2;
          markDirty(); renderSectionsAdmin();
        } else if (act === 'del') {
          if (!window.confirm('이 항목을 삭제할까요?')) return;
          arr.splice(i, 1);
          markDirty(); renderSectionsAdmin();
        }
        return;
      }

      var imgBtn = e.target.closest('[data-img-action]');
      if (imgBtn) {
        var path = imgBtn.getAttribute('data-bind');
        var iact = imgBtn.getAttribute('data-img-action');
        if (iact === 'zoom') {
          var v = getPath(state.site, path);
          if (v) openZoom(v); else toast('먼저 사진을 올려 주세요.');
        } else if (iact === 'upload') {
          pickImages(false).then(function (files) {
            if (!files.length) return;
            toast('사진을 줄이는 중…', false, 1500);
            return fileToDataUrl(files[0]).then(function (data) {
              setPath(state.site, path, data);
              markDirty();
              renderSectionsAdmin();
              toast('사진을 넣었습니다.');
            }).catch(function (err) {
              toast(err.message || '사진을 처리하지 못했습니다.', true, 4000);
            });
          });
        }
      }
    });
  }

  function focusLastInBlock(listPath) {
    window.setTimeout(function () {
      var blockKey = listPath === 'services.items' ? 'services' : listPath === 'why.items' ? 'why' : listPath === 'process.items' ? 'process' : listPath === 'faq.items' ? 'faq' : listPath === 'metrics' ? 'metrics' : null;
      if (!blockKey) return;
      var block = document.querySelector('#sectionsForm details[data-block="' + blockKey + '"]');
      if (!block) return;
      var rows = block.querySelectorAll('.list-row');
      var last = rows[rows.length - 1];
      if (last) {
        var input = last.querySelector('input, textarea');
        if (input) { input.focus(); if (input.scrollIntoView) input.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      }
    }, 50);
  }

  /* =========================================================================
     공통 입력 바인딩 (② · ③ 탭의 data-bind / 이미지 미리보기)
     ========================================================================= */
  function updateSiteImagePreview(path, value) {
    var boxes = document.querySelectorAll('[data-preview-for="' + path + '"]');
    Array.prototype.forEach.call(boxes, function (box) {
      if (value) {
        var img = box.querySelector('img');
        if (!img) {
          box.innerHTML = '<img alt="" data-img-zoom="' + escAttr(path) + '">';
          img = box.querySelector('img');
        }
        img.src = value;
      } else {
        box.innerHTML = '<span>사진 없음</span>';
      }
    });
  }

  function handleSiteBind(el) {
    var path = el.getAttribute('data-bind');
    if (!path) return;
    var value = el.value;
    if (path === 'contact.eventTypes') {
      value = value.split('\n').map(function (s) { return s; });
    }
    setPath(state.site, path, value);
    if (/(\.image|\.background)$/.test(path)) {
      updateSiteImagePreview(path, typeof value === 'string' ? value : '');
    }
    markDirty();
  }

  function setupGlobalBindings() {
    document.addEventListener('input', function (e) {
      var el = e.target;
      if (el && el.matches && el.matches('[data-bind]')) handleSiteBind(el);
    });

    document.addEventListener('change', function (e) {
      var el = e.target;
      if (el && el.matches && el.matches('select[data-bind]')) handleSiteBind(el);
    });

    document.addEventListener('click', function (e) {
      var zoomImg = e.target.closest && e.target.closest('[data-img-zoom]');
      if (zoomImg) {
        var v = getPath(state.site, zoomImg.getAttribute('data-img-zoom'));
        if (v) openZoom(v);
      }
    });

    var zoomBox = document.getElementById('adminZoom');
    if (zoomBox) {
      zoomBox.addEventListener('click', function (e) {
        if (e.target === zoomBox || e.target.closest('#adminZoomClose')) closeZoom();
      });
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeZoom();
    });
  }

  /* =========================================================================
     탭 · 저장 · 미리보기
     ========================================================================= */
  function switchTab(name) {
    var tabs = document.querySelectorAll('.atab');
    Array.prototype.forEach.call(tabs, function (b) {
      var on = b.getAttribute('data-tab') === name;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    var panels = document.querySelectorAll('.atab-panel');
    Array.prototype.forEach.call(panels, function (p) {
      var on = p.id === 'panel-' + name;
      p.classList.toggle('is-active', on);
      if (on) p.removeAttribute('hidden'); else p.setAttribute('hidden', '');
    });
  }

  function saveChanges(silent) {
    try {
      localStorage.setItem(K_SITE, JSON.stringify(state.site));
      localStorage.setItem(K_PORT, JSON.stringify(cleanPortfolioForExport(state.portfolio)));
      localStorage.setItem(K_NEWS, JSON.stringify(cleanNewsForExport(state.news)));
      savedAt = new Date().toISOString();
      try { localStorage.setItem(K_TIME, savedAt); } catch (e2) { /* 무시 */ }
      dirty = false;
      updateStatus();
      if (!silent) toast('변경사항을 이 기기 브라우저에 저장했습니다. [미리보기]로 홈페이지에서 확인해 보세요.', false, 3200);
      return true;
    } catch (err) {
      toast('저장 공간이 부족해 저장하지 못했습니다. 사진 수를 줄이거나 [내려받기·백업] 탭에서 JSON으로 백업해 주세요.', true, 6000);
      return false;
    }
  }

  /* =========================================================================
     ⑤ 내려받기 · 백업
     ========================================================================= */
  function download(filename, text, mime) {
    var blob = new Blob([text], { type: mime || 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2500);
  }

  function stamp(iso) {
    var d = iso ? new Date(iso) : new Date();
    var p = function (n) { return String(n).padStart(2, '0'); };
    return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes());
  }
  function stampLabel() {
    var d = new Date();
    var p = function (n) { return String(n).padStart(2, '0'); };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  function siteDataJs() {
    return '/* =========================================================================\n' +
      '   문스엔터 홈페이지 기본 데이터 (site-data.js)\n' +
      '   · admin.html(간편 편집기)에서 내려받음: ' + stampLabel() + '\n' +
      '   · 이 파일을 moonsenter-site/site-data.js 에 덮어쓰면 모든 방문자에게 반영됩니다.\n' +
      '   ========================================================================= */\n' +
      'window.SITE_DATA = ' + JSON.stringify(state.site, null, 2) + ';\n';
  }

  function portfolioDataJs() {
    return '/* =========================================================================\n' +
      '   문스엔터 수행실적 데이터 (portfolio-data.js)\n' +
      '   · admin.html(간편 편집기)에서 내려받음: ' + stampLabel() + '\n' +
      '   · 이 파일을 moonsenter-site/portfolio-data.js 에 덮어쓰면 모든 방문자에게 반영됩니다.\n' +
      '   ========================================================================= */\n' +
      'window.PORTFOLIO_DATA = ' + JSON.stringify(cleanPortfolioForExport(state.portfolio), null, 2) + ';\n';
  }

  function newsDataJs() {
    return '/* =========================================================================\n' +
      '   문스엔터 행사 소식 데이터 (news-data.js)\n' +
      '   · admin.html(간편 편집기)에서 내려받음: ' + stampLabel() + '\n' +
      '   · 이 파일을 moonsenter-site/news-data.js 에 덮어쓰면 모든 방문자에게 반영됩니다.\n' +
      '   ========================================================================= */\n' +
      'window.NEWS_DATA = ' + JSON.stringify(cleanNewsForExport(state.news), null, 2) + ';\n';
  }

  function backupJson() {
    return JSON.stringify({
      app: 'moonsenter-site',
      version: 1,
      exportedAt: new Date().toISOString(),
      siteData: state.site,
      portfolioData: cleanPortfolioForExport(state.portfolio),
      newsData: cleanNewsForExport(state.news)
    }, null, 2);
  }

  function importJson() {
    var input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = function () {
      var f = input.files && input.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var data = JSON.parse(reader.result);
          var siteData = data.siteData || data.SITE_DATA || null;
          var portfolioData = data.portfolioData || data.PORTFOLIO_DATA || null;
          var newsData = data.newsData || data.NEWS_DATA || null;
          if (!siteData && !portfolioData && !newsData && Array.isArray(data)) portfolioData = data;
          if (!siteData && !portfolioData && !newsData) throw new Error('no data');
          if (siteData && isPlainObject(siteData)) state.site = deepMerge(clone(DEFAULTS_SITE), siteData);
          if (Array.isArray(portfolioData)) state.portfolio = normalizePortfolio(portfolioData);
          if (Array.isArray(newsData)) state.news = normalizeNews(newsData);
          editingId = null;
          editingNewsId = null;
          renderAllAdmin();
          markDirty();
          toast('JSON을 불러왔습니다. 내용을 확인한 뒤 [변경사항 저장]을 눌러 주세요.', false, 3500);
        } catch (err) {
          toast('문스엔터 백업 JSON이 아니거나 형식이 올바르지 않습니다.', true, 4000);
        }
      };
      reader.readAsText(f);
    };
    input.click();
  }

  function resetDefaults() {
    if (!window.confirm('편집기 내용을 처음 기본값으로 되돌립니다.\n이 기기에 저장된 편집 내용도 지워집니다. 계속할까요?')) return;
    state.site = clone(DEFAULTS_SITE);
    state.portfolio = normalizePortfolio(clone(DEFAULTS_PORTFOLIO));
    state.news = normalizeNews(clone(DEFAULTS_NEWS));
    editingId = null;
    editingNewsId = null;
    try {
      localStorage.removeItem(K_SITE);
      localStorage.removeItem(K_PORT);
      localStorage.removeItem(K_NEWS);
      localStorage.removeItem(K_TIME);
    } catch (e) { /* 무시 */ }
    savedAt = null;
    dirty = false;
    renderAllAdmin();
    updateStatus();
    toast('기본값으로 되돌렸습니다.');
  }

  /* =========================================================================
     시작
     ========================================================================= */
  function renderAllAdmin() {
    renderPortfolioAdmin();
    renderNewsAdmin();
    renderBasicForm();
    renderSectionsAdmin();
    updateStatus();
  }

  function loadStored() {
    var storedSite = readJson(K_SITE);
    var storedPort = readJson(K_PORT);
    var storedNews = readJson(K_NEWS);
    if (storedSite && isPlainObject(storedSite)) state.site = deepMerge(clone(DEFAULTS_SITE), storedSite);
    if (Array.isArray(storedPort)) state.portfolio = normalizePortfolio(storedPort);
    if (Array.isArray(storedNews)) state.news = normalizeNews(storedNews);
    try { savedAt = localStorage.getItem(K_TIME); } catch (e) { savedAt = null; }
    dirty = false;
  }

  function addDatalist() {
    if (document.getElementById('pfCategories')) return;
    var dl = document.createElement('datalist');
    dl.id = 'pfCategories';
    ['축제', '기념식', '기업행사', '공연', '지역행사', '콘서트', '체육행사', '축제·지역행사'].forEach(function (v) {
      var o = document.createElement('option');
      o.value = v;
      dl.appendChild(o);
    });
    document.body.appendChild(dl);
  }

  function init() {
    openBlocks = {};
    BLOCK_KEYS.forEach(function (k) { openBlocks[k] = true; });

    loadStored();
    addDatalist();
    renderAllAdmin();

    /* 탭 */
    var tabs = document.querySelectorAll('.atab');
    Array.prototype.forEach.call(tabs, function (b) {
      b.addEventListener('click', function () { switchTab(b.getAttribute('data-tab')); });
    });

    /* 상단 버튼 */
    var saveBtn = document.getElementById('saveBtn');
    if (saveBtn) saveBtn.addEventListener('click', function () { saveChanges(false); });

    var previewBtn = document.getElementById('previewBtn');
    if (previewBtn) {
      previewBtn.addEventListener('click', function () {
        /* 미리보기는 localStorage에 저장된 편집본을 보여 주므로 먼저 저장 */
        saveChanges(true);
      });
    }
    var previewNewsBtn = document.getElementById('previewNewsBtn');
    if (previewNewsBtn) {
      previewNewsBtn.addEventListener('click', function () {
        saveChanges(true);
      });
    }

    /* 내보내기 버튼 */
    var dlPort = document.getElementById('dlPortfolioBtn');
    if (dlPort) dlPort.addEventListener('click', function () {
      download('portfolio-data.js', portfolioDataJs());
      toast('portfolio-data.js 파일을 내려받았습니다.', false, 3000);
    });
    var dlNews = document.getElementById('dlNewsBtn');
    if (dlNews) dlNews.addEventListener('click', function () {
      download('news-data.js', newsDataJs());
      toast('news-data.js 파일을 내려받았습니다.', false, 3000);
    });
    var dlSite = document.getElementById('dlSiteBtn');
    if (dlSite) dlSite.addEventListener('click', function () {
      download('site-data.js', siteDataJs());
      toast('site-data.js 파일을 내려받았습니다.', false, 3000);
    });
    var dlJson = document.getElementById('dlJsonBtn');
    if (dlJson) dlJson.addEventListener('click', function () {
      download('moonsenter-backup-' + stamp() + '.json', backupJson(), 'application/json');
      toast('JSON 백업 파일을 내려받았습니다.', false, 3000);
    });
    var impJson = document.getElementById('importJsonBtn');
    if (impJson) impJson.addEventListener('click', importJson);
    var resetBtn = document.getElementById('resetBtn');
    if (resetBtn) resetBtn.addEventListener('click', resetDefaults);

    /* 실적 추가 */
    var addPf = document.getElementById('addPortfolioBtn');
    if (addPf) addPf.addEventListener('click', addPortfolioItem);

    /* 소식 추가 */
    var addNews = document.getElementById('addNewsBtn');
    if (addNews) addNews.addEventListener('click', addNewsItem);

    /* 각 영역 */
    setupPortfolioHandlers();
    setupNewsHandlers();
    setupSectionsHandlers();
    setupGlobalBindings();

    /* 저장 안 한 채로 창을 닫으려 하면 알림 */
    window.addEventListener('beforeunload', function (e) {
      if (!dirty) return;
      e.preventDefault();
      e.returnValue = '';
    });

    /* 주소에 ?tab=export 처럼 탭 지정 지원 */
    try {
      var tab = new URLSearchParams(location.search).get('tab');
      if (tab && document.getElementById('panel-' + tab)) switchTab(tab);
    } catch (e) { /* 무시 */ }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
