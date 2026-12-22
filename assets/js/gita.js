(function () {
  'use strict';

  var titleEl = document.getElementById('gita-book-title');
  var subEl = document.getElementById('gita-book-sub');
  var colHeadersEl = document.getElementById('gita-col-headers');
  var stageEl = document.getElementById('gita-stage');
  var bookSelect = document.getElementById('gita-book-select');
  var verseSelect = document.getElementById('gita-verse-select');
  var searchBtn = document.getElementById('gita-search-btn');
  var savedBtn = document.getElementById('gita-saved-btn');
  var searchBar = document.getElementById('gita-search-bar');
  var searchInput = document.getElementById('gita-search-input');
  var searchClose = document.getElementById('gita-search-close');
  if (!stageEl || !bookSelect || !verseSelect) return;

  var CHAPTERS = [
    { n: 1, verses: 47, sa: 'arjuna vishada yoga', en: 'the yoga of arjuna’s dejection' },
    { n: 2, verses: 72, sa: 'sankhya yoga', en: 'the yoga of knowledge' },
    { n: 3, verses: 43, sa: 'karma yoga', en: 'the yoga of selfless action' },
    { n: 4, verses: 42, sa: 'jnana karma sannyasa yoga', en: 'wisdom in action' },
    { n: 5, verses: 29, sa: 'karma sannyasa yoga', en: 'action and renunciation' },
    { n: 6, verses: 47, sa: 'dhyana yoga', en: 'the yoga of meditation' },
    { n: 7, verses: 30, sa: 'jnana vijnana yoga', en: 'knowledge and realization' },
    { n: 8, verses: 28, sa: 'akshara brahma yoga', en: 'the imperishable absolute' },
    { n: 9, verses: 34, sa: 'raja vidya raja guhya yoga', en: 'royal knowledge and secret' },
    { n: 10, verses: 42, sa: 'vibhuti yoga', en: 'divine manifestations' },
    { n: 11, verses: 55, sa: 'vishvarupa darshana yoga', en: 'the universal form' },
    { n: 12, verses: 20, sa: 'bhakti yoga', en: 'the yoga of devotion' },
    { n: 13, verses: 34, sa: 'kshetra kshetrajna vibhaga yoga', en: 'the field and the knower' },
    { n: 14, verses: 27, sa: 'gunatraya vibhaga yoga', en: 'the three gunas' },
    { n: 15, verses: 20, sa: 'purushottama yoga', en: 'the supreme person' },
    { n: 16, verses: 24, sa: 'daivasura sampad vibhaga yoga', en: 'divine and demonic natures' },
    { n: 17, verses: 28, sa: 'shraddhatraya vibhaga yoga', en: 'the three kinds of faith' },
    { n: 18, verses: 78, sa: 'moksha sannyasa yoga', en: 'liberation through renunciation' }
  ];

  var SEED = {
    '1.1': {
      slok: 'धृतराष्ट्र उवाच |\nधर्मक्षेत्रे कुरुक्षेत्रे समवेता युयुत्सवः |\nमामकाः पाण्डवाश्चैव किमकुर्वत सञ्जय ||१-१||',
      transliteration: 'dhṛtarāṣṭra uvāca .\ndharmakṣetre kurukṣetre samavetā yuyutsavaḥ .\nmāmakāḥ pāṇḍavāścaiva kimakurvata sañjaya ||1-1||',
      et: 'Dhritarashtra said: What did my people and the sons of Pandu do when they had assembled together, eager for battle, on the holy plain of Kurukshetra, O Sanjaya?',
      ec: 'Kurukshetra is called dharmakshetra—the field of dharma—setting the moral and spiritual stage for the dialogue between Krishna and Arjuna.',
      author: 'Swami Sivananda'
    },
    '2.47': {
      slok: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन |\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ||२-४७||',
      transliteration: 'karmaṇyevādhikāraste mā phaleṣu kadācana .\nmā karmaphalaheturbhūrmā te saṅgo\'stvakarmaṇi ||2-47||',
      et: 'Thy right is to work only, but never to its fruits; let not the fruit of action be thy motive, nor let thy attachment be to inaction.',
      ec: 'The core principle of Karma Yoga: give full, disciplined effort to your duty without letting anxiety over outcomes or laziness dictate your action.',
      author: 'Swami Sivananda'
    },
    '6.5': {
      slok: 'उद्धरेदात्मनात्मानं नात्मानमवसादयेत् |\nआत्मैव ह्यात्मनो बन्धुरात्मैव रिपुरात्मनः ||६-५||',
      transliteration: 'uddharedātmanātmānaṁ nātmānamavasādayet .\nātmaiva hyātmano bandhurātmaiva ripurātmanaḥ ||6-5||',
      et: 'Let a man lift himself by his own Self alone, and let him not lower himself; for this Self alone is the friend of oneself, and this Self alone is the enemy of oneself.',
      ec: 'A disciplined mind is your greatest ally; an undisciplined, reactive mind becomes your own obstacle.',
      author: 'Swami Sivananda'
    },
    '18.66': {
      slok: 'सर्वधर्मान्परित्यज्य मामेकं शरणं व्रज |\nअहं त्वां सर्वपापेभ्यो मोक्षयिष्यामि मा शुचः ||१८-६६||',
      transliteration: 'sarvadharmānparityajya māmekaṁ śaraṇaṁ vraja .\nahaṁ tvāṁ sarvapāpebhyo mokṣayiṣyāmi mā śucaḥ ||18-66||',
      et: 'Abandoning all duties, take refuge in Me alone; I will liberate thee from all sins; grieve not.',
      ec: 'The culminating verse of the Gita: surrender ego-driven anxiety and align yourself wholly with truth and inner clarity.',
      author: 'Swami Sivananda'
    }
  };

  var POS_KEY = 'bhagavad-gita-pos-v1';
  var STAR_KEY = 'bhagavad-gita-stars-v1';
  var CACHE_KEY = 'bhagavad-gita-cache-v1';

  function loadJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      var parsed = raw ? JSON.parse(raw) : fallback;
      return parsed !== null && typeof parsed === 'object' ? parsed : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
  }

  var stars = loadJSON(STAR_KEY, {});
  var cache = loadJSON(CACHE_KEY, {});
  var pos = loadJSON(POS_KEY, { ch: 1, v: 1 });

  function parseHash() {
    var m = location.hash.match(/^#\/read\/(\d+)\/(\d+)/);
    if (!m) return null;
    var c = parseInt(m[1], 10);
    var v = parseInt(m[2], 10);
    if (c >= 1 && c <= 18 && v >= 1) return { ch: c, v: v };
    return null;
  }

  var initial = parseHash() || pos;
  var state = {
    ch: (initial.ch >= 1 && initial.ch <= 18) ? initial.ch : 1,
    v: (initial.v >= 1) ? initial.v : 1,
    showSaved: false,
    q: '',
    observer: null,
    inflight: {}
  };

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m];
    });
  }

  function getChapter(n) {
    return CHAPTERS[n - 1];
  }

  function clampVerse() {
    var c = getChapter(state.ch);
    if (state.v < 1) state.v = 1;
    if (state.v > c.verses) state.v = c.verses;
  }

  function extractFields(data) {
    var et = '';
    var ec = '';
    var author = '';
    var order = ['siva', 'gambir', 'purohit', 'adi', 'san', 'prabhu', 'chinmay', 'tej', 'rams'];
    for (var i = 0; i < order.length; i++) {
      var k = order[i];
      if (!data[k]) continue;
      if (!et && data[k].et) {
        et = data[k].et;
        author = data[k].author || k;
      }
      if (!ec && data[k].ec) {
        ec = data[k].ec;
        if (!author) author = data[k].author || k;
      }
    }
    return {
      slok: data.slok || '',
      transliteration: data.transliteration || '',
      et: et || 'English translation unavailable.',
      ec: ec || '',
      author: author
    };
  }

  function fetchVerse(ch, v) {
    var key = ch + '.' + v;
    if (cache[key]) return Promise.resolve(cache[key]);
    if (state.inflight[key]) return state.inflight[key];

    var endpoints = [
      'https://vedicscriptures.github.io/slok/' + ch + '/' + v,
      'https://vedicscriptures.github.io/bhagavad-gita/' + ch + '/' + v + '/'
    ];

    var p = fetch(endpoints[0])
      .then(function (r) {
        if (!r.ok) return fetch(endpoints[1]);
        return r;
      })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (data) {
        var parsed = extractFields(data);
        cache[key] = parsed;
        saveJSON(CACHE_KEY, cache);
        delete state.inflight[key];
        return parsed;
      })
      .catch(function (err) {
        delete state.inflight[key];
        if (SEED[key]) return SEED[key];
        throw err;
      });

    state.inflight[key] = p;
    return p;
  }

  function renderSelects() {
    clampVerse();
    saveJSON(POS_KEY, { ch: state.ch, v: state.v });

    if (!state.showSaved) {
      var targetHash = '#/read/' + state.ch + '/' + state.v;
      if (location.hash !== targetHash) {
        try { history.replaceState(null, '', targetHash); } catch (_) {}
      }
    }

    bookSelect.innerHTML = CHAPTERS.map(function (c) {
      return '<option value="' + c.n + '"' + (c.n === state.ch ? ' selected' : '') + '>Book ' + c.n + '</option>';
    }).join('');

    var chObj = getChapter(state.ch);
    var vOpts = [];
    for (var i = 1; i <= chObj.verses; i++) {
      vOpts.push('<option value="' + i + '"' + (i === state.v ? ' selected' : '') + '>Verse ' + i + '</option>');
    }
    verseSelect.innerHTML = vOpts.join('');

    var starCount = Object.keys(stars).length;
    savedBtn.classList.toggle('on', state.showSaved);
    savedBtn.setAttribute('aria-pressed', state.showSaved ? 'true' : 'false');
    savedBtn.title = 'Saved shlokas (' + starCount + ')';
    savedBtn.innerHTML = '<i class="' + (state.showSaved || starCount ? 'fas' : 'far') + ' fa-bookmark" aria-hidden="true"></i>';
  }

  function populateRow(row, ch, v, d) {
    var leftEl = row.querySelector('.gita-row-left');
    var rightEl = row.querySelector('.gita-row-right');
    if (leftEl) {
      leftEl.innerHTML =
        '<p class="gita-translation">' + esc(d.et) + '</p>' +
        '<div class="gita-sanskrit-box" hidden>' +
          '<div class="gita-slok">' + esc(d.slok) + '</div>' +
          (d.transliteration ? '<div class="gita-translit">' + esc(d.transliteration) + '</div>' : '') +
        '</div>';
    }
    if (rightEl) {
      rightEl.innerHTML = d.ec
        ? '<p class="gita-commentary">' + esc(d.ec) + '</p>'
        : '<p class="gita-empty">No additional commentary for this verse.</p>';
    }
    row.dataset.loaded = '1';
  }

  function loadRow(row) {
    if (row.dataset.loaded === '1' || row.dataset.loading === '1') return;
    row.dataset.loading = '1';
    var ch = parseInt(row.dataset.ch, 10);
    var v = parseInt(row.dataset.v, 10);
    fetchVerse(ch, v).then(function (d) {
      row.dataset.loading = '0';
      populateRow(row, ch, v, d);
    }).catch(function () {
      row.dataset.loading = '0';
      var rightEl = row.querySelector('.gita-row-right');
      if (rightEl) {
        rightEl.innerHTML = '<p class="gita-empty">Could not load verse ' + ch + '.' + v + '.</p>';
      }
    });
  }

  function renderSaved() {
    titleEl.textContent = 'Saved Shlokas';
    subEl.textContent = 'Your bookmarked verses across all 18 books.';
    colHeadersEl.hidden = true;

    var keys = Object.keys(stars);
    if (!keys.length) {
      stageEl.innerHTML = '<div class="gita-empty-box">No saved shlokas yet. Click the bookmark icon next to any verse to save it.</div>';
      return;
    }

    stageEl.innerHTML = '<div class="gita-list">' + keys.map(function (k) {
      var parts = k.split('.');
      var ch = parseInt(parts[0], 10);
      var v = parseInt(parts[1], 10);
      var cached = cache[k] || SEED[k];
      var slok = cached ? cached.slok : '';
      var et = (stars[k] && stars[k].et) || (cached && cached.et) || '';
      return '<div class="gita-row" data-ch="' + ch + '" data-v="' + v + '">' +
        '<div class="gita-gutter">' +
          '<button type="button" class="gita-num-btn" data-jump="' + esc(k) + '" title="Open Book ' + ch + ' Verse ' + v + '">' + esc(k) + '</button>' +
          '<button type="button" class="gita-gutter-btn on" data-unstar="' + esc(k) + '" title="Remove bookmark" aria-label="Remove bookmark"><i class="fas fa-bookmark" aria-hidden="true"></i></button>' +
        '</div>' +
        '<div class="gita-row-left">' + (slok ? '<div class="gita-slok">' + esc(slok) + '</div>' : '<p class="gita-empty">Click ' + esc(k) + ' to open</p>') + '</div>' +
        '<div class="gita-row-right"><p class="gita-translation">' + esc(et) + '</p></div>' +
      '</div>';
    }).join('') + '</div>';
  }

  function renderChapter(scrollToVerse) {
    renderSelects();
    if (state.observer) {
      state.observer.disconnect();
      state.observer = null;
    }
    if (state.showSaved) {
      renderSaved();
      return;
    }

    var chObj = getChapter(state.ch);
    titleEl.textContent = 'Book ' + chObj.n;
    subEl.textContent = chObj.sa + ' · ' + chObj.en;
    colHeadersEl.hidden = false;

    var rowsHtml = [];
    var q = state.q.trim().toLowerCase();

    for (var i = 1; i <= chObj.verses; i++) {
      var key = state.ch + '.' + i;
      var cached = cache[key] || SEED[key];
      if (q && cached) {
        var hay = (cached.slok + ' ' + cached.transliteration + ' ' + cached.et + ' ' + cached.ec).toLowerCase();
        if (hay.indexOf(q) < 0) continue;
      } else if (q && !cached) {
        continue;
      }
      var isStar = !!stars[key];
      rowsHtml.push(
        '<div class="gita-row" id="verse-' + i + '" data-ch="' + state.ch + '" data-v="' + i + '"' + (cached ? ' data-loaded="1"' : '') + '>' +
          '<div class="gita-gutter">' +
            '<span class="gita-num">' + i + '</span>' +
            '<button type="button" class="gita-gutter-btn" data-toggle-sanskrit="' + i + '" title="Show Sanskrit shloka" aria-label="Show Sanskrit shloka"><i class="fas fa-book-open" aria-hidden="true"></i></button>' +
            '<button type="button" class="gita-gutter-btn' + (isStar ? ' on' : '') + '" data-star="' + esc(key) + '" title="' + (isStar ? 'Remove bookmark' : 'Bookmark shloka') + '" aria-label="Bookmark shloka">' +
              '<i class="' + (isStar ? 'fas' : 'far') + ' fa-bookmark" aria-hidden="true"></i>' +
            '</button>' +
          '</div>' +
          '<div class="gita-row-left">' +
            (cached
              ? '<p class="gita-translation">' + esc(cached.et) + '</p>' +
                '<div class="gita-sanskrit-box" hidden>' +
                  '<div class="gita-slok">' + esc(cached.slok) + '</div>' +
                  (cached.transliteration ? '<div class="gita-translit">' + esc(cached.transliteration) + '</div>' : '') +
                '</div>'
              : '<p class="gita-empty">Loading verse ' + esc(key) + '…</p>') +
          '</div>' +
          '<div class="gita-row-right">' +
            (cached
              ? (cached.ec
                  ? '<p class="gita-commentary">' + esc(cached.ec) + '</p>'
                  : '<p class="gita-empty">No additional commentary for this verse.</p>')
              : '<p class="gita-empty">…</p>') +
          '</div>' +
        '</div>'
      );
    }

    stageEl.innerHTML = rowsHtml.length
      ? '<div class="gita-list">' + rowsHtml.join('') + '</div>'
      : '<div class="gita-empty-box">No loaded verses match "' + esc(state.q) + '".</div>';

    if ('IntersectionObserver' in window) {
      state.observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) loadRow(entry.target);
        });
      }, { rootMargin: '400px 0px' });

      stageEl.querySelectorAll('.gita-row').forEach(function (row) {
        if (row.dataset.loaded !== '1') state.observer.observe(row);
      });
    } else {
      stageEl.querySelectorAll('.gita-row').forEach(loadRow);
    }

    if (scrollToVerse) {
      var target = document.getElementById('verse-' + state.v);
      if (target) {
        loadRow(target);
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  bookSelect.addEventListener('change', function () {
    state.showSaved = false;
    state.ch = parseInt(bookSelect.value, 10);
    state.v = 1;
    renderChapter(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  verseSelect.addEventListener('change', function () {
    state.showSaved = false;
    state.v = parseInt(verseSelect.value, 10);
    renderSelects();
    var target = document.getElementById('verse-' + state.v);
    if (target) {
      loadRow(target);
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  savedBtn.addEventListener('click', function () {
    state.showSaved = !state.showSaved;
    renderChapter(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  searchBtn.addEventListener('click', function () {
    searchBar.hidden = !searchBar.hidden;
    if (!searchBar.hidden) searchInput.focus();
  });

  searchClose.addEventListener('click', function () {
    searchBar.hidden = true;
    if (state.q) {
      state.q = '';
      searchInput.value = '';
      renderChapter(false);
    }
  });

  searchInput.addEventListener('input', function () {
    state.q = searchInput.value;
    renderChapter(false);
  });

  stageEl.addEventListener('click', function (e) {
    var sanskritBtn = e.target.closest('[data-toggle-sanskrit]');
    if (sanskritBtn) {
      var row = sanskritBtn.closest('.gita-row');
      var box = row && row.querySelector('.gita-sanskrit-box');
      if (box) {
        box.hidden = !box.hidden;
        sanskritBtn.classList.toggle('on', !box.hidden);
      }
      return;
    }

    var starBtn = e.target.closest('[data-star]');
    if (starBtn) {
      var k = starBtn.dataset.star;
      var r = starBtn.closest('.gita-row');
      if (stars[k]) {
        delete stars[k];
        starBtn.classList.remove('on');
        starBtn.innerHTML = '<i class="far fa-bookmark" aria-hidden="true"></i>';
      } else {
        var etEl = r && r.querySelector('.gita-translation');
        stars[k] = { et: etEl ? etEl.textContent : '' };
        starBtn.classList.add('on');
        starBtn.innerHTML = '<i class="fas fa-bookmark" aria-hidden="true"></i>';
      }
      saveJSON(STAR_KEY, stars);
      renderSelects();
      return;
    }

    var jumpBtn = e.target.closest('[data-jump]');
    if (jumpBtn) {
      var parts = jumpBtn.dataset.jump.split('.');
      state.ch = parseInt(parts[0], 10);
      state.v = parseInt(parts[1], 10);
      state.showSaved = false;
      renderChapter(true);
      return;
    }

    var unstarBtn = e.target.closest('[data-unstar]');
    if (unstarBtn) {
      delete stars[unstarBtn.dataset.unstar];
      saveJSON(STAR_KEY, stars);
      renderChapter(false);
    }
  });

  window.addEventListener('hashchange', function () {
    var h = parseHash();
    if (h && (h.ch !== state.ch || h.v !== state.v)) {
      state.ch = h.ch;
      state.v = h.v;
      state.showSaved = false;
      renderChapter(true);
    }
  });

  renderChapter(state.v > 1);
})();
