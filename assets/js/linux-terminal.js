(function () {
  'use strict';

  var screenEl = document.getElementById('term-screen');
  var outputEl = document.getElementById('term-output');
  var inputEl = document.getElementById('term-input');
  var promptEl = document.getElementById('term-prompt');
  var titleEl = document.getElementById('term-title');
  var challengesEl = document.getElementById('term-challenges');
  var challengeBoxEl = document.getElementById('term-challenge-box');
  var progressEl = document.getElementById('term-progress');
  var resetBtn = document.getElementById('term-reset-fs');
  var clearBtn = document.getElementById('term-clear-btn');
  if (!screenEl || !inputEl || !outputEl) return;

  /* ---------------------------------------------------------------
     Virtual Filesystem
  ---------------------------------------------------------------- */
  function fileNode(content, perm) {
    return { type: 'file', content: content || '', perm: perm || '-rw-r--r--', mtime: 'Dec 23 00:15' };
  }

  function dirNode(children, perm) {
    return { type: 'dir', children: children || {}, perm: perm || 'drwxr-xr-x', mtime: 'Dec 23 00:15' };
  }

  function createInitialFS() {
    return dirNode({
      home: dirNode({
        vijay: dirNode({
          'README.txt': fileNode(
            'Welcome to the Linux Terminal Simulator.\n' +
            'Try commands like: ls, cd, cat, grep, find, mkdir, touch, echo, and pipes (|).\n' +
            'Type "help" for a list of supported commands.'
          ),
          '.bashrc': fileNode('export PATH=/usr/local/bin:/usr/bin:/bin\nalias ll="ls -la"\n'),
          '.secret': dirNode({
            'flag.txt': fileNode('flag{hidden_in_plain_sight}\n')
          }),
          notes: dirNode({
            'linux.md': fileNode('# Linux Notes\n- everything is a file\n- chmod changes permissions\n- grep searches inside text\n'),
            'ports.txt': fileNode('22 ssh\n80 http\n443 https\n5432 postgres\n')
          }),
          projects: dirNode({
            'scanner.py': fileNode('import socket\nprint("scanning ports...")\n')
          })
        })
      }),
      etc: dirNode({
        hosts: fileNode('127.0.0.1 localhost\n::1 localhost\n10.0.0.5 sandbox.local\n'),
        'os-release': fileNode('NAME="Sandbox Linux"\nVERSION="2026.12"\nID=sandbox\n'),
        passwd: fileNode('root:x:0:0:root:/root:/bin/bash\nvijay:x:1000:1000:Vijay:/home/vijay:/bin/bash\n')
      }),
      var: dirNode({
        log: dirNode({
          'auth.log': fileNode(
            'Dec 23 00:01:12 sandbox sshd[412]: Accepted publickey for vijay from 10.0.0.2 port 51204\n' +
            'Dec 23 00:03:45 sandbox sshd[488]: Failed password for invalid user admin from 192.168.1.44 port 44120\n' +
            'Dec 23 00:03:48 sandbox sshd[488]: Failed password for invalid user admin from 192.168.1.44 port 44120\n' +
            'Dec 23 00:04:10 sandbox sshd[501]: Failed password for root from 203.0.113.9 port 39812\n' +
            'Dec 23 00:06:02 sandbox sshd[530]: Accepted publickey for vijay from 10.0.0.2 port 51290\n'
          ),
          'syslog': fileNode(
            'Dec 23 00:00:01 sandbox systemd[1]: Started Sandbox Terminal.\n' +
            'Dec 23 00:05:00 sandbox cron[210]: (root) CMD (run-parts /etc/cron.hourly)\n'
          )
        })
      }),
      tmp: dirNode({})
    });
  }

  var FS = createInitialFS();
  var HOME = '/home/vijay';
  var cwd = HOME;
  var cmdHistory = [];
  var histIndex = -1;

  /* ---------------------------------------------------------------
     Guided Challenges
  ---------------------------------------------------------------- */
  var CHALLENGES = [
    {
      title: 'orient yourself',
      desc: 'Print your current directory and list files in it.',
      hint: 'Run pwd or ls',
      check: function (cmd) { return /^(pwd|ls)(\s|$)/.test(cmd); }
    },
    {
      title: 'read README.txt',
      desc: 'Display the contents of README.txt in your home directory.',
      hint: 'cat README.txt',
      check: function (cmd) { return /\bcat\b/.test(cmd) && /README\.txt/.test(cmd); }
    },
    {
      title: 'spot hidden files',
      desc: 'List all files including dotfiles and hidden directories.',
      hint: 'ls -a or ls -la',
      check: function (cmd) { return /^ls\s+-[a-z]*a/.test(cmd); }
    },
    {
      title: 'create a workspace',
      desc: 'Create a directory named "lab" and an empty file "lab/todo.txt".',
      hint: 'mkdir lab && touch lab/todo.txt (or run them one by one)',
      check: function () {
        var n = resolveNode('/home/vijay/lab/todo.txt');
        return !!n && n.type === 'file';
      }
    },
    {
      title: 'write with redirection',
      desc: 'Write "hello linux" into lab/todo.txt using echo and >.',
      hint: 'echo "hello linux" > lab/todo.txt',
      check: function () {
        var n = resolveNode('/home/vijay/lab/todo.txt');
        return !!n && n.type === 'file' && /hello/i.test(n.content);
      }
    },
    {
      title: 'hunt failed logins',
      desc: 'Search /var/log/auth.log for lines containing "Failed".',
      hint: 'grep Failed /var/log/auth.log',
      check: function (cmd) { return /\bgrep\b/.test(cmd) && /Failed/i.test(cmd) && /auth\.log/.test(cmd); }
    },
    {
      title: 'pipe & count',
      desc: 'Count how many "Failed" lines exist in /var/log/auth.log using a pipe (|).',
      hint: 'grep Failed /var/log/auth.log | wc -l',
      check: function (cmd) { return cmd.indexOf('|') >= 0 && /\bwc\b/.test(cmd) && /auth\.log/.test(cmd); }
    },
    {
      title: 'find the hidden flag',
      desc: 'Use find to locate flag.txt and read it.',
      hint: 'find ~ -name flag.txt, then cat .secret/flag.txt',
      check: function (cmd) { return /\bcat\b/.test(cmd) && /flag\.txt/.test(cmd); }
    }
  ];

  var completed = {};
  var activeChallenge = 0;
  var hintOpen = false;

  /* ---------------------------------------------------------------
     Path & FS Helpers
  ---------------------------------------------------------------- */
  function normalizePath(p) {
    if (!p) return cwd;
    if (p === '~') p = HOME;
    else if (p.indexOf('~/') === 0) p = HOME + p.slice(1);
    var raw = (p[0] === '/') ? p : (cwd + '/' + p);
    var parts = raw.split('/');
    var stack = [];
    for (var i = 0; i < parts.length; i++) {
      var seg = parts[i];
      if (!seg || seg === '.') continue;
      if (seg === '..') stack.pop();
      else stack.push(seg);
    }
    return '/' + stack.join('/');
  }

  function resolveNode(pathStr) {
    var abs = normalizePath(pathStr);
    if (abs === '/') return FS;
    var parts = abs.slice(1).split('/');
    var cur = FS;
    for (var i = 0; i < parts.length; i++) {
      if (!cur || cur.type !== 'dir' || !cur.children[parts[i]]) return null;
      cur = cur.children[parts[i]];
    }
    return cur;
  }

  function parentAndName(pathStr) {
    var abs = normalizePath(pathStr);
    if (abs === '/') return { parent: null, name: '' };
    var idx = abs.lastIndexOf('/');
    var pPath = idx === 0 ? '/' : abs.slice(0, idx);
    return { parent: resolveNode(pPath), name: abs.slice(idx + 1), abs: abs };
  }

  function formatPromptPath(p) {
    if (p === HOME) return '~';
    if (p.indexOf(HOME + '/') === 0) return '~' + p.slice(HOME.length);
    return p;
  }

  function updatePrompt() {
    var p = formatPromptPath(cwd);
    promptEl.textContent = 'vijay@sandbox:' + p + '$';
    titleEl.textContent = 'vijay@sandbox:' + p;
  }

  function cloneNode(node) {
    return JSON.parse(JSON.stringify(node));
  }

  /* ---------------------------------------------------------------
     Tokenizing & Command Execution
  ---------------------------------------------------------------- */
  function tokenize(str) {
    var tokens = [];
    var cur = '';
    var q = null;
    for (var i = 0; i < str.length; i++) {
      var ch = str[i];
      if ((ch === "'" || ch === '"') && str[i - 1] !== '\\') {
        if (!q) q = ch;
        else if (q === ch) q = null;
      } else if (!q && /\s/.test(ch)) {
        if (cur) { tokens.push(cur); cur = ''; }
      } else {
        cur += ch;
      }
    }
    if (cur) tokens.push(cur);
    return tokens;
  }

  var COMMANDS = [
    'help', 'pwd', 'ls', 'cd', 'cat', 'head', 'tail', 'echo', 'touch',
    'mkdir', 'rm', 'cp', 'mv', 'grep', 'find', 'wc', 'sort', 'uniq',
    'tree', 'whoami', 'id', 'hostname', 'uname', 'date', 'history', 'clear', 'man', 'chmod'
  ];

  function runSingle(tokens, stdinText) {
    var cmd = tokens[0];
    var args = tokens.slice(1);

    if (cmd === 'help') {
      return {
        out:
          'navigation:  pwd, ls [-la], cd <dir>, tree [dir]\n' +
          'files:       cat, head [-n], tail [-n], touch, mkdir [-p], rm [-r], cp, mv, echo [> | >>]\n' +
          'search/pipe: grep [-in], find [dir] [-name pat], wc [-lwc], sort, uniq\n' +
          'system:      whoami, id, hostname, uname [-a], date, history, clear, man <cmd>\n' +
          'tip:         use | to pipe output, Tab to autocomplete, ↑/↓ for history.'
      };
    }

    if (cmd === 'man') {
      var topic = args[0] || '';
      var docs = {
        ls: 'ls [-a] [-l] [path] — list directory contents (-a: hidden, -l: long format)',
        cd: 'cd [dir] — change current working directory (defaults to ~)',
        cat: 'cat <file...> — print file contents or stdin',
        grep: 'grep [-i] [-n] <pattern> [file] — filter lines matching pattern',
        find: 'find [dir] [-name pattern] — search directory tree for matching names',
        wc: 'wc [-l] [-w] [-c] [file] — count lines, words, and characters',
        mkdir: 'mkdir [-p] <dir...> — create directories',
        rm: 'rm [-r] <target...> — remove files or directories',
        echo: 'echo <text...> — print text (supports > and >> redirection)'
      };
      return { out: docs[topic] || ('No manual entry for ' + (topic || '(empty)')) };
    }

    if (cmd === 'clear') return { clear: true, out: '' };
    if (cmd === 'pwd') return { out: cwd };
    if (cmd === 'whoami') return { out: 'vijay' };
    if (cmd === 'id') return { out: 'uid=1000(vijay) gid=1000(vijay) groups=1000(vijay),27(sudo)' };
    if (cmd === 'hostname') return { out: 'sandbox' };
    if (cmd === 'date') return { out: new Date().toString() };
    if (cmd === 'uname') {
      return { out: args.indexOf('-a') >= 0 ? 'Linux sandbox 6.8.0-sandbox #1 SMP x86_64 GNU/Linux' : 'Linux' };
    }
    if (cmd === 'history') {
      return { out: cmdHistory.map(function (c, i) { return '  ' + (i + 1) + '  ' + c; }).join('\n') };
    }

    if (cmd === 'cd') {
      var target = args[0] || HOME;
      var node = resolveNode(target);
      if (!node) return { err: 'cd: ' + target + ': No such file or directory' };
      if (node.type !== 'dir') return { err: 'cd: ' + target + ': Not a directory' };
      cwd = normalizePath(target);
      updatePrompt();
      return { out: '' };
    }

    if (cmd === 'ls') {
      var showAll = false;
      var longFmt = false;
      var paths = [];
      args.forEach(function (a) {
        if (a[0] === '-') {
          if (a.indexOf('a') >= 0) showAll = true;
          if (a.indexOf('l') >= 0) longFmt = true;
        } else paths.push(a);
      });
      var tPath = paths[0] || cwd;
      var node = resolveNode(tPath);
      if (!node) return { err: 'ls: cannot access \'' + tPath + '\': No such file or directory' };
      if (node.type === 'file') {
        return { out: longFmt ? (node.perm + '  1 vijay vijay ' + String(node.content.length).padStart(5) + ' ' + node.mtime + ' ' + tPath) : tPath };
      }
      var names = Object.keys(node.children).sort();
      if (!showAll) names = names.filter(function (n) { return n[0] !== '.'; });
      if (showAll) names = ['.', '..'].concat(names);
      if (longFmt) {
        return {
          out: names.map(function (n) {
            if (n === '.' || n === '..') return 'drwxr-xr-x  2 vijay vijay  4096 Dec 23 00:15 ' + n;
            var ch = node.children[n];
            var sz = ch.type === 'dir' ? 4096 : ch.content.length;
            return ch.perm + '  1 vijay vijay ' + String(sz).padStart(5) + ' ' + ch.mtime + ' ' + n + (ch.type === 'dir' ? '/' : '');
          }).join('\n')
        };
      }
      return {
        out: names.map(function (n) {
          if (n === '.' || n === '..') return n + '/';
          return node.children[n].type === 'dir' ? n + '/' : n;
        }).join('  ')
      };
    }

    if (cmd === 'tree') {
      var rootPath = args[0] || cwd;
      var root = resolveNode(rootPath);
      if (!root || root.type !== 'dir') return { err: 'tree: ' + rootPath + ': Not a directory' };
      var lines = [rootPath];
      function walk(dir, prefix) {
        var keys = Object.keys(dir.children).filter(function (k) { return k[0] !== '.'; }).sort();
        keys.forEach(function (k, idx) {
          var last = idx === keys.length - 1;
          var ch = dir.children[k];
          lines.push(prefix + (last ? '└── ' : '├── ') + k + (ch.type === 'dir' ? '/' : ''));
          if (ch.type === 'dir') walk(ch, prefix + (last ? '    ' : '│   '));
        });
      }
      walk(root, '');
      return { out: lines.join('\n') };
    }

    if (cmd === 'echo') {
      return { out: args.join(' ') };
    }

    if (cmd === 'cat') {
      if (!args.length) return { out: stdinText || '' };
      var out = [];
      for (var i = 0; i < args.length; i++) {
        var f = resolveNode(args[i]);
        if (!f) return { err: 'cat: ' + args[i] + ': No such file or directory' };
        if (f.type === 'dir') return { err: 'cat: ' + args[i] + ': Is a directory' };
        out.push(f.content.replace(/\n$/, ''));
      }
      return { out: out.join('\n') };
    }

    if (cmd === 'head' || cmd === 'tail') {
      var n = 10;
      var fileArg = null;
      for (var h = 0; h < args.length; h++) {
        if (args[h] === '-n' && args[h + 1]) { n = parseInt(args[++h], 10); }
        else if (/^-\d+$/.test(args[h])) { n = parseInt(args[h].slice(1), 10); }
        else fileArg = args[h];
      }
      var text = stdinText || '';
      if (fileArg) {
        var fn = resolveNode(fileArg);
        if (!fn || fn.type !== 'file') return { err: cmd + ': ' + fileArg + ': No such file' };
        text = fn.content;
      }
      var lines = text.replace(/\n$/, '').split('\n');
      return { out: (cmd === 'head' ? lines.slice(0, n) : lines.slice(-n)).join('\n') };
    }

    if (cmd === 'touch') {
      if (!args.length) return { err: 'touch: missing file operand' };
      for (var t = 0; t < args.length; t++) {
        var info = parentAndName(args[t]);
        if (!info.parent || info.parent.type !== 'dir') return { err: 'touch: cannot touch \'' + args[t] + '\': No such directory' };
        if (!info.parent.children[info.name]) info.parent.children[info.name] = fileNode('');
      }
      return { out: '' };
    }

    if (cmd === 'mkdir') {
      var parents = args.indexOf('-p') >= 0;
      var dirs = args.filter(function (a) { return a !== '-p'; });
      if (!dirs.length) return { err: 'mkdir: missing operand' };
      for (var m = 0; m < dirs.length; m++) {
        if (parents) {
          var abs = normalizePath(dirs[m]);
          var segs = abs.slice(1).split('/');
          var cur = FS;
          for (var s = 0; s < segs.length; s++) {
            if (!cur.children[segs[s]]) cur.children[segs[s]] = dirNode({});
            cur = cur.children[segs[s]];
          }
        } else {
          var mi = parentAndName(dirs[m]);
          if (!mi.parent || mi.parent.type !== 'dir') return { err: 'mkdir: cannot create directory \'' + dirs[m] + '\': No such file or directory' };
          if (mi.parent.children[mi.name]) return { err: 'mkdir: cannot create directory \'' + dirs[m] + '\': File exists' };
          mi.parent.children[mi.name] = dirNode({});
        }
      }
      return { out: '' };
    }

    if (cmd === 'rm') {
      var rec = args.some(function (a) { return a[0] === '-' && a.indexOf('r') >= 0; });
      var targets = args.filter(function (a) { return a[0] !== '-'; });
      if (!targets.length) return { err: 'rm: missing operand' };
      for (var r = 0; r < targets.length; r++) {
        var ri = parentAndName(targets[r]);
        if (!ri.parent || !ri.parent.children[ri.name]) return { err: 'rm: cannot remove \'' + targets[r] + '\': No such file or directory' };
        if (ri.parent.children[ri.name].type === 'dir' && !rec) return { err: 'rm: cannot remove \'' + targets[r] + '\': Is a directory (use -r)' };
        delete ri.parent.children[ri.name];
      }
      return { out: '' };
    }

    if (cmd === 'cp' || cmd === 'mv') {
      if (args.length < 2) return { err: cmd + ': missing destination file operand' };
      var src = resolveNode(args[0]);
      var srcInfo = parentAndName(args[0]);
      if (!src) return { err: cmd + ': cannot stat \'' + args[0] + '\': No such file or directory' };
      var destNode = resolveNode(args[1]);
      if (destNode && destNode.type === 'dir') {
        destNode.children[srcInfo.name] = cloneNode(src);
      } else {
        var dstInfo = parentAndName(args[1]);
        if (!dstInfo.parent || dstInfo.parent.type !== 'dir') return { err: cmd + ': cannot create \'' + args[1] + '\': No such directory' };
        dstInfo.parent.children[dstInfo.name] = cloneNode(src);
      }
      if (cmd === 'mv' && srcInfo.parent) delete srcInfo.parent.children[srcInfo.name];
      return { out: '' };
    }

    if (cmd === 'chmod') {
      if (args.length < 2) return { err: 'chmod: missing operand' };
      var cn = resolveNode(args[1]);
      if (!cn) return { err: 'chmod: cannot access \'' + args[1] + '\': No such file or directory' };
      return { out: '' };
    }

    if (cmd === 'grep') {
      var ci = false;
      var ln = false;
      var posArgs = [];
      args.forEach(function (a) {
        if (a[0] === '-') {
          if (a.indexOf('i') >= 0) ci = true;
          if (a.indexOf('n') >= 0) ln = true;
        } else posArgs.push(a);
      });
      if (!posArgs.length) return { err: 'grep: missing pattern' };
      var pat = posArgs[0];
      var re = new RegExp(pat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), ci ? 'i' : '');
      var gText = stdinText || '';
      if (posArgs[1]) {
        var gf = resolveNode(posArgs[1]);
        if (!gf || gf.type !== 'file') return { err: 'grep: ' + posArgs[1] + ': No such file' };
        gText = gf.content;
      }
      var matched = [];
      gText.replace(/\n$/, '').split('\n').forEach(function (line, idx) {
        if (re.test(line)) matched.push(ln ? (idx + 1) + ':' + line : line);
      });
      return { out: matched.join('\n') };
    }

    if (cmd === 'find') {
      var start = (args[0] && args[0][0] !== '-') ? args[0] : '.';
      var nameIdx = args.indexOf('-name');
      var namePat = nameIdx >= 0 ? args[nameIdx + 1] : null;
      var nameRe = namePat ? new RegExp('^' + namePat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$') : null;
      var baseNode = resolveNode(start);
      if (!baseNode) return { err: 'find: \'' + start + '\': No such file or directory' };
      var hits = [];
      function walkFind(node, path) {
        if (!nameRe || nameRe.test(path.split('/').pop())) {
          if (path !== start) hits.push(path);
        }
        if (node.type === 'dir') {
          Object.keys(node.children).sort().forEach(function (k) {
            walkFind(node.children[k], (path === '/' ? '' : path) + '/' + k);
          });
        }
      }
      walkFind(baseNode, start.replace(/\/$/, '') || '/');
      return { out: hits.join('\n') };
    }

    if (cmd === 'wc') {
      var wText = stdinText || '';
      var wFile = args.find(function (a) { return a[0] !== '-'; });
      if (wFile) {
        var wf = resolveNode(wFile);
        if (!wf || wf.type !== 'file') return { err: 'wc: ' + wFile + ': No such file' };
        wText = wf.content;
      }
      var lineCount = wText ? wText.replace(/\n$/, '').split('\n').length : 0;
      var wordCount = wText.trim() ? wText.trim().split(/\s+/).length : 0;
      var charCount = wText.length;
      if (args.indexOf('-l') >= 0) return { out: String(lineCount) };
      if (args.indexOf('-w') >= 0) return { out: String(wordCount) };
      if (args.indexOf('-c') >= 0) return { out: String(charCount) };
      return { out: '  ' + lineCount + '  ' + wordCount + '  ' + charCount + (wFile ? ' ' + wFile : '') };
    }

    if (cmd === 'sort') {
      var sLines = (stdinText || '').replace(/\n$/, '').split('\n').filter(Boolean);
      sLines.sort();
      if (args.indexOf('-r') >= 0) sLines.reverse();
      return { out: sLines.join('\n') };
    }

    if (cmd === 'uniq') {
      var uLines = (stdinText || '').replace(/\n$/, '').split('\n');
      var dedup = uLines.filter(function (l, i) { return i === 0 || l !== uLines[i - 1]; });
      return { out: dedup.join('\n') };
    }

    return { err: cmd + ': command not found (type "help")' };
  }

  function executeCommandLine(raw) {
    raw = raw.trim();
    if (!raw) return;

    // Support redirection (> and >>) on the final segment
    var redirMatch = raw.match(/^([\s\S]+?)\s*(>>|>)\s*([^\s]+)$/);
    var redirOp = redirMatch ? redirMatch[2] : null;
    var redirFile = redirMatch ? redirMatch[3] : null;
    var pipelineStr = redirMatch ? redirMatch[1] : raw;

    var segments = pipelineStr.split('|').map(function (s) { return s.trim(); }).filter(Boolean);
    var stdin = '';
    for (var i = 0; i < segments.length; i++) {
      var toks = tokenize(segments[i]);
      if (!toks.length) continue;
      var res = runSingle(toks, stdin);
      if (res.clear) {
        outputEl.innerHTML = '';
        return;
      }
      if (res.err) {
        appendOutput(res.err, 'err');
        return;
      }
      stdin = res.out || '';
    }

    if (redirFile) {
      var info = parentAndName(redirFile);
      if (!info.parent || info.parent.type !== 'dir') {
        appendOutput('bash: ' + redirFile + ': No such file or directory', 'err');
        return;
      }
      var existing = info.parent.children[info.name];
      var payload = stdin + (stdin && !stdin.endsWith('\n') ? '\n' : '');
      if (redirOp === '>>' && existing && existing.type === 'file') {
        existing.content += payload;
      } else {
        info.parent.children[info.name] = fileNode(payload);
      }
    } else if (stdin) {
      appendOutput(stdin, 'out');
    }
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m];
    });
  }

  function appendLine(promptTxt, cmdTxt) {
    var div = document.createElement('div');
    div.className = 'term-entry';
    div.innerHTML = '<span class="term-prompt">' + esc(promptTxt) + '</span> <span>' + esc(cmdTxt) + '</span>';
    outputEl.appendChild(div);
  }

  function appendOutput(text, cls) {
    var pre = document.createElement('pre');
    pre.className = 'term-pre ' + (cls || 'out');
    pre.textContent = text;
    outputEl.appendChild(pre);
  }

  function checkChallenges(cmd) {
    var newlyDone = false;
    CHALLENGES.forEach(function (ch, idx) {
      if (!completed[idx] && ch.check(cmd)) {
        completed[idx] = true;
        newlyDone = true;
        appendOutput('✓ challenge ' + (idx + 1) + ' complete: ' + ch.title, 'ok');
        if (idx === activeChallenge && idx + 1 < CHALLENGES.length) {
          activeChallenge = idx + 1;
          hintOpen = false;
        }
      }
    });
    if (newlyDone) renderChallenges();
  }

  function renderChallenges() {
    var doneCount = Object.keys(completed).length;
    progressEl.textContent = doneCount + ' / ' + CHALLENGES.length;

    challengesEl.innerHTML = CHALLENGES.map(function (c, i) {
      var isDone = !!completed[i];
      var isOn = i === activeChallenge;
      return '<button type="button" class="term-ch-btn' + (isOn ? ' on' : '') + (isDone ? ' done' : '') +
        '" data-ch="' + i + '"><span>' + (isDone ? '✓' : (i + 1) + '.') + '</span> ' + esc(c.title) + '</button>';
    }).join('');

    var cur = CHALLENGES[activeChallenge];
    challengeBoxEl.innerHTML =
      '<div class="term-ch-title">challenge ' + (activeChallenge + 1) + ': ' + esc(cur.title) + '</div>' +
      '<p class="term-ch-desc">' + esc(cur.desc) + '</p>' +
      '<div class="term-ch-actions">' +
        '<button type="button" class="sql-mini-btn" id="term-hint-btn">' + (hintOpen ? 'hide hint' : 'show hint') + '</button>' +
      '</div>' +
      (hintOpen ? '<div class="term-ch-hint"><code>' + esc(cur.hint) + '</code></div>' : '');

    var hintBtn = document.getElementById('term-hint-btn');
    if (hintBtn) {
      hintBtn.addEventListener('click', function () {
        hintOpen = !hintOpen;
        renderChallenges();
      });
    }
  }

  function autocomplete() {
    var val = inputEl.value;
    var parts = val.split(/\s+/);
    var last = parts[parts.length - 1];

    if (parts.length <= 1 && last.indexOf('/') < 0) {
      var matches = COMMANDS.filter(function (c) { return c.indexOf(last) === 0; });
      if (matches.length === 1) {
        inputEl.value = matches[0] + ' ';
      } else if (matches.length > 1) {
        appendLine(promptEl.textContent, val);
        appendOutput(matches.join('  '), 'out');
      }
      return;
    }

    var slash = last.lastIndexOf('/');
    var dirPart = slash >= 0 ? (last.slice(0, slash) || '/') : '.';
    var prefix = slash >= 0 ? last.slice(slash + 1) : last;
    var dirNodeObj = resolveNode(dirPart);
    if (!dirNodeObj || dirNodeObj.type !== 'dir') return;

    var cand = Object.keys(dirNodeObj.children).filter(function (k) { return k.indexOf(prefix) === 0; }).sort();
    if (cand.length === 1) {
      var name = cand[0] + (dirNodeObj.children[cand[0]].type === 'dir' ? '/' : '');
      var completedTok = (slash >= 0 ? last.slice(0, slash + 1) : '') + name;
      parts[parts.length - 1] = completedTok;
      inputEl.value = parts.join(' ');
    } else if (cand.length > 1) {
      appendLine(promptEl.textContent, val);
      appendOutput(cand.join('  '), 'out');
    }
  }

  inputEl.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      var cmd = inputEl.value;
      appendLine(promptEl.textContent, cmd);
      if (cmd.trim()) {
        cmdHistory.push(cmd);
        histIndex = cmdHistory.length;
      }
      inputEl.value = '';
      executeCommandLine(cmd);
      checkChallenges(cmd.trim());
      screenEl.scrollTop = screenEl.scrollHeight;
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (histIndex > 0) {
        histIndex--;
        inputEl.value = cmdHistory[histIndex];
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIndex < cmdHistory.length - 1) {
        histIndex++;
        inputEl.value = cmdHistory[histIndex];
      } else {
        histIndex = cmdHistory.length;
        inputEl.value = '';
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      autocomplete();
      screenEl.scrollTop = screenEl.scrollHeight;
    } else if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      outputEl.innerHTML = '';
    } else if (e.ctrlKey && e.key.toLowerCase() === 'c') {
      e.preventDefault();
      appendLine(promptEl.textContent, inputEl.value + '^C');
      inputEl.value = '';
    }
  });

  screenEl.addEventListener('click', function () {
    inputEl.focus();
  });

  challengesEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-ch]');
    if (!b) return;
    activeChallenge = parseInt(b.dataset.ch, 10);
    hintOpen = false;
    renderChallenges();
    inputEl.focus();
  });

  clearBtn.addEventListener('click', function () {
    outputEl.innerHTML = '';
    inputEl.focus();
  });

  resetBtn.addEventListener('click', function () {
    FS = createInitialFS();
    cwd = HOME;
    updatePrompt();
    appendOutput('filesystem reset to initial state.', 'ok');
    inputEl.focus();
  });

  updatePrompt();
  renderChallenges();
  appendOutput('Sandbox Linux 2026.12 — type "help" to list commands or pick a challenge on the left.', 'muted');
  inputEl.focus();
})();
