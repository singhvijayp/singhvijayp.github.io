(function () {
  'use strict';

  var canvasEl = document.getElementById('dbs-canvas');
  var svgEl = document.getElementById('dbs-svg');
  var entitiesEl = document.getElementById('dbs-entities');
  var editorEl = document.getElementById('dbs-table-editor');
  var relFormEl = document.getElementById('dbs-rel-form');
  var relListEl = document.getElementById('dbs-rel-list');
  var relCountEl = document.getElementById('dbs-rel-count');
  var sqlOutEl = document.getElementById('dbs-sql-out');
  var addTableBtn = document.getElementById('dbs-add-table');
  var ecomBtn = document.getElementById('dbs-preset-ecom');
  var blogBtn = document.getElementById('dbs-preset-blog');
  var clearBtn = document.getElementById('dbs-clear');
  var copyBtn = document.getElementById('dbs-copy-sql');
  var dlBtn = document.getElementById('dbs-dl-sql');
  if (!canvasEl || !entitiesEl || !sqlOutEl) return;

  var STORE_KEY = 'db-studio-v1';
  var TYPES = ['INT', 'BIGINT', 'VARCHAR(255)', 'TEXT', 'DECIMAL(10,2)', 'BOOLEAN', 'TIMESTAMP', 'UUID'];

  function presetEcom() {
    return {
      selected: 'users',
      tables: [
        {
          id: 'users', name: 'users', x: 32, y: 36,
          cols: [
            { name: 'id', type: 'INT', pk: true, nn: true, uq: true },
            { name: 'name', type: 'VARCHAR(255)', pk: false, nn: true, uq: false },
            { name: 'email', type: 'VARCHAR(255)', pk: false, nn: true, uq: true },
            { name: 'created_at', type: 'TIMESTAMP', pk: false, nn: true, uq: false }
          ]
        },
        {
          id: 'orders', name: 'orders', x: 330, y: 36,
          cols: [
            { name: 'id', type: 'INT', pk: true, nn: true, uq: true },
            { name: 'user_id', type: 'INT', pk: false, nn: true, uq: false },
            { name: 'total', type: 'DECIMAL(10,2)', pk: false, nn: true, uq: false },
            { name: 'status', type: 'VARCHAR(255)', pk: false, nn: true, uq: false }
          ]
        },
        {
          id: 'products', name: 'products', x: 32, y: 270,
          cols: [
            { name: 'id', type: 'INT', pk: true, nn: true, uq: true },
            { name: 'title', type: 'VARCHAR(255)', pk: false, nn: true, uq: false },
            { name: 'price', type: 'DECIMAL(10,2)', pk: false, nn: true, uq: false }
          ]
        },
        {
          id: 'order_items', name: 'order_items', x: 330, y: 270,
          cols: [
            { name: 'id', type: 'INT', pk: true, nn: true, uq: true },
            { name: 'order_id', type: 'INT', pk: false, nn: true, uq: false },
            { name: 'product_id', type: 'INT', pk: false, nn: true, uq: false },
            { name: 'qty', type: 'INT', pk: false, nn: true, uq: false }
          ]
        }
      ],
      relations: [
        { fromTable: 'orders', fromCol: 'user_id', toTable: 'users', toCol: 'id', kind: '1:N' },
        { fromTable: 'order_items', fromCol: 'order_id', toTable: 'orders', toCol: 'id', kind: '1:N' },
        { fromTable: 'order_items', fromCol: 'product_id', toTable: 'products', toCol: 'id', kind: '1:N' }
      ]
    };
  }

  function presetBlog() {
    return {
      selected: 'authors',
      tables: [
        {
          id: 'authors', name: 'authors', x: 40, y: 40,
          cols: [
            { name: 'id', type: 'INT', pk: true, nn: true, uq: true },
            { name: 'username', type: 'VARCHAR(255)', pk: false, nn: true, uq: true },
            { name: 'bio', type: 'TEXT', pk: false, nn: false, uq: false }
          ]
        },
        {
          id: 'posts', name: 'posts', x: 340, y: 40,
          cols: [
            { name: 'id', type: 'INT', pk: true, nn: true, uq: true },
            { name: 'author_id', type: 'INT', pk: false, nn: true, uq: false },
            { name: 'title', type: 'VARCHAR(255)', pk: false, nn: true, uq: false },
            { name: 'published', type: 'BOOLEAN', pk: false, nn: true, uq: false }
          ]
        },
        {
          id: 'comments', name: 'comments', x: 340, y: 270,
          cols: [
            { name: 'id', type: 'INT', pk: true, nn: true, uq: true },
            { name: 'post_id', type: 'INT', pk: false, nn: true, uq: false },
            { name: 'body', type: 'TEXT', pk: false, nn: true, uq: false }
          ]
        }
      ],
      relations: [
        { fromTable: 'posts', fromCol: 'author_id', toTable: 'authors', toCol: 'id', kind: '1:N' },
        { fromTable: 'comments', fromCol: 'post_id', toTable: 'posts', toCol: 'id', kind: '1:N' }
      ]
    };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        var p = JSON.parse(raw);
        if (p && Array.isArray(p.tables)) return p;
      }
    } catch (_) {}
    return presetEcom();
  }

  function saveState() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (_) {}
  }

  var state = loadState();

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m];
    });
  }

  function getTable(id) {
    return state.tables.find(function (t) { return t.id === id; });
  }

  function renderEntities() {
    entitiesEl.innerHTML = state.tables.map(function (t) {
      var isSel = t.id === state.selected;
      return '<div class="dbs-entity' + (isSel ? ' sel' : '') + '" data-id="' + esc(t.id) +
        '" style="left:' + t.x + 'px;top:' + t.y + 'px;">' +
        '<div class="dbs-entity-head" data-drag="' + esc(t.id) + '">' +
          '<span>' + esc(t.name) + '</span>' +
          '<small>' + t.cols.length + ' cols</small>' +
        '</div>' +
        '<div class="dbs-entity-cols">' +
          t.cols.map(function (c) {
            return '<div class="dbs-entity-col">' +
              '<span class="dbs-col-name">' +
                (c.pk ? '<em class="dbs-pk">PK</em> ' : '') +
                esc(c.name) +
              '</span>' +
              '<span class="dbs-col-type">' + esc(c.type) + '</span>' +
            '</div>';
          }).join('') +
        '</div>' +
      '</div>';
    }).join('');
    renderRelationsSVG();
  }

  function renderRelationsSVG() {
    var canvasRect = canvasEl.getBoundingClientRect();
    svgEl.setAttribute('width', canvasEl.scrollWidth);
    svgEl.setAttribute('height', canvasEl.scrollHeight);

    var paths = state.relations.map(function (rel) {
      var fromEl = entitiesEl.querySelector('[data-id="' + rel.fromTable + '"]');
      var toEl = entitiesEl.querySelector('[data-id="' + rel.toTable + '"]');
      if (!fromEl || !toEl) return '';

      var fr = fromEl.getBoundingClientRect();
      var tr = toEl.getBoundingClientRect();
      var fx = fr.left - canvasRect.left + canvasEl.scrollLeft;
      var fy = fr.top - canvasRect.top + canvasEl.scrollTop + fr.height / 2;
      var tx = tr.left - canvasRect.left + canvasEl.scrollLeft;
      var ty = tr.top - canvasRect.top + canvasEl.scrollTop + tr.height / 2;

      var x1, x2;
      if (fx + fr.width < tx) {
        x1 = fx + fr.width;
        x2 = tx;
      } else if (tx + tr.width < fx) {
        x1 = fx;
        x2 = tx + tr.width;
      } else {
        x1 = fx + fr.width;
        x2 = tx + tr.width;
      }
      var dx = Math.max(40, Math.abs(x2 - x1) * 0.5);
      var c1x = (x1 <= x2 || (fx + fr.width >= tx && tx + tr.width >= fx)) ? x1 + dx : x1 - dx;
      var c2x = (x1 <= x2) ? x2 - dx : x2 + dx;
      if (fx + fr.width >= tx && tx + tr.width >= fx) c2x = x2 + dx;

      var mx = (x1 + x2) / 2;
      var my = (fy + ty) / 2;

      return '<path class="dbs-line" d="M ' + x1 + ' ' + fy + ' C ' + c1x + ' ' + fy + ', ' + c2x + ' ' + ty + ', ' + x2 + ' ' + ty + '"/>' +
        '<circle class="dbs-dot" cx="' + x1 + '" cy="' + fy + '" r="3.5"/>' +
        '<circle class="dbs-dot" cx="' + x2 + '" cy="' + ty + '" r="3.5"/>' +
        '<rect class="dbs-rel-pill" x="' + (mx - 15) + '" y="' + (my - 10) + '" width="30" height="18" rx="6"/>' +
        '<text class="dbs-rel-txt" x="' + mx + '" y="' + (my + 3) + '" text-anchor="middle">' + esc(rel.kind || '1:N') + '</text>';
    }).join('');

    svgEl.innerHTML = paths;
  }

  function renderEditor() {
    var t = getTable(state.selected);
    if (!t) {
      editorEl.innerHTML = '<div class="dbs-panel-head"><span>table editor</span></div><p class="sql-msg">click a table on the canvas or create a new one.</p>';
      return;
    }

    editorEl.innerHTML =
      '<div class="dbs-panel-head"><span>table editor</span><button type="button" class="sql-mini-btn dbs-del" id="dbs-del-table">delete</button></div>' +
      '<div class="dbs-field">' +
        '<label>table name</label>' +
        '<input type="text" id="dbs-tname" value="' + esc(t.name) + '" spellcheck="false">' +
      '</div>' +
      '<div class="dbs-cols-editor">' +
        t.cols.map(function (c, i) {
          return '<div class="dbs-col-row" data-col-idx="' + i + '">' +
            '<input type="text" class="dbs-cname" value="' + esc(c.name) + '" placeholder="column" spellcheck="false">' +
            '<select class="dbs-ctype">' +
              TYPES.map(function (tp) {
                return '<option value="' + tp + '"' + (c.type === tp ? ' selected' : '') + '>' + tp + '</option>';
              }).join('') +
            '</select>' +
            '<button type="button" class="dbs-flag' + (c.pk ? ' on' : '') + '" data-flag="pk" title="Primary Key">PK</button>' +
            '<button type="button" class="dbs-flag' + (c.nn ? ' on' : '') + '" data-flag="nn" title="Not Null">NN</button>' +
            '<button type="button" class="dbs-flag' + (c.uq ? ' on' : '') + '" data-flag="uq" title="Unique">UQ</button>' +
            '<button type="button" class="dbs-col-del" data-del-col="' + i + '" title="Remove column">✕</button>' +
          '</div>';
        }).join('') +
      '</div>' +
      '<button type="button" class="sql-mini-btn dbs-add-col" id="dbs-add-col">+ add column</button>';
  }

  function renderRelationsPanel() {
    relCountEl.textContent = String(state.relations.length);
    if (state.tables.length < 2) {
      relFormEl.innerHTML = '<p class="sql-msg">add at least 2 tables to define a relationship.</p>';
    } else {
      var opts = [];
      state.tables.forEach(function (t) {
        t.cols.forEach(function (c) {
          opts.push(t.id + '.' + c.name);
        });
      });
      relFormEl.innerHTML =
        '<div class="dbs-rel-grid">' +
          '<select id="dbs-rel-from" aria-label="Foreign key column">' +
            opts.map(function (o) {
              var p = o.split('.');
              var tbl = getTable(p[0]);
              return '<option value="' + esc(o) + '">' + esc((tbl ? tbl.name : p[0]) + '.' + p[1]) + '</option>';
            }).join('') +
          '</select>' +
          '<span class="dbs-arrow">→</span>' +
          '<select id="dbs-rel-to" aria-label="Referenced column">' +
            opts.map(function (o) {
              var p = o.split('.');
              var tbl = getTable(p[0]);
              return '<option value="' + esc(o) + '">' + esc((tbl ? tbl.name : p[0]) + '.' + p[1]) + '</option>';
            }).join('') +
          '</select>' +
        '</div>' +
        '<div class="dbs-rel-actions">' +
          '<select id="dbs-rel-kind" aria-label="Cardinality"><option value="1:N">1:N</option><option value="1:1">1:1</option></select>' +
          '<button type="button" class="sql-mini-btn" id="dbs-add-rel">+ link</button>' +
        '</div>';
    }

    relListEl.innerHTML = state.relations.map(function (r, idx) {
      var ft = getTable(r.fromTable);
      var tt = getTable(r.toTable);
      return '<div class="dbs-rel-item">' +
        '<span>' + esc((ft ? ft.name : r.fromTable) + '.' + r.fromCol) + ' → ' + esc((tt ? tt.name : r.toTable) + '.' + r.toCol) + ' <em>' + esc(r.kind) + '</em></span>' +
        '<button type="button" class="dbs-col-del" data-del-rel="' + idx + '" title="Remove relation">✕</button>' +
      '</div>';
    }).join('');
  }

  function generateSQL() {
    var sql = state.tables.map(function (t) {
      var lines = t.cols.map(function (c) {
        var parts = ['  ' + c.name + ' ' + c.type];
        if (c.pk) parts.push('PRIMARY KEY');
        if (c.nn && !c.pk) parts.push('NOT NULL');
        if (c.uq && !c.pk) parts.push('UNIQUE');
        return parts.join(' ');
      });
      state.relations.filter(function (r) { return r.fromTable === t.id; }).forEach(function (r) {
        var target = getTable(r.toTable);
        if (target) {
          lines.push('  FOREIGN KEY (' + r.fromCol + ') REFERENCES ' + target.name + '(' + r.toCol + ')');
        }
      });
      return 'CREATE TABLE ' + t.name + ' (\n' + lines.join(',\n') + '\n);';
    }).join('\n\n');

    sqlOutEl.textContent = sql || '-- add a table to generate SQL';
  }

  function renderAll() {
    saveState();
    renderEntities();
    renderEditor();
    renderRelationsPanel();
    generateSQL();
  }

  /* ---------------------------------------------------------------
     Dragging Entities on Canvas
  ---------------------------------------------------------------- */
  var drag = null;
  entitiesEl.addEventListener('pointerdown', function (e) {
    var card = e.target.closest('.dbs-entity');
    if (!card) return;
    var id = card.dataset.id;
    if (state.selected !== id) {
      state.selected = id;
      entitiesEl.querySelectorAll('.dbs-entity').forEach(function (el) {
        el.classList.toggle('sel', el.dataset.id === id);
      });
      renderEditor();
    }
    var head = e.target.closest('[data-drag]');
    if (!head) return;
    var tbl = getTable(id);
    if (!tbl) return;
    drag = { id: id, startX: e.clientX, startY: e.clientY, origX: tbl.x, origY: tbl.y, el: card };
    head.setPointerCapture(e.pointerId);
  });

  entitiesEl.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var tbl = getTable(drag.id);
    if (!tbl) return;
    tbl.x = Math.max(8, drag.origX + (e.clientX - drag.startX));
    tbl.y = Math.max(8, drag.origY + (e.clientY - drag.startY));
    drag.el.style.left = tbl.x + 'px';
    drag.el.style.top = tbl.y + 'px';
    renderRelationsSVG();
  });

  entitiesEl.addEventListener('pointerup', function () {
    if (drag) {
      drag = null;
      saveState();
    }
  });

  /* ---------------------------------------------------------------
     Inspector & Toolbar Events
  ---------------------------------------------------------------- */
  editorEl.addEventListener('input', function (e) {
    var t = getTable(state.selected);
    if (!t) return;
    if (e.target.id === 'dbs-tname') {
      t.name = e.target.value.trim() || 'untitled';
      var card = entitiesEl.querySelector('[data-id="' + t.id + '"] .dbs-entity-head span');
      if (card) card.textContent = t.name;
      renderRelationsPanel();
      generateSQL();
      saveState();
      return;
    }
    var row = e.target.closest('.dbs-col-row');
    if (row) {
      var idx = parseInt(row.dataset.colIdx, 10);
      var col = t.cols[idx];
      if (!col) return;
      if (e.target.classList.contains('dbs-cname')) col.name = e.target.value.trim() || 'col';
      if (e.target.classList.contains('dbs-ctype')) col.type = e.target.value;
      renderEntities();
      renderRelationsPanel();
      generateSQL();
      saveState();
    }
  });

  editorEl.addEventListener('click', function (e) {
    var t = getTable(state.selected);
    if (!t) return;
    if (e.target.id === 'dbs-add-col') {
      t.cols.push({ name: 'col_' + (t.cols.length + 1), type: 'VARCHAR(255)', pk: false, nn: false, uq: false });
      renderAll();
      return;
    }
    if (e.target.id === 'dbs-del-table') {
      state.tables = state.tables.filter(function (x) { return x.id !== t.id; });
      state.relations = state.relations.filter(function (r) { return r.fromTable !== t.id && r.toTable !== t.id; });
      state.selected = state.tables[0] ? state.tables[0].id : null;
      renderAll();
      return;
    }
    var delCol = e.target.closest('[data-del-col]');
    if (delCol) {
      t.cols.splice(parseInt(delCol.dataset.delCol, 10), 1);
      renderAll();
      return;
    }
    var flag = e.target.closest('[data-flag]');
    if (flag) {
      var row = flag.closest('.dbs-col-row');
      var col = t.cols[parseInt(row.dataset.colIdx, 10)];
      if (col) {
        var f = flag.dataset.flag;
        col[f] = !col[f];
        renderAll();
      }
    }
  });

  relFormEl.addEventListener('click', function (e) {
    if (e.target.id !== 'dbs-add-rel') return;
    var fromVal = document.getElementById('dbs-rel-from').value.split('.');
    var toVal = document.getElementById('dbs-rel-to').value.split('.');
    var kind = document.getElementById('dbs-rel-kind').value;
    if (fromVal[0] === toVal[0]) return;
    state.relations.push({
      fromTable: fromVal[0], fromCol: fromVal[1],
      toTable: toVal[0], toCol: toVal[1],
      kind: kind
    });
    renderAll();
  });

  relListEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-del-rel]');
    if (!b) return;
    state.relations.splice(parseInt(b.dataset.delRel, 10), 1);
    renderAll();
  });

  addTableBtn.addEventListener('click', function () {
    var n = state.tables.length + 1;
    var id = 'tbl_' + Date.now().toString(36);
    state.tables.push({
      id: id,
      name: 'table_' + n,
      x: 40 + (n % 3) * 180,
      y: 40 + Math.floor(n / 3) * 140,
      cols: [{ name: 'id', type: 'INT', pk: true, nn: true, uq: true }]
    });
    state.selected = id;
    renderAll();
  });

  ecomBtn.addEventListener('click', function () { state = presetEcom(); renderAll(); });
  blogBtn.addEventListener('click', function () { state = presetBlog(); renderAll(); });
  clearBtn.addEventListener('click', function () { state = { selected: null, tables: [], relations: [] }; renderAll(); });

  copyBtn.addEventListener('click', function () {
    var txt = sqlOutEl.textContent;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () {
        copyBtn.textContent = 'copied';
        setTimeout(function () { copyBtn.textContent = 'copy'; }, 1200);
      });
    }
  });

  dlBtn.addEventListener('click', function () {
    var blob = new Blob([sqlOutEl.textContent], { type: 'text/sql' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'schema.sql';
    a.click();
    URL.revokeObjectURL(a.href);
  });

  window.addEventListener('resize', renderRelationsSVG);
  renderAll();
})();
