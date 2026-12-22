(function () {
  'use strict';

  var selA = document.getElementById('apex-sel-a');
  var selB = document.getElementById('apex-sel-b');
  var filterBarEl = document.getElementById('apex-filter-bar');
  var spotlightsEl = document.getElementById('apex-spotlights');
  var specsEl = document.getElementById('apex-specs');
  var dynoCanvas = document.getElementById('apex-dyno');
  var dynoReadout = document.getElementById('apex-dyno-readout');
  var engTabsEl = document.getElementById('apex-engine-tabs');
  var engInfoEl = document.getElementById('apex-engine-info');
  var finalEl = document.getElementById('apex-final');
  var tireEl = document.getElementById('apex-tire');
  var rpmEl = document.getElementById('apex-rpm');
  var gearSpeedsEl = document.getElementById('apex-gear-speeds');
  var gearSummaryEl = document.getElementById('apex-gear-summary');
  var gearCanvas = document.getElementById('apex-gear-chart');
  if (!selA || !dynoCanvas || !gearCanvas || !window.APEX_VEHICLES) return;

  var VEHICLES = window.APEX_VEHICLES;

  var ENGINES = [
    {
      id: 'flat6', name: 'Flat-6 (Boxer)',
      balance: 'Inherently balanced primary & secondary forces',
      character: 'Low center of gravity, razor-sharp throttle response, screaming high-RPM powerband.',
      example: 'Porsche 911 GT3 RS'
    },
    {
      id: 'i4', name: 'Inline-4',
      balance: 'Primary balanced; slight secondary vibration at high displacement',
      character: 'Compact, light, and versatile—either torquey commuter or 14,000 RPM sportbike screamer.',
      example: 'MX-5 Miata · Ninja ZX-6R'
    },
    {
      id: 'v4', name: '90° V4',
      balance: 'Excellent primary balance with compact longitudinal packaging',
      character: 'MotoGP-derived layout blending twin-cylinder mid-range punch with inline-4 top-end rush.',
      example: 'Ducati Panigale V4'
    },
    {
      id: 'i3', name: 'Crossplane Inline-3',
      balance: 'Uneven 120° firing interval with balance shaft',
      character: 'Broad, linear torque delivery right off idle with a signature growl.',
      example: 'Yamaha MT-09'
    },
    {
      id: 'v6tt', name: 'Twin-Turbo V6',
      balance: 'Compact 60° bank with forced-induction torque plateau',
      character: 'Massive mid-range torque plateau thanks to twin turbos spooling early.',
      example: 'Nissan GT-R R35'
    },
    {
      id: 'ptwin', name: '270° Parallel-Twin',
      balance: 'Mimics 90° V-twin firing cadence',
      character: 'Relaxed, tractable low-end pull and classic mechanical character.',
      example: 'Interceptor 650'
    }
  ];

  var state = {
    group: 'all',
    a: 'gt3rs',
    b: '458',
    engine: 'flat6',
    finalDrive: 3.97,
    tireMm: 690,
    rpm: 5500,
    hoverRpm: null
  };

  var imgCache = {};
  try { imgCache = JSON.parse(localStorage.getItem('apex-car-imgs-v1') || '{}'); } catch (_) {}

  function getV(id) {
    return VEHICLES.find(function (v) { return v.id === id; }) || VEHICLES[0];
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m];
    });
  }

  // Smooth realistic torque/power curve model: Nm(rpm) & HP(rpm) = Nm * rpm / 7127
  function sampleCurve(v, rpm) {
    if (rpm > v.redline) return { nm: 0, hp: 0 };
    var t = rpm / v.redline;
    var peakT = v.nmRpm / v.redline;
    var shape;
    if (t <= peakT) {
      var u = t / peakT;
      shape = 0.58 + 0.42 * Math.sin(u * Math.PI * 0.5);
    } else {
      var d = (t - peakT) / (1 - peakT);
      shape = 1 - 0.24 * Math.pow(d, 1.7);
    }
    var nm = Math.round(v.nm * shape);
    var hp = Math.round((nm * rpm) / 7127);
    return { nm: nm, hp: Math.min(hp, Math.round(v.hp * 1.03)) };
  }

  function speedAt(rpm, gearRatio, finalDrive, tireMm) {
    var circM = (tireMm / 1000) * Math.PI;
    var wheelRpm = rpm / (gearRatio * finalDrive);
    return (wheelRpm * circM * 60) / 1000;
  }

  function fetchCarPhoto(v, imgEl) {
    if (!imgEl) return;
    if (imgCache[v.id]) {
      imgEl.src = imgCache[v.id];
      imgEl.classList.add('loaded');
      return;
    }
    if (!v.wiki) return;
    fetch('https://en.wikipedia.org/api/rest_v1/page/summary/' + v.wiki)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        var src = data && ((data.thumbnail && data.thumbnail.source) || (data.originalimage && data.originalimage.source));
        if (src) {
          imgCache[v.id] = src;
          try { localStorage.setItem('apex-car-imgs-v1', JSON.stringify(imgCache)); } catch (_) {}
          imgEl.src = src;
          imgEl.classList.add('loaded');
        }
      })
      .catch(function () {});
  }

  function renderSpotlights() {
    if (!spotlightsEl) return;
    var va = getV(state.a);
    var vb = getV(state.b);

    function cardHTML(v, side) {
      return '<article class="apex-spotlight apex-spot-' + side + '">' +
        '<div class="apex-spot-media">' +
          '<img id="apex-img-' + side + '" alt="' + esc(v.name) + '" loading="lazy">' +
          '<span class="apex-spot-year">' + v.year + '</span>' +
        '</div>' +
        '<div class="apex-spot-body">' +
          '<div class="apex-spot-top">' +
            '<span class="apex-spot-group">' + esc(v.group) + '</span>' +
            '<span class="apex-spot-origin">' + esc(v.origin) + ' · ' + esc(v.drivetrain) + '</span>' +
          '</div>' +
          '<h3>' + esc(v.name) + '</h3>' +
          '<p class="apex-spot-about">' + esc(v.about) + '</p>' +
          '<div class="apex-spot-chips">' +
            '<span>0–100: ' + esc(v.zeroToHundred) + '</span>' +
            '<span>top: ' + esc(v.topSpeed) + '</span>' +
            '<span>' + esc(v.engine) + '</span>' +
          '</div>' +
        '</div>' +
      '</article>';
    }

    spotlightsEl.innerHTML = cardHTML(va, 'a') + cardHTML(vb, 'b');
    fetchCarPhoto(va, document.getElementById('apex-img-a'));
    fetchCarPhoto(vb, document.getElementById('apex-img-b'));
  }

  function populateSelects() {
    var list = VEHICLES.filter(function (v) {
      return state.group === 'all' || v.group === state.group;
    });
    var groups = {};
    list.forEach(function (v) {
      if (!groups[v.group]) groups[v.group] = [];
      groups[v.group].push(v);
    });
    var opts = Object.keys(groups).map(function (gName) {
      return '<optgroup label="' + esc(gName) + ' (' + groups[gName].length + ')">' +
        groups[gName].map(function (v) {
          return '<option value="' + v.id + '">' + esc(v.name) + ' (' + v.year + ') · ' + v.hp + ' hp</option>';
        }).join('') +
      '</optgroup>';
    }).join('');
    selA.innerHTML = opts;
    selB.innerHTML = opts;
    if (!list.some(function (v) { return v.id === state.a; })) state.a = list[0].id;
    if (!list.some(function (v) { return v.id === state.b; })) state.b = (list[1] || list[0]).id;
    selA.value = state.a;
    selB.value = state.b;
  }

  function renderSpecs() {
    var va = getV(state.a);
    var vb = getV(state.b);
    var pwrA = Math.round((va.hp / va.weightKg) * 1000);
    var pwrB = Math.round((vb.hp / vb.weightKg) * 1000);

    specsEl.innerHTML = [
      { label: 'peak power', a: va.hp + ' hp', b: vb.hp + ' hp' },
      { label: 'peak torque', a: va.nm + ' Nm', b: vb.nm + ' Nm' },
      { label: 'power / weight', a: pwrA + ' hp/t', b: pwrB + ' hp/t' },
      { label: 'redline', a: va.redline + ' rpm', b: vb.redline + ' rpm' },
      { label: 'curb weight', a: va.weightKg + ' kg', b: vb.weightKg + ' kg' }
    ].map(function (row) {
      return '<div class="apex-spec-card">' +
        '<div class="apex-spec-label">' + row.label + '</div>' +
        '<div class="apex-spec-vals">' +
          '<span class="apex-val-a">' + row.a + '</span>' +
          '<span class="apex-val-b">' + row.b + '</span>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  function drawDyno() {
    var va = getV(state.a);
    var vb = getV(state.b);
    var ctx = dynoCanvas.getContext('2d');
    var W = dynoCanvas.width;
    var H = dynoCanvas.height;
    var pad = { l: 48, r: 20, t: 20, b: 32 };
    var pw = W - pad.l - pad.r;
    var ph = H - pad.t - pad.b;

    ctx.clearRect(0, 0, W, H);

    var maxRpm = Math.max(va.redline, vb.redline);
    var minRpm = 1500;
    var maxY = Math.max(va.hp, vb.hp, va.nm, vb.nm) * 1.12;

    // Grid
    ctx.strokeStyle = 'rgba(161, 161, 170, 0.16)';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#a1a1aa';
    ctx.font = '11px ui-monospace, monospace';
    for (var g = 0; g <= 4; g++) {
      var gy = pad.t + (g / 4) * ph;
      ctx.beginPath();
      ctx.moveTo(pad.l, gy);
      ctx.lineTo(W - pad.r, gy);
      ctx.stroke();
      ctx.fillText(String(Math.round(maxY * (1 - g / 4))), 6, gy + 4);
    }

    for (var r = 2000; r <= maxRpm; r += 2000) {
      var gx = pad.l + ((r - minRpm) / (maxRpm - minRpm)) * pw;
      ctx.fillText((r / 1000) + 'k', gx - 8, H - 10);
    }

    function plot(v, color, field, dashed) {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.4;
      ctx.setLineDash(dashed ? [6, 5] : []);
      ctx.beginPath();
      var started = false;
      for (var rpm = minRpm; rpm <= v.redline; rpm += 150) {
        var pt = sampleCurve(v, rpm);
        var x = pad.l + ((rpm - minRpm) / (maxRpm - minRpm)) * pw;
        var y = pad.t + ph - (pt[field] / maxY) * ph;
        if (!started) { ctx.moveTo(x, y); started = true; }
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }

    plot(va, '#a26d9c', 'hp', false);
    plot(va, '#a26d9c', 'nm', true);
    plot(vb, '#38bdf8', 'hp', false);
    plot(vb, '#38bdf8', 'nm', true);

    if (state.hoverRpm !== null) {
      var hx = pad.l + ((state.hoverRpm - minRpm) / (maxRpm - minRpm)) * pw;
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(hx, pad.t);
      ctx.lineTo(hx, H - pad.b);
      ctx.stroke();
    }
  }

  function renderEngines() {
    engTabsEl.innerHTML = ENGINES.map(function (e) {
      return '<button type="button" class="art-mode-btn' + (e.id === state.engine ? ' on' : '') +
        '" data-eng="' + e.id + '">' + esc(e.name) + '</button>';
    }).join('');

    var cur = ENGINES.find(function (e) { return e.id === state.engine; }) || ENGINES[0];
    engInfoEl.innerHTML =
      '<div class="apex-eng-block"><strong>balance:</strong> ' + esc(cur.balance) + '</div>' +
      '<div class="apex-eng-block"><strong>character:</strong> ' + esc(cur.character) + '</div>' +
      '<div class="apex-eng-block"><strong>notable example:</strong> ' + esc(cur.example) + '</div>';
  }

  function renderGears() {
    var va = getV(state.a);
    rpmEl.max = String(va.redline);
    if (state.rpm > va.redline) state.rpm = va.redline;
    rpmEl.value = String(state.rpm);

    document.getElementById('apex-final-val').textContent = state.finalDrive.toFixed(2);
    document.getElementById('apex-tire-val').textContent = state.tireMm;
    document.getElementById('apex-rpm-val').textContent = state.rpm;

    var topSpeed = Math.round(speedAt(va.redline, va.gears[va.gears.length - 1], state.finalDrive, state.tireMm));
    gearSummaryEl.textContent = va.name + ' · max gear theoretical: ' + topSpeed + ' km/h';

    gearSpeedsEl.innerHTML = va.gears.map(function (g, i) {
      var spd = Math.round(speedAt(state.rpm, g, state.finalDrive, state.tireMm));
      var maxSpd = Math.round(speedAt(va.redline, g, state.finalDrive, state.tireMm));
      return '<div class="apex-gear-row">' +
        '<span>G' + (i + 1) + ' (' + g.toFixed(2) + ')</span>' +
        '<strong>' + spd + ' km/h</strong>' +
        '<small>redline ' + maxSpd + '</small>' +
      '</div>';
    }).join('');

    var ctx = gearCanvas.getContext('2d');
    var W = gearCanvas.width;
    var H = gearCanvas.height;
    var pad = { l: 48, r: 20, t: 18, b: 30 };
    var pw = W - pad.l - pad.r;
    var ph = H - pad.t - pad.b;

    ctx.clearRect(0, 0, W, H);
    var maxSpdY = Math.max(180, topSpeed * 1.1);

    ctx.strokeStyle = 'rgba(161, 161, 170, 0.16)';
    ctx.fillStyle = '#a1a1aa';
    ctx.font = '11px ui-monospace, monospace';
    for (var g = 0; g <= 4; g++) {
      var gy = pad.t + (g / 4) * ph;
      ctx.beginPath();
      ctx.moveTo(pad.l, gy);
      ctx.lineTo(W - pad.r, gy);
      ctx.stroke();
      ctx.fillText(Math.round(maxSpdY * (1 - g / 4)) + '', 6, gy + 4);
    }

    var colors = ['#a26d9c', '#c084fc', '#38bdf8', '#2dd4bf', '#4ade80', '#fbbf24'];
    va.gears.forEach(function (gr, idx) {
      ctx.strokeStyle = colors[idx % colors.length];
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      var x1 = pad.l;
      var y1 = pad.t + ph - (speedAt(1500, gr, state.finalDrive, state.tireMm) / maxSpdY) * ph;
      var x2 = W - pad.r;
      var y2 = pad.t + ph - (speedAt(va.redline, gr, state.finalDrive, state.tireMm) / maxSpdY) * ph;
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.fillStyle = colors[idx % colors.length];
      ctx.fillText('G' + (idx + 1), x2 - 22, Math.max(14, y2 - 6));
    });

    var rx = pad.l + ((state.rpm - 1500) / (va.redline - 1500)) * pw;
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(rx, pad.t);
    ctx.lineTo(rx, H - pad.b);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function syncGearDefaultsFromA() {
    var va = getV(state.a);
    state.finalDrive = va.finalDrive;
    state.tireMm = va.tireMm;
    state.rpm = Math.round(va.redline * 0.65);
    finalEl.value = String(state.finalDrive);
    tireEl.value = String(state.tireMm);
  }

  if (filterBarEl) {
    filterBarEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-group]');
      if (!b) return;
      state.group = b.dataset.group;
      filterBarEl.querySelectorAll('.art-mode-btn').forEach(function (x) {
        x.classList.toggle('on', x === b);
      });
      populateSelects();
      syncGearDefaultsFromA();
      renderSpotlights();
      renderSpecs();
      drawDyno();
      renderGears();
    });
  }

  selA.addEventListener('change', function () {
    state.a = selA.value;
    syncGearDefaultsFromA();
    renderSpotlights();
    renderSpecs();
    drawDyno();
    renderGears();
  });

  selB.addEventListener('change', function () {
    state.b = selB.value;
    renderSpotlights();
    renderSpecs();
    drawDyno();
  });

  dynoCanvas.addEventListener('mousemove', function (e) {
    var rect = dynoCanvas.getBoundingClientRect();
    var padL = 48 * (rect.width / dynoCanvas.width);
    var padR = 20 * (rect.width / dynoCanvas.width);
    var rel = (e.clientX - rect.left - padL) / (rect.width - padL - padR);
    if (rel < 0 || rel > 1) return;
    var va = getV(state.a);
    var vb = getV(state.b);
    var maxRpm = Math.max(va.redline, vb.redline);
    var rpm = Math.round((1500 + rel * (maxRpm - 1500)) / 50) * 50;
    state.hoverRpm = rpm;
    var ca = sampleCurve(va, rpm);
    var cb = sampleCurve(vb, rpm);
    dynoReadout.textContent = rpm + ' rpm · A: ' + ca.hp + ' hp / ' + ca.nm + ' Nm · B: ' + cb.hp + ' hp / ' + cb.nm + ' Nm';
    drawDyno();
  });

  dynoCanvas.addEventListener('mouseleave', function () {
    state.hoverRpm = null;
    drawDyno();
  });

  engTabsEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-eng]');
    if (!b) return;
    state.engine = b.dataset.eng;
    renderEngines();
  });

  finalEl.addEventListener('input', function () { state.finalDrive = parseFloat(finalEl.value); renderGears(); });
  tireEl.addEventListener('input', function () { state.tireMm = parseInt(tireEl.value, 10); renderGears(); });
  rpmEl.addEventListener('input', function () { state.rpm = parseInt(rpmEl.value, 10); renderGears(); });

  populateSelects();
  syncGearDefaultsFromA();
  renderSpotlights();
  renderSpecs();
  drawDyno();
  renderEngines();
  renderGears();
})();
