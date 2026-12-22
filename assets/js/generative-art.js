(function () {
  'use strict';

  var canvas = document.getElementById('art-canvas');
  var modesEl = document.getElementById('art-modes');
  var paletteEl = document.getElementById('art-palette');
  var bgEl = document.getElementById('art-bg');
  var densityEl = document.getElementById('art-density');
  var scaleEl = document.getElementById('art-scale');
  var strokeEl = document.getElementById('art-stroke');
  var symEl = document.getElementById('art-symmetry');
  var seedBadge = document.getElementById('art-seed-badge');
  var randomBtn = document.getElementById('art-random');
  var pngBtn = document.getElementById('art-export-png');
  var svgBtn = document.getElementById('art-export-svg');
  if (!canvas || !modesEl) return;

  var ctx = canvas.getContext('2d');
  var SIZE = 1200;

  var PALETTES = {
    plum: ['#a26d9c', '#d8b4fe', '#f472b6', '#818cf8', '#e4e4e7'],
    twilight: ['#38bdf8', '#818cf8', '#a855f7', '#2dd4bf', '#e2e8f0'],
    solar: ['#fbbf24', '#fb7185', '#f97316', '#fde047', '#f5f5f4'],
    mint: ['#4ade80', '#2dd4bf', '#22d3ee', '#a3e635', '#ecfdf5'],
    mono: ['#ffffff', '#d4d4d8', '#a1a1aa', '#71717a', '#52525b']
  };

  var BGS = {
    dark: '#08080a',
    paper: '#f6f2e9',
    navy: '#0b1120'
  };

  var state = {
    mode: 'flow',
    palette: 'plum',
    bg: 'dark',
    density: 60,
    scale: 50,
    stroke: 1.6,
    symmetry: 1,
    seed: 1042
  };

  // Deterministic PRNG (Mulberry32)
  function makeRng(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var lastShapes = [];

  function generateShapes() {
    var rng = makeRng(state.seed);
    var colors = PALETTES[state.palette];
    var shapes = [];
    var freq = 0.002 + (state.scale / 100) * 0.008;
    var p1 = rng() * Math.PI * 2;
    var p2 = rng() * Math.PI * 2;

    if (state.mode === 'flow') {
      var lines = state.density * 3;
      var steps = 45 + Math.round(state.scale * 0.6);
      for (var i = 0; i < lines; i++) {
        var x = rng() * SIZE;
        var y = rng() * SIZE;
        var pts = [[x, y]];
        for (var s = 0; s < steps; s++) {
          var angle = Math.sin(x * freq + p1) * Math.cos(y * freq + p2) * Math.PI * 2 +
                      Math.sin((x + y) * freq * 0.5) * 1.4;
          x += Math.cos(angle) * 9;
          y += Math.sin(angle) * 9;
          if (x < -40 || x > SIZE + 40 || y < -40 || y > SIZE + 40) break;
          pts.push([x, y]);
        }
        if (pts.length > 3) {
          shapes.push({
            type: 'path',
            pts: pts,
            color: colors[Math.floor(rng() * colors.length)],
            alpha: 0.35 + rng() * 0.55,
            width: state.stroke
          });
        }
      }
    } else if (state.mode === 'particles') {
      var count = state.density * 2;
      var nodes = [];
      for (var p = 0; p < count; p++) {
        var rad = 60 + rng() * (SIZE * 0.44);
        var ang = rng() * Math.PI * 2;
        var nx = SIZE / 2 + Math.cos(ang) * rad * (0.7 + rng() * 0.5);
        var ny = SIZE / 2 + Math.sin(ang) * rad * (0.7 + rng() * 0.5);
        var col = colors[Math.floor(rng() * colors.length)];
        nodes.push({ x: nx, y: ny, r: 1.5 + rng() * (state.stroke * 2.5), color: col });
      }
      var maxDist = 70 + state.scale * 1.2;
      for (var a = 0; a < nodes.length; a++) {
        for (var b = a + 1; b < nodes.length; b++) {
          var dx = nodes[a].x - nodes[b].x;
          var dy = nodes[a].y - nodes[b].y;
          var d = Math.hypot(dx, dy);
          if (d < maxDist) {
            shapes.push({
              type: 'line',
              x1: nodes[a].x, y1: nodes[a].y,
              x2: nodes[b].x, y2: nodes[b].y,
              color: nodes[a].color,
              alpha: (1 - d / maxDist) * 0.55,
              width: state.stroke * 0.7
            });
          }
        }
        shapes.push({
          type: 'circle',
          x: nodes[a].x, y: nodes[a].y, r: nodes[a].r,
          color: nodes[a].color,
          alpha: 0.9
        });
      }
    } else if (state.mode === 'geometry') {
      var rings = Math.max(4, Math.round(state.density / 8));
      var sides = 3 + Math.round((state.scale / 100) * 9);
      for (var r = 1; r <= rings; r++) {
        var radius = (r / rings) * (SIZE * 0.44);
        var rot = rng() * Math.PI;
        var colG = colors[r % colors.length];
        var ptsG = [];
        for (var k = 0; k <= sides; k++) {
          var th = rot + (k / sides) * Math.PI * 2;
          ptsG.push([SIZE / 2 + Math.cos(th) * radius, SIZE / 2 + Math.sin(th) * radius]);
        }
        shapes.push({
          type: 'path',
          pts: ptsG,
          color: colG,
          alpha: 0.4 + rng() * 0.5,
          width: state.stroke
        });
        if (r % 2 === 0) {
          shapes.push({
            type: 'ring',
            x: SIZE / 2, y: SIZE / 2, r: radius * 0.86,
            color: colors[(r + 2) % colors.length],
            alpha: 0.25,
            width: state.stroke * 0.75
          });
        }
      }
    } else if (state.mode === 'waves') {
      var waves = Math.max(8, Math.round(state.density * 0.6));
      var amp = 40 + state.scale * 1.4;
      for (var w = 0; w < waves; w++) {
        var yBase = (w / waves) * SIZE;
        var ptsW = [];
        var wFreq = 0.004 + rng() * 0.008;
        var wPhase = rng() * Math.PI * 2;
        for (var xw = 0; xw <= SIZE; xw += 18) {
          var yw = yBase + Math.sin(xw * wFreq + wPhase) * amp * Math.cos(xw * 0.002 + p1);
          ptsW.push([xw, yw]);
        }
        shapes.push({
          type: 'path',
          pts: ptsW,
          color: colors[w % colors.length],
          alpha: 0.3 + rng() * 0.55,
          width: state.stroke
        });
      }
    }

    return shapes;
  }

  function draw() {
    var bgHex = BGS[state.bg];
    if (state.bg === 'paper' && state.palette === 'mono') {
      PALETTES.mono = ['#18181b', '#27272a', '#3f3f46', '#52525b', '#71717a'];
    } else if (state.palette === 'mono') {
      PALETTES.mono = ['#ffffff', '#d4d4d8', '#a1a1aa', '#71717a', '#52525b'];
    }

    lastShapes = generateShapes();
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, SIZE, SIZE);

    var syms = state.symmetry;
    for (var s = 0; s < syms; s++) {
      ctx.save();
      ctx.translate(SIZE / 2, SIZE / 2);
      ctx.rotate((s * Math.PI * 2) / syms);
      ctx.translate(-SIZE / 2, -SIZE / 2);

      lastShapes.forEach(function (sh) {
        ctx.globalAlpha = sh.alpha;
        ctx.strokeStyle = sh.color;
        ctx.fillStyle = sh.color;
        ctx.lineWidth = sh.width || state.stroke;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        if (sh.type === 'path') {
          ctx.beginPath();
          ctx.moveTo(sh.pts[0][0], sh.pts[0][1]);
          for (var i = 1; i < sh.pts.length; i++) ctx.lineTo(sh.pts[i][0], sh.pts[i][1]);
          ctx.stroke();
        } else if (sh.type === 'line') {
          ctx.beginPath();
          ctx.moveTo(sh.x1, sh.y1);
          ctx.lineTo(sh.x2, sh.y2);
          ctx.stroke();
        } else if (sh.type === 'circle') {
          ctx.beginPath();
          ctx.arc(sh.x, sh.y, sh.r, 0, Math.PI * 2);
          ctx.fill();
        } else if (sh.type === 'ring') {
          ctx.beginPath();
          ctx.arc(sh.x, sh.y, sh.r, 0, Math.PI * 2);
          ctx.stroke();
        }
      });
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  function buildSVG() {
    var bgHex = BGS[state.bg];
    var syms = state.symmetry;
    var groups = [];

    for (var s = 0; s < syms; s++) {
      var deg = (s * 360) / syms;
      var elems = lastShapes.map(function (sh) {
        if (sh.type === 'path') {
          var d = 'M ' + sh.pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' L ');
          return '<path d="' + d + '" fill="none" stroke="' + sh.color + '" stroke-opacity="' + sh.alpha.toFixed(2) + '" stroke-width="' + (sh.width || state.stroke) + '" stroke-linecap="round" stroke-linejoin="round"/>';
        }
        if (sh.type === 'line') {
          return '<line x1="' + sh.x1.toFixed(1) + '" y1="' + sh.y1.toFixed(1) + '" x2="' + sh.x2.toFixed(1) + '" y2="' + sh.y2.toFixed(1) + '" stroke="' + sh.color + '" stroke-opacity="' + sh.alpha.toFixed(2) + '" stroke-width="' + sh.width + '"/>';
        }
        if (sh.type === 'circle') {
          return '<circle cx="' + sh.x.toFixed(1) + '" cy="' + sh.y.toFixed(1) + '" r="' + sh.r.toFixed(1) + '" fill="' + sh.color + '" fill-opacity="' + sh.alpha.toFixed(2) + '"/>';
        }
        if (sh.type === 'ring') {
          return '<circle cx="' + sh.x.toFixed(1) + '" cy="' + sh.y.toFixed(1) + '" r="' + sh.r.toFixed(1) + '" fill="none" stroke="' + sh.color + '" stroke-opacity="' + sh.alpha.toFixed(2) + '" stroke-width="' + sh.width + '"/>';
        }
        return '';
      }).join('');
      groups.push('<g transform="rotate(' + deg + ' ' + (SIZE / 2) + ' ' + (SIZE / 2) + ')">' + elems + '</g>');
    }

    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + SIZE + ' ' + SIZE + '" width="' + SIZE + '" height="' + SIZE + '">' +
      '<rect width="100%" height="100%" fill="' + bgHex + '"/>' +
      groups.join('') +
    '</svg>';
  }

  function syncLabels() {
    document.getElementById('art-density-val').textContent = state.density;
    document.getElementById('art-scale-val').textContent = state.scale;
    document.getElementById('art-stroke-val').textContent = state.stroke;
    document.getElementById('art-symmetry-val').textContent = state.symmetry + 'x';
    seedBadge.textContent = '#' + state.seed;
  }

  modesEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-mode]');
    if (!b) return;
    state.mode = b.dataset.mode;
    modesEl.querySelectorAll('.art-mode-btn').forEach(function (x) {
      x.classList.toggle('on', x === b);
    });
    draw();
  });

  paletteEl.addEventListener('change', function () { state.palette = paletteEl.value; draw(); });
  bgEl.addEventListener('change', function () { state.bg = bgEl.value; draw(); });
  densityEl.addEventListener('input', function () { state.density = parseInt(densityEl.value, 10); syncLabels(); draw(); });
  scaleEl.addEventListener('input', function () { state.scale = parseInt(scaleEl.value, 10); syncLabels(); draw(); });
  strokeEl.addEventListener('input', function () { state.stroke = parseFloat(strokeEl.value); syncLabels(); draw(); });
  symEl.addEventListener('input', function () { state.symmetry = parseInt(symEl.value, 10); syncLabels(); draw(); });

  randomBtn.addEventListener('click', function () {
    state.seed = Math.floor(1000 + Math.random() * 9000);
    syncLabels();
    draw();
  });

  pngBtn.addEventListener('click', function () {
    var a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'art-' + state.mode + '-' + state.seed + '.png';
    a.click();
  });

  svgBtn.addEventListener('click', function () {
    var blob = new Blob([buildSVG()], { type: 'image/svg+xml' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'art-' + state.mode + '-' + state.seed + '.svg';
    a.click();
    URL.revokeObjectURL(a.href);
  });

  syncLabels();
  draw();
})();
