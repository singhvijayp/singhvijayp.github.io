(function () {
  'use strict';

  var lessonsEl = document.getElementById('sql-lessons');
  var progressEl = document.getElementById('sql-lesson-progress');
  var schemaEl = document.getElementById('sql-schema');
  var bannerEl = document.getElementById('sql-lesson-banner');
  var inputEl = document.getElementById('sql-input');
  var runBtn = document.getElementById('sql-run');
  var loadBtn = document.getElementById('sql-load-example');
  var resetBtn = document.getElementById('sql-reset-db');
  var outputEl = document.getElementById('sql-output');
  var metaEl = document.getElementById('sql-meta');
  if (!lessonsEl || !inputEl || !outputEl) return;

  /* ---------------------------------------------------------------
     Sample Relational Database
  ---------------------------------------------------------------- */
  function createInitialDB() {
    return {
      users: {
        cols: ['id', 'name', 'email', 'city', 'tier', 'created_at'],
        rows: [
          { id: 1, name: 'Aarav', email: 'aarav@mail.com', city: 'Mumbai', tier: 'pro', created_at: '2025-01-12' },
          { id: 2, name: 'Diya', email: 'diya@mail.com', city: 'Bengaluru', tier: 'free', created_at: '2025-02-04' },
          { id: 3, name: 'Kabir', email: 'kabir@mail.com', city: 'Delhi', tier: 'pro', created_at: '2025-02-19' },
          { id: 4, name: 'Meera', email: 'meera@mail.com', city: 'Pune', tier: 'enterprise', created_at: '2025-03-01' },
          { id: 5, name: 'Rohan', email: null, city: 'Bengaluru', tier: 'free', created_at: '2025-03-14' },
          { id: 6, name: 'Ananya', email: 'ananya@mail.com', city: 'Mumbai', tier: 'pro', created_at: '2025-04-02' }
        ]
      },
      products: {
        cols: ['id', 'title', 'category', 'price'],
        rows: [
          { id: 101, title: 'Mechanical Keyboard', category: 'hardware', price: 120 },
          { id: 102, title: 'USB-C Hub', category: 'hardware', price: 45 },
          { id: 103, title: 'Linux Field Guide', category: 'books', price: 28 },
          { id: 104, title: 'Security Lab Pass', category: 'software', price: 90 },
          { id: 105, title: 'Noise-Canceling Mic', category: 'hardware', price: 150 }
        ]
      },
      orders: {
        cols: ['id', 'user_id', 'product_id', 'qty', 'amount', 'status', 'ordered_at'],
        rows: [
          { id: 1001, user_id: 1, product_id: 101, qty: 1, amount: 120, status: 'paid', ordered_at: '2025-04-05' },
          { id: 1002, user_id: 1, product_id: 103, qty: 2, amount: 56, status: 'paid', ordered_at: '2025-04-08' },
          { id: 1003, user_id: 2, product_id: 102, qty: 1, amount: 45, status: 'paid', ordered_at: '2025-04-10' },
          { id: 1004, user_id: 3, product_id: 104, qty: 1, amount: 90, status: 'pending', ordered_at: '2025-04-11' },
          { id: 1005, user_id: 4, product_id: 105, qty: 2, amount: 300, status: 'paid', ordered_at: '2025-04-12' },
          { id: 1006, user_id: 4, product_id: 101, qty: 1, amount: 120, status: 'paid', ordered_at: '2025-04-15' },
          { id: 1007, user_id: 6, product_id: 103, qty: 1, amount: 28, status: 'refunded', ordered_at: '2025-04-18' },
          { id: 1008, user_id: 1, product_id: 104, qty: 1, amount: 90, status: 'paid', ordered_at: '2025-04-20' }
        ]
      },
      employees: {
        cols: ['id', 'name', 'dept', 'salary', 'manager_id'],
        rows: [
          { id: 1, name: 'Vikram', dept: 'engineering', salary: 140000, manager_id: null },
          { id: 2, name: 'Neha', dept: 'engineering', salary: 115000, manager_id: 1 },
          { id: 3, name: 'Arjun', dept: 'engineering', salary: 98000, manager_id: 2 },
          { id: 4, name: 'Priya', dept: 'security', salary: 125000, manager_id: 1 },
          { id: 5, name: 'Karan', dept: 'security', salary: 92000, manager_id: 4 },
          { id: 6, name: 'Sana', dept: 'design', salary: 105000, manager_id: 1 }
        ]
      }
    };
  }

  var DB = createInitialDB();

  /* ---------------------------------------------------------------
     Curriculum: Very Basic -> Complete Advanced
  ---------------------------------------------------------------- */
  var LESSONS = [
    {
      level: '1. basics',
      title: 'select & columns',
      desc: 'Start with SELECT to read specific columns from a table. Use * to fetch every column.',
      sql: 'SELECT id, name, city, tier\nFROM users;'
    },
    {
      level: '1. basics',
      title: 'where filtering',
      desc: 'Filter rows with WHERE using =, !=, >, <, AND, OR, and parentheses.',
      sql: "SELECT name, city, tier\nFROM users\nWHERE tier = 'pro' AND city = 'Mumbai';"
    },
    {
      level: '1. basics',
      title: 'order by & limit',
      desc: 'Sort results with ORDER BY (ASC or DESC) and cap rows using LIMIT and OFFSET.',
      sql: 'SELECT title, category, price\nFROM products\nORDER BY price DESC\nLIMIT 3;'
    },
    {
      level: '1. basics',
      title: 'distinct, like & between',
      desc: 'Deduplicate with DISTINCT, match patterns with LIKE (% and _), or check ranges with BETWEEN.',
      sql: "SELECT DISTINCT city\nFROM users\nWHERE name LIKE 'A%';"
    },
    {
      level: '1. basics',
      title: 'in & null checks',
      desc: 'Match against a list using IN, and test missing values with IS NULL or IS NOT NULL.',
      sql: 'SELECT id, name, email\nFROM users\nWHERE email IS NULL;'
    },
    {
      level: '2. aggregation',
      title: 'aggregate functions',
      desc: 'Summarize rows with COUNT(*), SUM(), AVG(), MIN(), and MAX().',
      sql: "SELECT COUNT(*) AS paid_orders,\n       SUM(amount) AS total_revenue,\n       AVG(amount) AS avg_order\nFROM orders\nWHERE status = 'paid';"
    },
    {
      level: '2. aggregation',
      title: 'group by',
      desc: 'Group rows by one or more columns and compute aggregates per group.',
      sql: 'SELECT status, COUNT(*) AS orders_count, SUM(amount) AS total\nFROM orders\nGROUP BY status\nORDER BY total DESC;'
    },
    {
      level: '2. aggregation',
      title: 'having',
      desc: 'WHERE filters rows before grouping; HAVING filters groups after aggregation.',
      sql: 'SELECT user_id, COUNT(*) AS order_count, SUM(amount) AS spent\nFROM orders\nGROUP BY user_id\nHAVING SUM(amount) >= 150;'
    },
    {
      level: '2. aggregation',
      title: 'case when',
      desc: 'Create conditional labels or buckets right inside a SELECT statement.',
      sql: "SELECT title, price,\n       CASE\n         WHEN price >= 120 THEN 'premium'\n         WHEN price >= 50 THEN 'mid'\n         ELSE 'budget'\n       END AS price_band\nFROM products;"
    },
    {
      level: '3. joins',
      title: 'inner join',
      desc: 'Combine matching rows across two tables using a shared key.',
      sql: 'SELECT o.id AS order_id, u.name, o.amount, o.status\nFROM orders o\nINNER JOIN users u ON o.user_id = u.id\nORDER BY o.id;'
    },
    {
      level: '3. joins',
      title: 'left join',
      desc: 'Keep all rows from the left table even when there is no match on the right (finds users with 0 orders).',
      sql: 'SELECT u.name, u.tier, o.id AS order_id, o.amount\nFROM users u\nLEFT JOIN orders o ON u.id = o.user_id\nORDER BY u.id;'
    },
    {
      level: '3. joins',
      title: 'multi-table join',
      desc: 'Chain multiple JOINs to connect users, orders, and products together.',
      sql: "SELECT u.name, p.title, o.qty, o.amount\nFROM orders o\nJOIN users u ON o.user_id = u.id\nJOIN products p ON o.product_id = p.id\nWHERE o.status = 'paid';"
    },
    {
      level: '3. joins',
      title: 'self join',
      desc: 'Join a table to itself—classic for hierarchical data like employees and managers.',
      sql: 'SELECT e.name AS employee, e.dept, m.name AS manager\nFROM employees e\nLEFT JOIN employees m ON e.manager_id = m.id;'
    },
    {
      level: '4. subqueries & ctes',
      title: 'subqueries',
      desc: 'Nest a query inside WHERE or IN to filter dynamically based on another result.',
      sql: 'SELECT name, dept, salary\nFROM employees\nWHERE salary > (SELECT AVG(salary) FROM employees);'
    },
    {
      level: '4. subqueries & ctes',
      title: 'ctes (with)',
      desc: 'Use Common Table Expressions (WITH) to break complex queries into readable named steps.',
      sql: "WITH paid AS (\n  SELECT user_id, SUM(amount) AS total_spent\n  FROM orders\n  WHERE status = 'paid'\n  GROUP BY user_id\n)\nSELECT u.name, u.tier, p.total_spent\nFROM paid p\nJOIN users u ON u.id = p.user_id\nORDER BY p.total_spent DESC;"
    },
    {
      level: '4. subqueries & ctes',
      title: 'union & union all',
      desc: 'Stack results vertically from two SELECT queries (UNION deduplicates; UNION ALL keeps all).',
      sql: "SELECT name, 'user' AS role FROM users\nUNION\nSELECT name, 'employee' AS role FROM employees;"
    },
    {
      level: '5. tables & data (ddl / dml)',
      title: 'create table',
      desc: 'Define a new table with CREATE TABLE and inspect it right away in the Tables sidebar.',
      sql: "CREATE TABLE projects (\n  id INT,\n  title TEXT,\n  stars INT\n);\nSELECT * FROM projects;"
    },
    {
      level: '5. tables & data (ddl / dml)',
      title: 'insert into',
      desc: 'Add single or multiple rows with INSERT INTO (with or without explicit column names).',
      sql: "CREATE TABLE notes (id INT, topic TEXT, done INT);\nINSERT INTO notes (id, topic, done) VALUES\n  (1, 'indexes', 1),\n  (2, 'query plans', 0),\n  (3, 'normalization', 1);\nSELECT * FROM notes;"
    },
    {
      level: '5. tables & data (ddl / dml)',
      title: 'update & delete',
      desc: 'Modify existing rows with UPDATE ... SET ... WHERE and remove rows with DELETE FROM ... WHERE.',
      sql: "CREATE TABLE tasks (id INT, name TEXT, status TEXT);\nINSERT INTO tasks VALUES (1, 'setup db', 'open'), (2, 'write tests', 'open');\nUPDATE tasks SET status = 'done' WHERE id = 1;\nDELETE FROM tasks WHERE id = 2;\nSELECT * FROM tasks;"
    },
    {
      level: '5. tables & data (ddl / dml)',
      title: 'alter & drop table',
      desc: 'Add a column with ALTER TABLE ... ADD COLUMN, or remove a table with DROP TABLE.',
      sql: "CREATE TABLE sandbox (id INT, label TEXT);\nINSERT INTO sandbox VALUES (1, 'alpha');\nALTER TABLE sandbox ADD COLUMN priority INT;\nUPDATE sandbox SET priority = 10 WHERE id = 1;\nSELECT * FROM sandbox;"
    },
    {
      level: '6. advanced querying',
      title: 'window functions',
      desc: 'Compute rankings and running totals across partitions without collapsing rows.',
      sql: 'SELECT name, dept, salary,\n       RANK() OVER (PARTITION BY dept ORDER BY salary DESC) AS dept_rank,\n       SUM(salary) OVER (PARTITION BY dept) AS dept_payroll\nFROM employees;'
    }
  ];

  var currentLesson = 0;

  /* ---------------------------------------------------------------
     Lightweight In-Browser SQL Engine
  ---------------------------------------------------------------- */
  function splitStatements(sql) {
    var stmts = [];
    var cur = '';
    var quote = null;
    for (var i = 0; i < sql.length; i++) {
      var ch = sql[i];
      if (!quote && ch === '-' && sql[i + 1] === '-') {
        while (i < sql.length && sql[i] !== '\n') i++;
        continue;
      }
      if ((ch === "'" || ch === '"') && sql[i - 1] !== '\\') {
        if (!quote) quote = ch;
        else if (quote === ch) quote = null;
      }
      if (ch === ';' && !quote) {
        if (cur.trim()) stmts.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    if (cur.trim()) stmts.push(cur.trim());
    return stmts;
  }

  function splitTopLevel(str, sepChar) {
    var parts = [];
    var cur = '';
    var depth = 0;
    var quote = null;
    for (var i = 0; i < str.length; i++) {
      var ch = str[i];
      if ((ch === "'" || ch === '"') && str[i - 1] !== '\\') {
        if (!quote) quote = ch;
        else if (quote === ch) quote = null;
      } else if (!quote) {
        if (ch === '(') depth++;
        else if (ch === ')') depth--;
      }
      if (!quote && depth === 0 && ch === sepChar) {
        parts.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    if (cur.trim()) parts.push(cur.trim());
    return parts;
  }

  function stripParens(s) {
    s = s.trim();
    while (s[0] === '(' && s[s.length - 1] === ')') {
      var depth = 0;
      var q = null;
      var closesAtEnd = true;
      for (var i = 0; i < s.length; i++) {
        var c = s[i];
        if ((c === "'" || c === '"') && s[i - 1] !== '\\') {
          if (!q) q = c;
          else if (q === c) q = null;
        } else if (!q) {
          if (c === '(') depth++;
          else if (c === ')') {
            depth--;
            if (depth === 0 && i < s.length - 1) {
              closesAtEnd = false;
              break;
            }
          }
        }
      }
      if (closesAtEnd) s = s.slice(1, -1).trim();
      else break;
    }
    return s;
  }

  function findTopKeyword(str, kwRegex) {
    var depth = 0;
    var quote = null;
    var i = 0;
    while (i < str.length) {
      var ch = str[i];
      if ((ch === "'" || ch === '"') && str[i - 1] !== '\\') {
        if (!quote) quote = ch;
        else if (quote === ch) quote = null;
        i++;
        continue;
      }
      if (!quote) {
        if (ch === '(') { depth++; i++; continue; }
        if (ch === ')') { depth--; i++; continue; }
        if (depth === 0) {
          var sub = str.slice(i);
          var m = sub.match(kwRegex);
          if (m && m.index === 0) {
            var prevOk = i === 0 || !/[a-zA-Z0-9_]/.test(str[i - 1]);
            if (prevOk) return { index: i, match: m[0] };
          }
        }
      }
      i++;
    }
    return null;
  }

  function parseLiteral(tok) {
    tok = tok.trim();
    if (/^null$/i.test(tok)) return null;
    if (/^true$/i.test(tok)) return true;
    if (/^false$/i.test(tok)) return false;
    if ((tok[0] === "'" && tok[tok.length - 1] === "'") || (tok[0] === '"' && tok[tok.length - 1] === '"')) {
      return tok.slice(1, -1).replace(/''/g, "'");
    }
    if (/^-?\d+(\.\d+)?$/.test(tok)) return Number(tok);
    return undefined;
  }

  function resolveCol(row, expr) {
    expr = expr.trim();
    if (expr in row) return row[expr];
    var dot = expr.indexOf('.');
    if (dot > 0) {
      var full = expr;
      if (full in row) return row[full];
      var shortName = expr.slice(dot + 1);
      if (shortName in row) return row[shortName];
    }
    var matches = Object.keys(row).filter(function (k) {
      return k === expr || k.endsWith('.' + expr);
    });
    if (matches.length === 1) return row[matches[0]];
    if (matches.length > 1) return row[matches[0]];
    return undefined;
  }

  function evalCase(expr, row, ctes) {
    var inner = expr.replace(/^CASE\s+/i, '').replace(/\s+END$/i, '').trim();
    var elseMatch = findTopKeyword(inner, /^ELSE\b/i);
    var elsePart = null;
    var branchesPart = inner;
    if (elseMatch) {
      branchesPart = inner.slice(0, elseMatch.index).trim();
      elsePart = inner.slice(elseMatch.index + elseMatch.match.length).trim();
    }
    var whenIdx = [];
    var scan = 0;
    while (scan < branchesPart.length) {
      var rest = branchesPart.slice(scan);
      var m = findTopKeyword(rest, /^WHEN\b/i);
      if (!m) break;
      whenIdx.push(scan + m.index);
      scan = scan + m.index + 4;
    }
    for (var i = 0; i < whenIdx.length; i++) {
      var start = whenIdx[i] + 4;
      var end = (i + 1 < whenIdx.length) ? whenIdx[i + 1] : branchesPart.length;
      var branch = branchesPart.slice(start, end).trim();
      var thenM = findTopKeyword(branch, /^THEN\b/i);
      if (!thenM) throw new Error('Invalid CASE syntax near: ' + branch);
      var cond = branch.slice(0, thenM.index).trim();
      var res = branch.slice(thenM.index + 4).trim();
      if (evalCondition(cond, row, ctes)) return evalExpr(res, row, ctes);
    }
    return elsePart !== null ? evalExpr(elsePart, row, ctes) : null;
  }

  function evalExpr(expr, row, ctes) {
    expr = stripParens(expr);
    if (/^CASE\b/i.test(expr) && /\bEND$/i.test(expr)) {
      return evalCase(expr, row, ctes);
    }
    var lit = parseLiteral(expr);
    if (lit !== undefined) return lit;

    if (expr[0] === '(' && expr[expr.length - 1] === ')' && /^\(\s*SELECT\b/i.test(expr)) {
      var res = execSelect(expr.slice(1, -1), ctes);
      if (!res.rows.length) return null;
      return res.rows[0][res.cols[0]];
    }

    // Arithmetic (+, -, *, /)
    var ops = ['+', '-', '*', '/'];
    for (var o = 0; o < ops.length; o++) {
      var parts = splitTopLevel(expr, ops[o]);
      if (parts.length > 1) {
        var acc = Number(evalExpr(parts[0], row, ctes));
        for (var p = 1; p < parts.length; p++) {
          var v = Number(evalExpr(parts[p], row, ctes));
          if (ops[o] === '+') acc += v;
          else if (ops[o] === '-') acc -= v;
          else if (ops[o] === '*') acc *= v;
          else if (ops[o] === '/') acc = v === 0 ? null : acc / v;
        }
        return acc;
      }
    }

    if (row) {
      var colVal = resolveCol(row, expr);
      if (colVal !== undefined) return colVal;
    }
    throw new Error('Unknown column or expression: ' + expr);
  }

  function likeMatch(val, pattern) {
    if (val === null || val === undefined) return false;
    var re = '^' + String(pattern).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      .replace(/%/g, '.*').replace(/_/g, '.') + '$';
    return new RegExp(re, 'i').test(String(val));
  }

  function evalCondition(cond, row, ctes) {
    cond = stripParens(cond);
    if (!cond) return true;

    var orPos = findTopKeyword(cond, /^OR\b/i);
    if (orPos) {
      return evalCondition(cond.slice(0, orPos.index), row, ctes) ||
             evalCondition(cond.slice(orPos.index + 2), row, ctes);
    }
    var andPos = findTopKeyword(cond, /^AND\b/i);
    if (andPos) {
      return evalCondition(cond.slice(0, andPos.index), row, ctes) &&
             evalCondition(cond.slice(andPos.index + 3), row, ctes);
    }
    if (/^NOT\b/i.test(cond)) {
      return !evalCondition(cond.slice(3), row, ctes);
    }

    var nullM = cond.match(/^(.+?)\s+IS\s+(NOT\s+)?NULL$/i);
    if (nullM) {
      var v = evalExpr(nullM[1], row, ctes);
      return nullM[2] ? (v !== null && v !== undefined) : (v === null || v === undefined);
    }

    var betM = cond.match(/^(.+?)\s+BETWEEN\s+(.+?)\s+AND\s+(.+)$/i);
    if (betM) {
      var bv = evalExpr(betM[1], row, ctes);
      var lo = evalExpr(betM[2], row, ctes);
      var hi = evalExpr(betM[3], row, ctes);
      return bv !== null && bv >= lo && bv <= hi;
    }

    var inM = cond.match(/^(.+?)\s+(NOT\s+)?IN\s*\(([\s\S]+)\)$/i);
    if (inM) {
      var iv = evalExpr(inM[1], row, ctes);
      var inner = inM[3].trim();
      var list;
      if (/^SELECT\b/i.test(inner)) {
        var sub = execSelect(inner, ctes);
        list = sub.rows.map(function (r) { return r[sub.cols[0]]; });
      } else {
        list = splitTopLevel(inner, ',').map(function (x) { return evalExpr(x, row, ctes); });
      }
      var found = list.indexOf(iv) >= 0;
      return inM[2] ? !found : found;
    }

    var likeM = cond.match(/^(.+?)\s+(NOT\s+)?LIKE\s+(.+)$/i);
    if (likeM) {
      var lv = evalExpr(likeM[1], row, ctes);
      var pat = evalExpr(likeM[3], row, ctes);
      var ok = likeMatch(lv, pat);
      return likeM[2] ? !ok : ok;
    }

    var cmpM = cond.match(/^(.+?)\s*(!=|<>|<=|>=|=|<|>)\s*(.+)$/);
    if (cmpM) {
      var a = evalExpr(cmpM[1], row, ctes);
      var b = evalExpr(cmpM[3], row, ctes);
      if (a === null || a === undefined || b === null || b === undefined) return false;
      var op = cmpM[2];
      if (op === '=') return a == b;
      if (op === '!=' || op === '<>') return a != b;
      if (op === '<') return a < b;
      if (op === '>') return a > b;
      if (op === '<=') return a <= b;
      if (op === '>=') return a >= b;
    }

    throw new Error('Could not parse condition: ' + cond);
  }

  function computeAggregate(fn, arg, groupRows, ctes) {
    fn = fn.toUpperCase();
    if (fn === 'COUNT' && arg.trim() === '*') return groupRows.length;
    var vals = groupRows.map(function (r) { return evalExpr(arg, r, ctes); })
      .filter(function (v) { return v !== null && v !== undefined; });
    if (fn === 'COUNT') return vals.length;
    if (!vals.length) return null;
    if (fn === 'SUM') return vals.reduce(function (a, b) { return a + Number(b); }, 0);
    if (fn === 'AVG') {
      var sum = vals.reduce(function (a, b) { return a + Number(b); }, 0);
      return Math.round((sum / vals.length) * 100) / 100;
    }
    if (fn === 'MIN') return vals.reduce(function (a, b) { return a < b ? a : b; });
    if (fn === 'MAX') return vals.reduce(function (a, b) { return a > b ? a : b; });
    throw new Error('Unsupported aggregate: ' + fn);
  }

  function getTableData(name, ctes) {
    var key = name.toLowerCase();
    if (ctes && ctes[key]) return ctes[key];
    if (DB[key]) return DB[key];
    throw new Error('Table not found: ' + name);
  }

  function prefixRow(row, alias) {
    var out = {};
    Object.keys(row).forEach(function (k) {
      out[alias + '.' + k] = row[k];
      if (!(k in out)) out[k] = row[k];
    });
    return out;
  }

  function execSelect(sql, ctes) {
    sql = sql.trim();

    // Handle UNION / UNION ALL
    var unionPos = findTopKeyword(sql, /^UNION(\s+ALL)?\b/i);
    if (unionPos) {
      var isAll = /ALL/i.test(unionPos.match);
      var left = execSelect(sql.slice(0, unionPos.index), ctes);
      var right = execSelect(sql.slice(unionPos.index + unionPos.match.length), ctes);
      var combined = left.rows.concat(right.rows.map(function (r) {
        var mapped = {};
        left.cols.forEach(function (c, idx) {
          mapped[c] = r[right.cols[idx]];
        });
        return mapped;
      }));
      if (!isAll) {
        var seen = {};
        combined = combined.filter(function (r) {
          var k = JSON.stringify(r);
          if (seen[k]) return false;
          seen[k] = true;
          return true;
        });
      }
      return { cols: left.cols, rows: combined };
    }

    // Extract SELECT ... FROM ...
    var fromM = findTopKeyword(sql, /^FROM\b/i);
    if (!fromM) throw new Error('Missing FROM clause in SELECT.');
    var selectPart = sql.slice(6, fromM.index).trim();
    var rest = sql.slice(fromM.index + 4).trim();

    var distinct = false;
    if (/^DISTINCT\b/i.test(selectPart)) {
      distinct = true;
      selectPart = selectPart.slice(8).trim();
    }

    // Split clauses: WHERE, GROUP BY, HAVING, ORDER BY, LIMIT, OFFSET
    var clauses = { from: rest, where: '', groupBy: '', having: '', orderBy: '', limit: '', offset: '' };
    var markers = [
      { key: 'where', re: /^WHERE\b/i },
      { key: 'groupBy', re: /^GROUP\s+BY\b/i },
      { key: 'having', re: /^HAVING\b/i },
      { key: 'orderBy', re: /^ORDER\s+BY\b/i },
      { key: 'limit', re: /^LIMIT\b/i },
      { key: 'offset', re: /^OFFSET\b/i }
    ];
    var found = [];
    markers.forEach(function (mk) {
      var m = findTopKeyword(rest, mk.re);
      if (m) found.push({ key: mk.key, index: m.index, len: m.match.length });
    });
    found.sort(function (a, b) { return a.index - b.index; });
    if (found.length) {
      clauses.from = rest.slice(0, found[0].index).trim();
      for (var f = 0; f < found.length; f++) {
        var end = (f + 1 < found.length) ? found[f + 1].index : rest.length;
        clauses[found[f].key] = rest.slice(found[f].index + found[f].len, end).trim();
      }
    }

    // Parse FROM & JOINs
    var joinRe = /^((?:INNER|LEFT|RIGHT|CROSS)\s+)?JOIN\b/i;
    var joinPoints = [];
    var scan = 0;
    while (scan < clauses.from.length) {
      var jm = findTopKeyword(clauses.from.slice(scan), joinRe);
      if (!jm) break;
      joinPoints.push({ index: scan + jm.index, match: jm.match });
      scan = scan + jm.index + jm.match.length;
    }

    function parseTableRef(ref) {
      var m = ref.trim().match(/^([a-zA-Z_][a-zA-Z0-9_]*)(?:\s+(?:AS\s+)?([a-zA-Z_][a-zA-Z0-9_]*))?$/i);
      if (!m) throw new Error('Invalid table reference: ' + ref);
      return { name: m[1], alias: m[2] || m[1] };
    }

    var baseRefStr = joinPoints.length ? clauses.from.slice(0, joinPoints[0].index) : clauses.from;
    var baseRef = parseTableRef(baseRefStr);
    var baseTable = getTableData(baseRef.name, ctes);
    var workingRows = baseTable.rows.map(function (r) { return prefixRow(r, baseRef.alias); });
    var tableAliases = [{ alias: baseRef.alias, cols: baseTable.cols }];

    for (var j = 0; j < joinPoints.length; j++) {
      var jStart = joinPoints[j].index + joinPoints[j].match.length;
      var jEnd = (j + 1 < joinPoints.length) ? joinPoints[j + 1].index : clauses.from.length;
      var jBody = clauses.from.slice(jStart, jEnd).trim();
      var jType = joinPoints[j].match.toUpperCase();
      var onPos = findTopKeyword(jBody, /^ON\b/i);
      var tRefStr = onPos ? jBody.slice(0, onPos.index) : jBody;
      var onCond = onPos ? jBody.slice(onPos.index + 2).trim() : '';
      var tRef = parseTableRef(tRefStr);
      var rightTable = getTableData(tRef.name, ctes);
      tableAliases.push({ alias: tRef.alias, cols: rightTable.cols });

      var nextRows = [];
      if (jType.indexOf('CROSS') >= 0) {
        workingRows.forEach(function (lr) {
          rightTable.rows.forEach(function (rr) {
            nextRows.push(Object.assign({}, lr, prefixRow(rr, tRef.alias)));
          });
        });
      } else {
        var nullRight = {};
        rightTable.cols.forEach(function (c) { nullRight[c] = null; });
        workingRows.forEach(function (lr) {
          var matched = false;
          rightTable.rows.forEach(function (rr) {
            var merged = Object.assign({}, lr, prefixRow(rr, tRef.alias));
            if (!onCond || evalCondition(onCond, merged, ctes)) {
              matched = true;
              nextRows.push(merged);
            }
          });
          if (!matched && jType.indexOf('LEFT') >= 0) {
            nextRows.push(Object.assign({}, lr, prefixRow(nullRight, tRef.alias)));
          }
        });
      }
      workingRows = nextRows;
    }

    // WHERE
    if (clauses.where) {
      workingRows = workingRows.filter(function (r) { return evalCondition(clauses.where, r, ctes); });
    }

    // Parse SELECT items
    var selectItems = splitTopLevel(selectPart, ',').map(function (item) {
      var asM = item.match(/^([\s\S]+?)\s+AS\s+([a-zA-Z_][a-zA-Z0-9_]*)$/i);
      if (asM) return { expr: asM[1].trim(), alias: asM[2].trim() };
      return { expr: item.trim(), alias: null };
    });

    var hasWindow = selectItems.some(function (it) { return /\bOVER\s*\(/i.test(it.expr); });
    var hasAgg = !hasWindow && selectItems.some(function (it) {
      return /\b(COUNT|SUM|AVG|MIN|MAX)\s*\(/i.test(it.expr);
    });

    var resultCols = [];
    var resultRows = [];

    if (clauses.groupBy || hasAgg) {
      var groupKeys = clauses.groupBy ? splitTopLevel(clauses.groupBy, ',') : [];
      var groups = new Map();
      if (!workingRows.length && !groupKeys.length) {
        groups.set('__all__', []);
      } else {
        workingRows.forEach(function (r) {
          var keyVals = groupKeys.map(function (k) { return evalExpr(k, r, ctes); });
          var gk = JSON.stringify(keyVals);
          if (!groups.has(gk)) groups.set(gk, []);
          groups.get(gk).push(r);
        });
      }

      var evalGroupItem = function (expr, grpRows) {
        var aggM = expr.match(/^(COUNT|SUM|AVG|MIN|MAX)\s*\(([\s\S]+)\)$/i);
        if (aggM) return computeAggregate(aggM[1], aggM[2], grpRows, ctes);
        return grpRows.length ? evalExpr(expr, grpRows[0], ctes) : null;
      };

      var groupArr = Array.from(groups.values());
      if (clauses.having) {
        groupArr = groupArr.filter(function (grpRows) {
          var hCond = clauses.having.replace(/\b(COUNT|SUM|AVG|MIN|MAX)\s*\(([^)]+)\)/gi, function (_, fn, arg) {
            var val = computeAggregate(fn, arg, grpRows, ctes);
            return val === null ? 'NULL' : String(val);
          });
          return evalCondition(hCond, grpRows[0] || {}, ctes);
        });
      }

      resultCols = selectItems.map(function (it) {
        return it.alias || it.expr;
      });
      resultRows = groupArr.map(function (grpRows) {
        var obj = {};
        selectItems.forEach(function (it, idx) {
          obj[resultCols[idx]] = evalGroupItem(it.expr, grpRows);
        });
        return obj;
      });
    } else {
      // Expand * or alias.*
      var expanded = [];
      selectItems.forEach(function (it) {
        if (it.expr === '*') {
          tableAliases.forEach(function (ta) {
            ta.cols.forEach(function (c) {
              expanded.push({ expr: ta.alias + '.' + c, alias: c });
            });
          });
        } else if (/^[a-zA-Z_][a-zA-Z0-9_]*\.\*$/.test(it.expr)) {
          var al = it.expr.slice(0, -2);
          var foundTa = tableAliases.find(function (ta) { return ta.alias === al; });
          if (foundTa) {
            foundTa.cols.forEach(function (c) {
              expanded.push({ expr: al + '.' + c, alias: c });
            });
          }
        } else {
          var fallbackName = it.expr.indexOf('.') >= 0 ? it.expr.split('.').pop() : it.expr;
          expanded.push({ expr: it.expr, alias: it.alias || fallbackName });
        }
      });

      resultCols = expanded.map(function (it) { return it.alias; });
      resultRows = workingRows.map(function (r) {
        var obj = {};
        expanded.forEach(function (it) {
          if (/\bOVER\s*\(/i.test(it.expr)) obj[it.alias] = null;
          else obj[it.alias] = evalExpr(it.expr, r, ctes);
        });
        return obj;
      });

      // Evaluate Window Functions
      if (hasWindow) {
        expanded.forEach(function (it) {
          var wm = it.expr.match(/^(\w+)\s*\(([^)]*)\)\s*OVER\s*\(([\s\S]*)\)$/i);
          if (!wm) return;
          var wFn = wm[1].toUpperCase();
          var wArg = wm[2].trim();
          var wSpec = wm[3].trim();
          var partM = wSpec.match(/PARTITION\s+BY\s+([\s\S]+?)(?=\s+ORDER\s+BY|$)/i);
          var ordM = wSpec.match(/ORDER\s+BY\s+([\s\S]+)$/i);
          var partCols = partM ? splitTopLevel(partM[1], ',') : [];
          var ordSpecs = ordM ? splitTopLevel(ordM[1], ',') : [];

          var buckets = new Map();
          workingRows.forEach(function (r, idx) {
            var pk = JSON.stringify(partCols.map(function (pc) { return evalExpr(pc, r, ctes); }));
            if (!buckets.has(pk)) buckets.set(pk, []);
            buckets.get(pk).push({ row: r, idx: idx });
          });

          buckets.forEach(function (items) {
            if (ordSpecs.length) {
              items.sort(function (a, b) {
                for (var s = 0; s < ordSpecs.length; s++) {
                  var sp = ordSpecs[s].trim().split(/\s+/);
                  var desc = sp[1] && /^DESC$/i.test(sp[1]);
                  var av = evalExpr(sp[0], a.row, ctes);
                  var bv = evalExpr(sp[0], b.row, ctes);
                  if (av === bv) continue;
                  if (av === null) return 1;
                  if (bv === null) return -1;
                  return (av < bv ? -1 : 1) * (desc ? -1 : 1);
                }
                return 0;
              });
            }
            if (wFn === 'ROW_NUMBER') {
              items.forEach(function (item, i) { resultRows[item.idx][it.alias] = i + 1; });
            } else if (wFn === 'RANK' || wFn === 'DENSE_RANK') {
              var rank = 1;
              var prevKey = null;
              items.forEach(function (item, i) {
                var k = JSON.stringify(ordSpecs.map(function (o) {
                  return evalExpr(o.trim().split(/\s+/)[0], item.row, ctes);
                }));
                if (i > 0 && k !== prevKey) {
                  rank = (wFn === 'RANK') ? (i + 1) : (rank + 1);
                }
                resultRows[item.idx][it.alias] = rank;
                prevKey = k;
              });
            } else if (wFn === 'SUM' || wFn === 'COUNT') {
              if (ordSpecs.length) {
                var running = 0;
                items.forEach(function (item) {
                  var val = wFn === 'COUNT' ? 1 : Number(evalExpr(wArg, item.row, ctes) || 0);
                  running += val;
                  resultRows[item.idx][it.alias] = running;
                });
              } else {
                var tot = computeAggregate(wFn, wArg, items.map(function (x) { return x.row; }), ctes);
                items.forEach(function (item) { resultRows[item.idx][it.alias] = tot; });
              }
            }
          });
        });
      }
    }

    if (distinct) {
      var seenD = {};
      resultRows = resultRows.filter(function (r) {
        var k = JSON.stringify(r);
        if (seenD[k]) return false;
        seenD[k] = true;
        return true;
      });
    }

    if (clauses.orderBy) {
      var ordList = splitTopLevel(clauses.orderBy, ',');
      resultRows.sort(function (a, b) {
        for (var i = 0; i < ordList.length; i++) {
          var parts = ordList[i].trim().split(/\s+/);
          var desc = parts[1] && /^DESC$/i.test(parts[1]);
          var col = parts[0];
          var av = resolveCol(a, col);
          var bv = resolveCol(b, col);
          if (av === bv) continue;
          if (av === null || av === undefined) return 1;
          if (bv === null || bv === undefined) return -1;
          return (av < bv ? -1 : 1) * (desc ? -1 : 1);
        }
        return 0;
      });
    }

    var off = clauses.offset ? parseInt(clauses.offset, 10) : 0;
    if (off > 0) resultRows = resultRows.slice(off);
    if (clauses.limit) {
      var lim = parseInt(clauses.limit, 10);
      if (!isNaN(lim)) resultRows = resultRows.slice(0, lim);
    }

    return { cols: resultCols, rows: resultRows };
  }

  function execStatement(stmt) {
    stmt = stmt.trim();
    var ctes = {};

    // WITH cte1 AS (...), cte2 AS (...) SELECT ...
    if (/^WITH\b/i.test(stmt)) {
      var rest = stmt.slice(4).trim();
      while (true) {
        var m = rest.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s+AS\s*\(/i);
        if (!m) break;
        var cteName = m[1].toLowerCase();
        var startIdx = m[0].length;
        var depth = 1;
        var q = null;
        var i = startIdx;
        for (; i < rest.length && depth > 0; i++) {
          var ch = rest[i];
          if ((ch === "'" || ch === '"') && rest[i - 1] !== '\\') {
            if (!q) q = ch;
            else if (q === ch) q = null;
          } else if (!q) {
            if (ch === '(') depth++;
            else if (ch === ')') depth--;
          }
        }
        var cteSql = rest.slice(startIdx, i - 1);
        ctes[cteName] = execSelect(cteSql, ctes);
        rest = rest.slice(i).trim();
        if (rest[0] === ',') rest = rest.slice(1).trim();
        else break;
      }
      stmt = rest;
    }

    if (/^SELECT\b/i.test(stmt)) {
      return { type: 'table', result: execSelect(stmt, ctes) };
    }

    // CREATE TABLE
    var ctM = stmt.match(/^CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([a-zA-Z_][a-zA-Z0-9_]*)\s*\(([\s\S]+)\)$/i);
    if (ctM) {
      var tName = ctM[1].toLowerCase();
      var cols = splitTopLevel(ctM[2], ',').map(function (c) { return c.trim().split(/\s+/)[0]; });
      DB[tName] = { cols: cols, rows: [] };
      return { type: 'msg', text: 'created table ' + tName + ' (' + cols.join(', ') + ')' };
    }

    // DROP TABLE
    var dtM = stmt.match(/^DROP\s+TABLE\s+(?:IF\s+EXISTS\s+)?([a-zA-Z_][a-zA-Z0-9_]*)$/i);
    if (dtM) {
      var dropName = dtM[1].toLowerCase();
      if (!DB[dropName]) {
        if (/IF\s+EXISTS/i.test(stmt)) return { type: 'msg', text: 'table ' + dropName + ' did not exist' };
        throw new Error('Table not found: ' + dtM[1]);
      }
      delete DB[dropName];
      return { type: 'msg', text: 'dropped table ' + dropName };
    }

    // ALTER TABLE ... ADD [COLUMN] ...
    var altM = stmt.match(/^ALTER\s+TABLE\s+([a-zA-Z_][a-zA-Z0-9_]*)\s+ADD\s+(?:COLUMN\s+)?([a-zA-Z_][a-zA-Z0-9_]*)/i);
    if (altM) {
      var aTbl = DB[altM[1].toLowerCase()];
      if (!aTbl) throw new Error('Table not found: ' + altM[1]);
      var newCol = altM[2].trim();
      if (aTbl.cols.indexOf(newCol) < 0) {
        aTbl.cols.push(newCol);
        aTbl.rows.forEach(function (r) { r[newCol] = null; });
      }
      return { type: 'msg', text: 'added column ' + newCol + ' to ' + altM[1] };
    }

    // INSERT INTO (with or without explicit column list)
    var insM = stmt.match(/^INSERT\s+INTO\s+([a-zA-Z_][a-zA-Z0-9_]*)(?:\s*\(([^)]+)\))?\s*VALUES\s*([\s\S]+)$/i);
    if (insM) {
      var tbl = DB[insM[1].toLowerCase()];
      if (!tbl) throw new Error('Table not found: ' + insM[1]);
      var iCols = insM[2] ? splitTopLevel(insM[2], ',') : tbl.cols.slice();
      var tuples = splitTopLevel(insM[3], ',');
      tuples.forEach(function (tup) {
        var inner = tup.trim().replace(/^\(/, '').replace(/\)$/, '');
        var vals = splitTopLevel(inner, ',').map(function (v) { return evalExpr(v, null, null); });
        var row = {};
        tbl.cols.forEach(function (c) { row[c] = null; });
        iCols.forEach(function (c, idx) { row[c.trim()] = vals[idx]; });
        tbl.rows.push(row);
      });
      return { type: 'msg', text: 'inserted ' + tuples.length + ' row(s) into ' + insM[1] };
    }

    // UPDATE
    var updM = stmt.match(/^UPDATE\s+([a-zA-Z_][a-zA-Z0-9_]*)\s+SET\s+([\s\S]+?)(?:\s+WHERE\s+([\s\S]+))?$/i);
    if (updM) {
      var uTbl = DB[updM[1].toLowerCase()];
      if (!uTbl) throw new Error('Table not found: ' + updM[1]);
      var assigns = splitTopLevel(updM[2], ',').map(function (a) {
        var eq = a.indexOf('=');
        return { col: a.slice(0, eq).trim(), expr: a.slice(eq + 1).trim() };
      });
      var count = 0;
      uTbl.rows.forEach(function (r) {
        if (!updM[3] || evalCondition(updM[3], r, null)) {
          assigns.forEach(function (asg) { r[asg.col] = evalExpr(asg.expr, r, null); });
          count++;
        }
      });
      return { type: 'msg', text: 'updated ' + count + ' row(s) in ' + updM[1] };
    }

    // DELETE
    var delM = stmt.match(/^DELETE\s+FROM\s+([a-zA-Z_][a-zA-Z0-9_]*)(?:\s+WHERE\s+([\s\S]+))?$/i);
    if (delM) {
      var dTbl = DB[delM[1].toLowerCase()];
      if (!dTbl) throw new Error('Table not found: ' + delM[1]);
      var before = dTbl.rows.length;
      dTbl.rows = delM[2]
        ? dTbl.rows.filter(function (r) { return !evalCondition(delM[2], r, null); })
        : [];
      return { type: 'msg', text: 'deleted ' + (before - dTbl.rows.length) + ' row(s) from ' + delM[1] };
    }

    throw new Error('Unsupported statement: ' + stmt.slice(0, 40));
  }

  /* ---------------------------------------------------------------
     UI Rendering
  ---------------------------------------------------------------- */
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m];
    });
  }

  function renderLessons() {
    var groups = {};
    LESSONS.forEach(function (l, i) {
      if (!groups[l.level]) groups[l.level] = [];
      groups[l.level].push({ l: l, i: i });
    });

    lessonsEl.innerHTML = Object.keys(groups).map(function (lvl) {
      return '<div class="sql-level-group">' +
        '<div class="sql-level-title">' + esc(lvl) + '</div>' +
        groups[lvl].map(function (x) {
          return '<button type="button" class="sql-lesson-btn' + (x.i === currentLesson ? ' on' : '') +
            '" data-lesson="' + x.i + '">' + esc(x.l.title) + '</button>';
        }).join('') +
      '</div>';
    }).join('');

    progressEl.textContent = (currentLesson + 1) + ' / ' + LESSONS.length;
    var cur = LESSONS[currentLesson];
    bannerEl.innerHTML =
      '<div class="sql-lesson-kicker">' + esc(cur.level) + '</div>' +
      '<h2>' + esc(cur.title) + '</h2>' +
      '<p>' + esc(cur.desc) + '</p>';
  }

  function renderSchema() {
    schemaEl.innerHTML = Object.keys(DB).map(function (t) {
      return '<button type="button" class="sql-table-card" data-table="' + esc(t) + '">' +
        '<div class="sql-table-head"><strong>' + esc(t) + '</strong><span>' + DB[t].rows.length + ' rows</span></div>' +
        '<div class="sql-table-cols">' + esc(DB[t].cols.join(', ')) + '</div>' +
      '</button>';
    }).join('');
  }

  function runQuery() {
    var sql = inputEl.value.trim();
    if (!sql) return;
    var t0 = performance.now();
    try {
      var stmts = splitStatements(sql);
      var lastTable = null;
      var msgs = [];
      stmts.forEach(function (s) {
        var out = execStatement(s);
        if (out.type === 'table') lastTable = out.result;
        else msgs.push(out.text);
      });
      var ms = Math.max(0.1, Math.round((performance.now() - t0) * 10) / 10);
      renderSchema();

      if (lastTable) {
        metaEl.textContent = lastTable.rows.length + ' row(s) · ' + ms + ' ms';
        if (!lastTable.rows.length) {
          outputEl.innerHTML = '<p class="sql-msg">query returned 0 rows.</p>';
        } else {
          outputEl.innerHTML =
            '<div class="sql-table-wrap"><table class="sql-result-table"><thead><tr>' +
            lastTable.cols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') +
            '</tr></thead><tbody>' +
            lastTable.rows.map(function (r) {
              return '<tr>' + lastTable.cols.map(function (c) {
                var v = r[c];
                return (v === null || v === undefined)
                  ? '<td class="sql-null">NULL</td>'
                  : '<td>' + esc(v) + '</td>';
              }).join('') + '</tr>';
            }).join('') +
            '</tbody></table></div>';
        }
      } else {
        metaEl.textContent = ms + ' ms';
        outputEl.innerHTML = '<p class="sql-msg ok">' + esc(msgs.join(' · ')) + '</p>';
      }
    } catch (err) {
      metaEl.textContent = 'error';
      outputEl.innerHTML = '<p class="sql-msg err">' + esc(err.message) + '</p>';
    }
  }

  function selectLesson(idx) {
    currentLesson = idx;
    inputEl.value = LESSONS[idx].sql;
    renderLessons();
    runQuery();
  }

  lessonsEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-lesson]');
    if (b) selectLesson(parseInt(b.dataset.lesson, 10));
  });

  schemaEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-table]');
    if (!b) return;
    inputEl.value = 'SELECT * FROM ' + b.dataset.table + ';';
    runQuery();
  });

  runBtn.addEventListener('click', runQuery);
  loadBtn.addEventListener('click', function () {
    inputEl.value = LESSONS[currentLesson].sql;
    runQuery();
  });

  resetBtn.addEventListener('click', function () {
    DB = createInitialDB();
    renderSchema();
    outputEl.innerHTML = '<p class="sql-msg ok">database reset to initial tables.</p>';
    metaEl.textContent = 'reset';
  });

  inputEl.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      runQuery();
    }
  });

  renderSchema();
  selectLesson(0);
})();
