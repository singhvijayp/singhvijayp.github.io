/* =================================================================
   linux command deck
   ================================================================= */
(function () {
  'use strict';

  var controlsEl = document.getElementById('controls');
  var stageEl = document.getElementById('stage');
  if (!controlsEl || !stageEl) return;

  /* ---------------------------------------------------------------
     question bank
     answer = index (0-based) of the correct option in `options`.
     options are shuffled on screen, so order here doesn't matter.
     `out` is safe, made-up sample output. nothing is ever executed.
  ---------------------------------------------------------------- */
  var TOPICS = ['basics', 'files', 'permissions', 'processes', 'pipes', 'concepts'];

  var QUESTIONS = [
    /* ---------- basics ---------- */
    {
      id: 'pwd', topic: 'basics',
      q: "which command prints the directory you're currently in?",
      options: ['`pwd`', '`cd`', '`whoami`', '`ls`'], answer: 0,
      explain: '`pwd` means "print working directory". it shows your current location as an absolute path.',
      out: '$ pwd\n/home/dev/projects'
    },
    {
      id: 'ls-a', topic: 'basics',
      q: 'what does `ls -a` add to the normal `ls` listing?',
      options: ['hidden files (names starting with a dot)', 'file sizes', 'file owners', 'only directories'], answer: 0,
      explain: '`-a` means "all". it includes entries that start with a dot, plus the special entries `.` (here) and `..` (parent). sizes and owners come from `-l`.',
      out: '$ ls\nnotes.txt  projects\n$ ls -a\n.  ..  .bashrc  notes.txt  projects'
    },
    {
      id: 'cd-up', topic: 'basics',
      q: 'you run `cd ..`. where do you end up?',
      options: ['in the parent directory', 'in your home directory', 'in the root directory `/`', 'in the directory you were in before'], answer: 0,
      explain: '`..` always means "the parent of this directory". going back to the previous directory is `cd -`, and `cd` alone goes home.',
      out: '$ pwd\n/home/dev/projects\n$ cd ..\n$ pwd\n/home/dev'
    },
    {
      id: 'cd-home', topic: 'basics',
      q: 'what does running `cd` with no arguments do?',
      options: ['takes you to your home directory', 'takes you to `/`', 'prints an error', 'does nothing'], answer: 0,
      explain: 'with no argument, `cd` jumps to the directory stored in your `HOME` variable.',
      out: '$ cd /var/log\n$ cd\n$ pwd\n/home/dev'
    },
    {
      id: 'man', topic: 'basics',
      q: 'which command opens the manual page for another command?',
      options: ['`man`', '`cat`', '`which`', '`echo`'], answer: 0,
      explain: '`man ls` opens the manual for `ls`. press `q` to quit, and `/` to search inside the page.',
      out: '$ man ls\nLS(1)            User Commands            LS(1)\n\nNAME\n       ls - list directory contents'
    },
    {
      id: 'whoami', topic: 'basics',
      q: "which command prints the username you're logged in as?",
      options: ['`whoami`', '`uname`', '`hostname`', '`date`'], answer: 0,
      explain: '`whoami` prints your effective username. `uname` describes the system, and `hostname` shows the machine name.',
      out: '$ whoami\ndev'
    },

    /* ---------- files ---------- */
    {
      id: 'mkdir-p', topic: 'files',
      q: 'what does `mkdir -p logs/2026/dec` do that plain `mkdir` would not?',
      options: [
        'creates any missing parent directories along the way',
        'makes the directory private to you',
        'makes the directory read-only',
        'asks for confirmation first'
      ], answer: 0,
      explain: 'without `-p`, `mkdir` fails if `logs/2026` does not exist yet. with `-p`, it builds the whole chain and stays quiet if the directory already exists.',
      out: '$ mkdir -p logs/2026/dec\n$ ls logs/2026\ndec'
    },
    {
      id: 'touch', topic: 'files',
      q: "what does `touch notes.txt` do if `notes.txt` doesn't exist?",
      options: ['creates an empty file', 'prints an error', 'opens a text editor', 'creates a directory'], answer: 0,
      explain: 'if the file exists, `touch` just updates its timestamp. if it does not, it creates an empty file.',
      out: '$ touch notes.txt\n$ ls -l notes.txt\n-rw-r--r-- 1 dev dev 0 Dec 17 01:45 notes.txt'
    },
    {
      id: 'cp', topic: 'files',
      q: 'which command copies `notes.txt` into the `backup/` directory?',
      options: ['`cp notes.txt backup/`', '`mv notes.txt backup/`', '`cat notes.txt backup/`', '`touch notes.txt backup/`'], answer: 0,
      explain: '`cp` copies and leaves the original in place. `mv` would move it, so the original would be gone from its old location.',
      out: '$ cp notes.txt backup/\n$ ls backup\nnotes.txt'
    },
    {
      id: 'mv-rename', topic: 'files',
      q: 'how do you rename `draft.txt` to `final.txt`?',
      options: ['`mv draft.txt final.txt`', '`cp draft.txt final.txt`', '`ln draft.txt final.txt`', '`touch draft.txt final.txt`'], answer: 0,
      explain: 'in Linux, renaming is just moving a file to a new name. `cp` and `ln` would leave `draft.txt` behind.',
      out: '$ ls\ndraft.txt\n$ mv draft.txt final.txt\n$ ls\nfinal.txt'
    },
    {
      id: 'less', topic: 'files',
      q: 'you want to scroll through a long log file and quit when done. which command fits best?',
      options: ['`less app.log`', '`head app.log`', '`touch app.log`', '`echo app.log`'], answer: 0,
      explain: '`less` shows a file one screen at a time. use the arrow keys or space to move, `/` to search, and `q` to quit. `head` only prints the first 10 lines.',
      out: '$ less app.log\n[12:01] server started\n[12:02] listening on port 8080\n...\n(END)'
    },
    {
      id: 'grep-i', topic: 'files',
      q: 'what does the `-i` flag do in `grep -i error app.log`?',
      options: ['ignores upper/lower case', 'inverts the match', 'shows line numbers', 'searches subfolders too'], answer: 0,
      explain: '`-i` makes the search case-insensitive, so `error`, `Error` and `ERROR` all match. inverting is `-v`, line numbers are `-n`, and recursion is `-r`.',
      out: '$ grep -i error app.log\n[12:03] ERROR disk almost full\n[12:07] error: retrying upload'
    },
    {
      id: 'rm-r', topic: 'files',
      q: 'what does `rm -r photos` do?',
      options: [
        'removes the `photos` directory and everything inside it',
        'renames `photos`',
        'removes only the empty folders inside `photos`',
        'moves `photos` to the trash'
      ], answer: 0,
      explain: '`-r` means recursive. there is no trash: removed files are gone, so check the name before you press enter.',
      out: '$ ls\nphotos  notes.txt\n$ rm -r photos\n$ ls\nnotes.txt'
    },

    /* ---------- permissions ---------- */
    {
      id: 'perm-read', topic: 'permissions',
      q: 'in `-rwxr-xr--`, what can "others" (everyone who is not the owner or in the group) do?',
      options: ['read only', 'read and execute', 'read, write and execute', 'nothing'], answer: 0,
      explain: 'the nine characters after the file type are three groups: owner `rwx`, group `r-x`, others `r--`. others only get read.',
      out: '$ ls -l deploy.sh\n-rwxr-xr-- 1 dev team 482 Dec 17 01:45 deploy.sh'
    },
    {
      id: 'chmod-644', topic: 'permissions',
      q: 'what does `chmod 644 notes.txt` set?',
      options: [
        'owner: read + write. group and others: read only',
        'owner: read only. group and others: read + write',
        'everyone: read + write',
        'owner: read + write + execute. others: nothing'
      ], answer: 0,
      explain: 'each digit is one group: owner, group, others. 6 = 4+2 (read+write) and 4 = read.',
      out: '$ chmod 644 notes.txt\n$ ls -l notes.txt\n-rw-r--r-- 1 dev dev 120 Dec 17 01:45 notes.txt'
    },
    {
      id: 'chmod-x', topic: 'permissions',
      q: 'which command makes `run.sh` executable?',
      options: ['`chmod +x run.sh`', '`chown +x run.sh`', '`touch +x run.sh`', '`exec run.sh`'], answer: 0,
      explain: '`chmod` changes permissions, and `+x` adds the execute bit. after that you can run it as `./run.sh`.',
      out: '$ ls -l run.sh\n-rw-r--r-- 1 dev dev 64 Dec 17 01:45 run.sh\n$ chmod +x run.sh\n$ ls -l run.sh\n-rwxr-xr-x 1 dev dev 64 Dec 17 01:45 run.sh'
    },
    {
      id: 'chmod-7', topic: 'permissions',
      q: 'in a `chmod` number, what does the digit `7` mean?',
      options: ['read + write + execute', 'read only', 'write only', 'execute only'], answer: 0,
      explain: 'read = 4, write = 2, execute = 1. add them up: 4 + 2 + 1 = 7.',
      out: 'r = 4\nw = 2\nx = 1\n\n7 = 4 + 2 + 1 = rwx\n6 = 4 + 2     = rw-\n5 = 4     + 1 = r-x'
    },
    {
      id: 'chown', topic: 'permissions',
      q: 'which command changes who owns a file?',
      options: ['`chown`', '`chmod`', '`whoami`', '`passwd`'], answer: 0,
      explain: '`chown` changes the owner (and optionally the group). `chmod` changes what the owner, group and others are allowed to do. changing ownership usually needs `sudo`.',
      out: '$ sudo chown alice report.txt\n$ ls -l report.txt\n-rw-r--r-- 1 alice dev 900 Dec 17 01:45 report.txt'
    },
    {
      id: 'sudo', topic: 'permissions',
      q: 'what does `sudo` do?',
      options: [
        'runs one command with superuser (root) privileges, if you are allowed to',
        'switches to a different directory',
        'shows who is logged in',
        'deletes protected files'
      ], answer: 0,
      explain: '`sudo` runs a single command as root after checking that your account is allowed to. use it only when you need it.',
      out: '$ cat /etc/shadow\ncat: /etc/shadow: Permission denied\n$ sudo cat /etc/shadow\n[sudo] password for dev:'
    },

    /* ---------- processes ---------- */
    {
      id: 'ps-aux', topic: 'processes',
      q: 'which command lists the processes running on the system?',
      options: ['`ps aux`', '`df -h`', '`du -sh`', '`uptime`'], answer: 0,
      explain: '`ps aux` lists processes from all users. `df` is for disk space, `du` for folder sizes, and `uptime` for how long the system has been up.',
      out: '$ ps aux        (trimmed)\nUSER   PID %CPU %MEM COMMAND\nroot     1  0.0  0.1 /sbin/init\ndev   4321  0.2  0.5 node server.js'
    },
    {
      id: 'top', topic: 'processes',
      q: 'which command shows a live, updating view of running processes?',
      options: ['`top`', '`ps`', '`cat`', '`tail`'], answer: 0,
      explain: '`top` refreshes every few seconds and shows CPU and memory use per process. press `q` to quit. `ps` takes one snapshot and exits.',
      out: '$ top           (trimmed)\n  PID USER  %CPU %MEM COMMAND\n 4321 dev    12.0  0.5 node\n  812 root    0.3  0.2 sshd'
    },
    {
      id: 'ctrl-c', topic: 'processes',
      q: 'a command in your terminal is taking forever. what does `Ctrl+C` do?',
      options: [
        'sends an interrupt (SIGINT) to the foreground process',
        'copies the screen contents',
        'pauses the process and keeps it in the background',
        'closes the terminal window'
      ], answer: 0,
      explain: '`Ctrl+C` asks the foreground process to stop. `Ctrl+Z` is the one that suspends it.',
      out: '$ sleep 600\n^C\n$'
    },
    {
      id: 'kill-default', topic: 'processes',
      q: 'which signal does `kill 4321` send by default?',
      options: ['SIGTERM (a polite request to exit)', 'SIGKILL (forced stop)', 'SIGSTOP (pause)', 'SIGHUP (terminal closed)'], answer: 0,
      explain: 'SIGTERM (signal 15) lets the program clean up before it exits. most programs handle it gracefully.',
      out: '$ kill 4321\n$ ps -p 4321\n  PID TTY          TIME CMD'
    },
    {
      id: 'kill-9', topic: 'processes',
      q: 'why is `kill -9` treated as a last resort?',
      options: [
        'the process cannot catch it, so it gets no chance to clean up',
        'it only works on processes you do not own',
        'it pauses the process instead of ending it',
        'it restarts the process automatically'
      ], answer: 0,
      explain: '`-9` is SIGKILL. the kernel ends the process immediately, so temp files, locks and unsaved data may be left behind. try plain `kill` first.',
      out: '$ kill 4321\n$ ps -p 4321\n  PID TTY          TIME CMD\n 4321 ?        00:00:31 node\n$ kill -9 4321'
    },
    {
      id: 'amp', topic: 'processes',
      q: 'what does putting `&` at the end of a command do?',
      options: [
        'runs it in the background so you get your prompt back',
        'runs it twice',
        'runs it as root',
        'hides its output'
      ], answer: 0,
      explain: 'the shell starts the job and immediately returns the prompt. the `[1]` is the job number, followed by the process ID.',
      out: '$ sleep 60 &\n[1] 4410\n$'
    },

    /* ---------- pipes ---------- */
    {
      id: 'pipe-wc', topic: 'pipes',
      q: 'what does `ls | wc -l` print?',
      options: ['the number of entries `ls` lists', 'the number of words in each file', 'the size of the directory', 'the names of the files, sorted'], answer: 0,
      explain: 'the pipe `|` feeds the output of `ls` into `wc`. `wc -l` counts lines, and `ls` prints one entry per line when piped.',
      out: '$ ls\na.txt\nb.txt\nc.txt\n$ ls | wc -l\n3'
    },
    {
      id: 'redirect', topic: 'pipes',
      q: 'what is the difference between `>` and `>>`?',
      options: [
        '`>` overwrites the file, `>>` appends to it',
        '`>` appends, `>>` overwrites',
        '`>` is for output, `>>` is for errors',
        'there is no difference'
      ], answer: 0,
      explain: '`>` replaces the file contents (careful!), and `>>` adds to the end.',
      out: '$ echo one > list.txt\n$ echo two >> list.txt\n$ cat list.txt\none\ntwo'
    },
    {
      id: 'stderr', topic: 'pipes',
      q: 'what does `2>/dev/null` do?',
      options: [
        'throws away error messages (stderr)',
        'throws away normal output (stdout)',
        'saves errors to a file called `null`',
        'runs the command twice'
      ], answer: 0,
      explain: 'file descriptor 2 is stderr. `/dev/null` is a special file that discards everything written to it.',
      out: "$ ls missing\nls: cannot access 'missing': No such file or directory\n$ ls missing 2>/dev/null\n$"
    },
    {
      id: 'sort-uniq', topic: 'pipes',
      q: 'why do people usually run `sort` before `uniq`?',
      options: [
        '`uniq` only collapses duplicates that sit next to each other',
        '`uniq` crashes on unsorted input',
        '`sort` makes `uniq` run faster than it otherwise could',
        '`uniq` only works on numbers'
      ], answer: 0,
      explain: '`uniq` compares each line only with the line right before it. sorting first puts identical lines together.',
      out: "$ printf 'a\\nb\\na\\n' | uniq\na\nb\na\n$ printf 'a\\nb\\na\\n' | sort | uniq\na\nb"
    },

    /* ---------- concepts ---------- */
    {
      id: 'everything-file', topic: 'concepts',
      q: 'what does "everything is a file" mean in Linux?',
      options: [
        'devices, directories and even some system info are accessed through the file interface',
        'every file must be executable',
        'you can only store data in text files',
        'every program is stored in one big file'
      ], answer: 0,
      explain: 'the same tools (`cat`, `ls`, redirection) work on regular files, devices like `/dev/null`, and info like `/proc/cpuinfo`. one idea, many uses.',
      out: '$ ls -l /dev/null\ncrw-rw-rw- 1 root root 1, 3 Dec 17 01:45 /dev/null'
    },
    {
      id: 'etc', topic: 'concepts',
      q: 'what lives in `/etc`?',
      options: ['system-wide configuration files', 'temporary files', 'each user\'s personal documents', 'running processes'], answer: 0,
      explain: '`/etc` holds configuration for the system and its services. your personal files live in `/home`, and temp files in `/tmp`.',
      out: '$ ls /etc | head -4\nhostname\nhosts\npasswd\nssh'
    },
    {
      id: 'path', topic: 'concepts',
      q: 'what is the `PATH` environment variable?',
      options: [
        'a list of directories the shell searches for commands',
        'the path of your current directory',
        'the location of your home directory',
        'a list of files you recently opened'
      ], answer: 0,
      explain: 'when you type `ls`, the shell looks through each directory in `PATH`, in order, until it finds a program with that name. directories are separated by colons.',
      out: '$ echo $PATH\n/usr/local/bin:/usr/bin:/bin'
    },
    {
      id: 'abs-path', topic: 'concepts',
      q: 'which of these is an absolute path?',
      options: ['`/home/dev/notes.txt`', '`projects/notes.txt`', '`./notes.txt`', '`../dev/notes.txt`'], answer: 0,
      explain: 'an absolute path starts at the root `/` and means the same thing wherever you are. the others are relative to your current directory.',
      out: '/home/dev/notes.txt    absolute\nprojects/notes.txt     relative\n./notes.txt            relative (here)\n../dev/notes.txt       relative (up one)'
    },
    {
      id: 'tilde', topic: 'concepts',
      q: 'what does `~` stand for in a path like `~/projects`?',
      options: ['your home directory', 'the root directory', 'the current directory', 'the parent directory'], answer: 0,
      explain: 'the shell expands `~` to your home directory before running the command, so `~/projects` is `/home/dev/projects` for the user `dev`.',
      out: '$ echo ~\n/home/dev\n$ echo ~/projects\n/home/dev/projects'
    },
    {
      id: 'root-dir', topic: 'concepts',
      q: 'what is `/` (a single slash) in Linux?',
      options: [
        'the root of the whole filesystem tree',
        "the root user's home directory",
        'your home directory',
        'the folder for temporary files'
      ], answer: 0,
      explain: 'every file and directory lives somewhere under `/`. the root user\'s home is a different place, `/root`.',
      out: '$ ls /\nbin  etc  home  root  tmp  usr  var'
    }
  ];

  /* ---------------------------------------------------------------
     tiny helpers
  ---------------------------------------------------------------- */
  function h(tag, props) {
    var n = document.createElement(tag);
    props = props || {};
    Object.keys(props).forEach(function (k) {
      var v = props[k];
      if (v === false || v == null) return;
      if (k === 'class') n.className = v;
      else if (k === 'text') n.textContent = v;
      else if (k.indexOf('on') === 0) n.addEventListener(k.slice(2), v);
      else if (v === true) n.setAttribute(k, '');
      else n.setAttribute(k, v);
    });
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c == null || c === false) continue;
      n.append(typeof c === 'object' ? c : document.createTextNode(String(c)));
    }
    return n;
  }

  // renders `inline code` (text between backticks) safely, no innerHTML
  function rich(text) {
    var frag = document.createDocumentFragment();
    String(text).split('`').forEach(function (part, i) {
      if (!part) return;
      frag.append(i % 2 ? h('code', {}, part) : document.createTextNode(part));
    });
    return frag;
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* ---------------------------------------------------------------
     saved progress: which cards need another review
  ---------------------------------------------------------------- */
  var STORE_KEY = 'linux-command-deck-v1';
  var validIds = {};
  QUESTIONS.forEach(function (q) { validIds[q.id] = true; });

  function loadReview() {
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      if (!raw) return [];
      var p = JSON.parse(raw);
      return (p && Array.isArray(p.review) ? p.review : []).filter(function (id) { return validIds[id]; });
    } catch (e) { return []; }
  }
  function saveReview() {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify({ review: Array.from(reviewSet) }));
    } catch (e) { /* storage unavailable: progress just lasts for this visit */ }
  }
  var reviewSet = new Set(loadReview());

  function reviewCount(topic) {
    return QUESTIONS.filter(function (q) {
      return (topic === 'all' || q.topic === topic) && reviewSet.has(q.id);
    }).length;
  }

  /* ---------------------------------------------------------------
     state
  ---------------------------------------------------------------- */
  var state = {
    topic: 'all',
    mode: 'all',        // 'all' | 'review'
    queue: [],
    pos: 0,
    score: 0,
    answered: false,
    picked: -1,
    choices: [],
    done: false
  };

  function current() { return state.queue[state.pos]; }

  function prepareQuestion() {
    var q = current();
    state.choices = shuffle(q.options.map(function (t, i) { return { text: t, correct: i === q.answer }; }));
    state.answered = false;
    state.picked = -1;
  }

  function startSession(focusId) {
    var pool = QUESTIONS.filter(function (q) {
      if (state.topic !== 'all' && q.topic !== state.topic) return false;
      if (state.mode === 'review' && !reviewSet.has(q.id)) return false;
      return true;
    });
    state.queue = shuffle(pool);
    state.pos = 0;
    state.score = 0;
    state.done = false;
    if (state.queue.length) prepareQuestion();
    render(focusId);
  }

  function choose(i) {
    if (state.answered || state.done || !state.choices[i]) return;
    var q = current();
    state.answered = true;
    state.picked = i;
    if (state.choices[i].correct) {
      state.score++;
      reviewSet.delete(q.id);
    } else {
      reviewSet.add(q.id);
    }
    saveReview();
    render('next-btn');
  }

  function next() {
    if (!state.answered || state.done) return;
    state.pos++;
    if (state.pos >= state.queue.length) {
      state.done = true;
      render('again-btn');
    } else {
      prepareQuestion();
      render('q-text');
    }
  }

  function toggleFlag() {
    if (!state.answered || state.done) return;
    var id = current().id;
    if (reviewSet.has(id)) reviewSet.delete(id); else reviewSet.add(id);
    saveReview();
    render('flag-btn');
  }

  /* ---------------------------------------------------------------
     rendering
  ---------------------------------------------------------------- */
  function renderControls() {
    controlsEl.textContent = '';

    var topicRow = h('div', { class: 'row', role: 'group', 'aria-label': 'topic' });
    ['all'].concat(TOPICS).forEach(function (t) {
      topicRow.append(h('button', {
        class: 'chip', type: 'button', id: 'chip-' + t,
        'aria-pressed': state.topic === t ? 'true' : 'false',
        onclick: function () { state.topic = t; startSession('chip-' + t); }
      }, t));
    });

    var rc = reviewCount(state.topic);
    var modeRow = h('div', { class: 'row', role: 'group', 'aria-label': 'mode' },
      h('button', {
        class: 'chip mode', type: 'button', id: 'mode-all',
        'aria-pressed': state.mode === 'all' ? 'true' : 'false',
        onclick: function () { state.mode = 'all'; startSession('mode-all'); }
      }, 'all cards'),
      h('button', {
        class: 'chip mode', type: 'button', id: 'mode-review',
        'aria-pressed': state.mode === 'review' ? 'true' : 'false',
        onclick: function () { state.mode = 'review'; startSession('mode-review'); }
      }, 'needs review (' + rc + ')')
    );

    controlsEl.append(topicRow, modeRow);
  }

  function renderEmpty() {
    var msg = state.mode === 'review'
      ? "nothing to review here. cards you miss or flag will show up in this mode."
      : 'no cards in this topic yet.';
    stageEl.append(
      h('section', { class: 'card done' },
        h('p', { class: 'big', text: 'all clear.' }),
        h('p', { text: msg }),
        state.mode === 'review'
          ? h('button', {
            class: 'btn primary', type: 'button', id: 'again-btn',
            onclick: function () { state.mode = 'all'; startSession('mode-all'); }
          }, 'back to all cards')
          : null
      )
    );
  }

  function renderDone() {
    var total = state.queue.length;
    var rc = reviewCount(state.topic);
    var line = state.score === total
      ? 'perfect run. nice.'
      : rc > 0
        ? rc + ' card' + (rc === 1 ? '' : 's') + ' marked for another look.'
        : 'solid. nothing left to review.';

    stageEl.append(
      h('section', { class: 'card done' },
        h('div', { class: 'bar' }, h('span', { style: 'width:100%' })),
        h('p', { class: 'big', text: state.score + ' / ' + total }),
        h('p', { text: line }),
        h('div', { class: 'actions' },
          h('button', {
            class: 'btn primary', type: 'button', id: 'again-btn',
            onclick: function () { startSession('again-btn'); }
          }, 'go again'),
          rc > 0 && state.mode !== 'review'
            ? h('button', {
              class: 'btn', type: 'button',
              onclick: function () { state.mode = 'review'; startSession('mode-review'); }
            }, 'review flagged (' + rc + ')')
            : null
        )
      )
    );
  }

  function renderQuestion() {
    var q = current();
    var total = state.queue.length;
    var pct = Math.round(((state.pos + (state.answered ? 1 : 0)) / total) * 100);

    var choicesEl = h('div', { class: 'choices', role: 'group', 'aria-label': 'answer choices' });
    state.choices.forEach(function (c, i) {
      var cls = 'choice';
      var mark = '';
      if (state.answered) {
        if (c.correct) { cls += ' correct'; mark = ' (correct answer)'; }
        else if (i === state.picked) { cls += ' wrong'; mark = ' (your answer, incorrect)'; }
        else cls += ' dim';
      }
      var btn = h('button', {
        class: cls, type: 'button',
        disabled: state.answered,
        'aria-label': null,
        onclick: function () { choose(i); }
      },
        h('span', { class: 'key', 'aria-hidden': 'true' }, String(i + 1)),
        h('span', { class: 'txt' }, rich(c.text)),
        mark ? h('span', { class: 'sr', style: 'position:absolute;left:-9999px' }, mark) : null
      );
      choicesEl.append(btn);
    });

    var card = h('section', { class: 'card' },
      h('div', { class: 'meta' },
        h('span', { class: 'tag' }, q.topic),
        h('span', {}, (state.pos + 1) + ' / ' + total + ' · ' + state.score + ' correct')
      ),
      h('div', { class: 'bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(pct), 'aria-label': 'session progress' },
        h('span', { style: 'width:' + pct + '%' })
      ),
      h('h2', { class: 'q', id: 'q-text', tabindex: '-1' }, rich(q.q)),
      choicesEl
    );

    if (state.answered) {
      var ok = state.choices[state.picked].correct;
      var flagged = reviewSet.has(q.id);
      var fb = h('div', { class: 'feedback', 'aria-live': 'polite' },
        h('p', { class: 'verdict ' + (ok ? 'ok' : 'no') }, ok ? 'correct.' : 'not quite.'),
        h('p', { class: 'explain' }, rich(q.explain))
      );
      if (q.out) fb.append(h('pre', { class: 'out', 'aria-label': 'sample output' }, q.out));
      fb.append(
        h('div', { class: 'actions' },
          h('button', { class: 'btn primary', type: 'button', id: 'next-btn', onclick: next },
            state.pos + 1 >= total ? 'finish' : 'next →'),
          h('button', {
            class: 'btn', type: 'button', id: 'flag-btn',
            'aria-pressed': flagged ? 'true' : 'false',
            onclick: toggleFlag
          }, flagged ? 'flagged for review ✓' : 'flag for review')
        )
      );
      card.append(fb);
    }

    stageEl.append(card);
  }

  function render(focusId) {
    renderControls();
    stageEl.textContent = '';
    if (!state.queue.length) renderEmpty();
    else if (state.done) renderDone();
    else renderQuestion();

    if (focusId) {
      var el = document.getElementById(focusId);
      if (el && typeof el.focus === 'function') el.focus({ preventScroll: focusId !== 'q-text' && focusId !== 'next-btn' ? true : false });
    }
  }

  /* ---------------------------------------------------------------
     keyboard
  ---------------------------------------------------------------- */
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (state.done || !state.queue.length) return;

    if (e.key >= '1' && e.key <= '4') {
      if (!state.answered) { e.preventDefault(); choose(Number(e.key) - 1); }
    } else if (state.answered && (e.key === 'ArrowRight' || e.key === 'n')) {
      e.preventDefault(); next();
    } else if (state.answered && (e.key === 'f' || e.key === 'F')) {
      e.preventDefault(); toggleFlag();
    }
  });

  startSession();
})();

/* =================================================================
   protocol postcards
   ================================================================= */
(function () {
  'use strict';

  if (!document.querySelector('[data-diagram="dns"]')) return;

  /* ---------------------------------------------------------------
     postcard data
  ---------------------------------------------------------------- */
  var NS = 'http://www.w3.org/2000/svg';
  var FONT = 'Comfortaa,system-ui,sans-serif';

  var DATA = {
    dns: {
      actors: ['you', 'resolver', 'root', '.test tld', 'example.test'],
      steps: [
        { f: 0, t: 1, q: 1, title: 'ask for the address', note: 'your browser asks the resolver where example.test lives.', msg: '<em>query</em>  example.test  type A' },
        { f: 1, t: 2, q: 1, title: 'ask a root server', note: 'the resolver has no answer cached, so it starts at the top.', msg: '<em>query</em>  example.test  type A' },
        { f: 2, t: 1, q: 0, title: 'root points to .test', note: 'the root does not know the address. it names the servers in charge of .test.', msg: '<em>referral</em>  .test  ->  a.nic.test\n            a.nic.test  =  198.51.100.1' },
        { f: 1, t: 3, q: 1, title: 'ask the .test servers', note: 'same question, one level down.', msg: '<em>query</em>  example.test  type A' },
        { f: 3, t: 1, q: 0, title: 'tld points to the owner', note: 'the .test servers name who runs example.test.', msg: '<em>referral</em>  example.test  ->  ns1.example.test\n            ns1.example.test  =  198.51.100.53' },
        { f: 1, t: 4, q: 1, title: "ask the owner's server", note: 'now the resolver asks the server that holds the real records.', msg: '<em>query</em>  example.test  type A' },
        { f: 4, t: 1, q: 0, title: 'the real answer', note: 'the authoritative server returns the address and how long it may be reused.', msg: '<em>answer</em>  example.test  300  IN  A  203.0.113.42\n            ttl = 300 seconds' },
        { f: 1, t: 0, q: 0, title: 'answer comes back to you', note: 'the resolver caches the result and hands it over. your browser can now connect.', msg: '<em>answer</em>  203.0.113.42\n            cached for 300 seconds' }
      ]
    },
    http: {
      actors: ['browser', 'server'],
      steps: [
        { f: 0, t: 1, q: 1, short: 'syn', title: 'knock on the door', note: 'tcp handshake, part 1. the browser asks to open a connection.', msg: '<em>tcp syn</em>  seq=1000\n         to 203.0.113.42 port 80' },
        { f: 1, t: 0, q: 0, short: 'syn-ack', title: 'door opens', note: 'part 2. the server agrees and sends its own starting number.', msg: '<em>tcp syn-ack</em>  seq=5000  ack=1001' },
        { f: 0, t: 1, q: 1, short: 'ack', title: 'connection ready', note: 'part 3. the browser confirms. both sides can now send data.', msg: '<em>tcp ack</em>  ack=5001\nconnection open' },
        { f: 0, t: 1, q: 1, short: 'GET /hello.html', title: 'ask for the page', note: 'a plain text request: a method, a path, and a few headers.', msg: '<em>GET</em> /hello.html HTTP/1.1\nHost: example.test\nAccept: text/html' },
        { f: 1, t: 0, q: 0, short: '200 ok + html', title: 'server replies', note: 'a status code, headers about the content, a blank line, then the content itself.', msg: 'HTTP/1.1 <em>200 OK</em>\nContent-Type: text/html\nContent-Length: 32\n\n<h1>hello from example.test</h1>' }
      ]
    }
  };

  var OSI_NAMES = ['application', 'presentation', 'session', 'transport', 'network', 'data link', 'physical'];
  var OSI_UNITS = ['data', 'data', 'data', 'segment', 'packet', 'frame', 'bits'];
  var OSI_COLS = ['#ff8fa3', '#ffa98f', '#ffc98f', '#e6e08f', '#a8e08f', '#8fe0c8', '#8fc4ff'];
  var OSI_CHIPS = [
    { l: 2, t: 'mac', c: 5 },
    { l: 3, t: 'ip', c: 4 },
    { l: 4, t: 'tcp', c: 3 },
    { l: 5, t: 'sess', c: 2 }
  ];
  var OSI_STEPS = [
    { title: 'the app writes the message', note: 'you type a message and press send. the chat app packs it into a small structured message.', msg: '<em>data</em>  {"to":"phone","text":"dinner at 8?"}' },
    { title: 'encode and encrypt', note: 'text becomes bytes, then gets scrambled so only the phone can read it.', msg: '<em>data</em>  utf-8 text -> encrypted\n9f 3a c1 77 04 e8 5b 2d ...' },
    { title: 'keep the conversation open', note: 'a session tracks which chat this belongs to and keeps the link alive.', msg: '<em>data</em>  session id 7c21  state open' },
    { title: 'split and label for delivery', note: 'tcp adds ports so the right app gets it, and numbers so pieces arrive in order.', msg: '<em>segment</em>  src port 51234  dst port 7000\nseq 1  flags PSH,ACK  len 41' },
    { title: 'add addresses', note: 'ip stamps the sender and receiver addresses so routers know where it is going.', msg: '<em>packet</em>  src 192.168.1.20  dst 192.168.1.35\nttl 64  protocol tcp' },
    { title: 'frame it for the next hop', note: 'the data link adds hardware addresses for the next device on this network, and a check value to spot damage.', msg: '<em>frame</em>  dst mac aa:bb:cc:44:55:66\nsrc mac aa:bb:cc:11:22:33\ncheck value 0x5e1c' },
    { title: 'send it as a signal', note: "the wifi chip turns bits into radio waves. the phone's chip turns them back into bits.", msg: '<em>bits</em>  1011 0010 0110 1100 ...\nsent as radio waves, 5 ghz wifi' }
  ];

  /* ---------------------------------------------------------------
     svg & text helpers
  ---------------------------------------------------------------- */
  function el(name, attrs, parent) {
    var node = document.createElementNS(NS, name);
    for (var k in attrs) node.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(node);
    return node;
  }

  function esc(msg) {
    return msg
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/&lt;em>|<em>/g, '<em>')
      .replace(/&lt;\/em>/g, '</em>');
  }

  function createStepItem(num, title, subtitle, note, msg, onPick) {
    var li = document.createElement('li');
    li.className = 'step';

    var btn = document.createElement('button');
    btn.type = 'button';

    var badge = document.createElement('span');
    badge.className = 'n';
    badge.textContent = num;

    var body = document.createElement('span');
    var heading = document.createElement('span');
    heading.className = 't';
    heading.textContent = title;

    var who = document.createElement('span');
    who.className = 'who';
    who.textContent = subtitle;

    var desc = document.createElement('span');
    desc.className = 'note';
    desc.textContent = note;

    heading.appendChild(who);
    body.appendChild(heading);
    body.appendChild(desc);
    btn.appendChild(badge);
    btn.appendChild(body);

    var pre = document.createElement('pre');
    pre.innerHTML = esc(msg);

    li.appendChild(btn);
    li.appendChild(pre);
    btn.addEventListener('click', onPick);
    return li;
  }

  /* ---------------------------------------------------------------
     sequence diagrams (dns & http)
  ---------------------------------------------------------------- */
  function drawSequence(box, id) {
    var d = DATA[id];
    var n = d.actors.length;
    var W = 400;
    var rowH = n > 2 ? 42 : 54;
    var top = 58;
    var H = top + d.steps.length * rowH + 8;
    var mx = n > 2 ? 44 : 70;
    var gap = (W - 2 * mx) / (n - 1);
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, 'aria-hidden': 'true', focusable: 'false' });
    var xs = d.actors.map(function (_, i) { return mx + i * gap; });

    d.actors.forEach(function (name, i) {
      var x = xs[i];
      var w = Math.max(60, name.length * 7.2 + 22);
      el('line', { x1: x, y1: 38, x2: x, y2: H - 4, stroke: 'var(--pp-guide)', 'stroke-width': 1.5, 'stroke-dasharray': '3 5' }, svg);
      el('rect', { x: x - w / 2, y: 8, width: w, height: 28, rx: 14, fill: 'var(--pp-surface)', stroke: 'var(--c)', 'stroke-width': 1.5 }, svg);
      var t = el('text', { x: x, y: 26, 'text-anchor': 'middle', fill: 'var(--pp-text)', 'font-size': 11, 'font-weight': 700, 'font-family': FONT }, svg);
      t.textContent = name;
    });

    d.steps.forEach(function (s, i) {
      var g = el('g', { 'data-i': i, class: 'arrow' }, svg);
      var y = top + i * rowH + rowH / 2 - 4;
      var x1 = xs[s.f];
      var x2 = xs[s.t];
      var dir = x2 > x1 ? 1 : -1;
      var ex = x2 - dir * 3;
      var tip = x2 - dir * 9;

      el('line', { x1: x1 + dir * 3, y1: y, x2: tip + dir * 1, y2: y, class: 'ln', stroke: 'var(--c)', 'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-dasharray': s.q ? 'none' : '6 5' }, g);
      el('path', { d: 'M' + ex + ' ' + y + ' L' + (ex - dir * 9) + ' ' + (y - 5) + ' L' + (ex - dir * 9) + ' ' + (y + 5) + ' Z', fill: 'var(--c)', class: 'hd' }, g);

      var mxp = (x1 + x2) / 2;
      if (Math.abs(x2 - x1) >= 150 && s.short) {
        var lt = el('text', { x: mxp, y: y - 12, 'text-anchor': 'middle', fill: 'var(--pp-label)', 'font-size': 10.5, 'font-family': FONT }, g);
        lt.textContent = s.short;
        el('circle', { cx: x1 + dir * 20, cy: y, r: 0 }, g);
      }

      var bx = Math.abs(x2 - x1) >= 150 ? x1 + dir * 22 : mxp;
      el('circle', { cx: bx, cy: y, r: 10, fill: 'var(--pp-badge)', stroke: 'var(--c)', 'stroke-width': 1.5, class: 'bd' }, g);
      var nt = el('text', { x: bx, y: y + 3.8, 'text-anchor': 'middle', 'font-size': 10.5, 'font-weight': 700, fill: 'var(--c)', 'font-family': FONT, class: 'bt' }, g);
      nt.textContent = i + 1;
    });

    box.appendChild(svg);
    return svg;
  }

  function buildSequence(id) {
    var box = document.querySelector('[data-diagram="' + id + '"]');
    var list = document.querySelector('[data-steps="' + id + '"]');
    var d = DATA[id];
    var svg = drawSequence(box, id);
    var items = [];

    function pick(k) {
      items.forEach(function (li, i) {
        var on = i === k;
        li.setAttribute('data-on', on ? '1' : '0');
        li.firstChild.setAttribute('aria-expanded', on ? 'true' : 'false');
      });
      svg.querySelectorAll('.arrow').forEach(function (g, i) {
        var on = i === k;
        g.style.opacity = on ? '1' : '.4';
        g.querySelector('.ln').setAttribute('stroke-width', on ? 4 : 2.5);
        g.querySelector('.bd').setAttribute('fill', on ? 'var(--c)' : 'var(--pp-badge)');
        g.querySelector('.bt').setAttribute('fill', on ? 'var(--pp-on-accent)' : 'var(--c)');
      });
    }

    d.steps.forEach(function (s, i) {
      var li = createStepItem(
        i + 1,
        s.title,
        d.actors[s.f] + '  to  ' + d.actors[s.t],
        s.note,
        s.msg,
        function () { pick(i); }
      );
      list.appendChild(li);
      items.push(li);
    });

    svg.querySelectorAll('.arrow').forEach(function (g, i) {
      g.style.cursor = 'pointer';
      g.addEventListener('click', function () { pick(i); });
    });

    pick(0);
  }

  /* ---------------------------------------------------------------
     osi model stack & chips
  ---------------------------------------------------------------- */
  function buildOsi() {
    var box = document.querySelector('[data-diagram="osi"]');
    var list = document.querySelector('[data-steps="osi"]');
    var chipBox = document.getElementById('osi-chips');
    var W = 400;
    var rowH = 44;
    var bh = 36;
    var top = 52;
    var H = top + 7 * rowH + 36;
    var bw = 168;
    var lx = 8;
    var rx = 224;
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, 'aria-hidden': 'true', focusable: 'false' });

    [['laptop', lx + bw / 2], ['phone', rx + bw / 2]].forEach(function (d) {
      el('rect', { x: d[1] - 40, y: 8, width: 80, height: 28, rx: 14, fill: 'var(--pp-surface)', stroke: 'var(--c)', 'stroke-width': 1.5 }, svg);
      var t = el('text', { x: d[1], y: 26, 'text-anchor': 'middle', fill: 'var(--pp-text)', 'font-size': 11, 'font-weight': 700, 'font-family': FONT }, svg);
      t.textContent = d[0];
    });

    var rows = [];
    for (var i = 0; i < 7; i++) {
      var y = top + i * rowH;
      var col = OSI_COLS[i];
      var layer = 7 - i;
      var g = el('g', { 'data-i': i, style: 'cursor:pointer' }, svg);
      var peer = el('line', {
        x1: lx + bw, y1: y + bh / 2, x2: rx, y2: y + bh / 2,
        stroke: col, 'stroke-width': i === 6 ? 3 : 1.5,
        'stroke-dasharray': i === 6 ? 'none' : '4 4',
        opacity: i === 6 ? 1 : .5, 'stroke-linecap': 'round'
      }, g);

      var row = { peer: peer, bars: [], txt: [], chev: [], col: col };
      [0, 1].forEach(function (side) {
        var x = side ? rx : lx;
        var r = el('rect', { x: x, y: y, width: bw, height: bh, rx: 12, fill: 'var(--pp-surface)', stroke: col, 'stroke-width': 1.5 }, g);
        var t = el('text', { x: x + 14, y: y + 22.5, fill: 'var(--pp-text)', 'font-size': 11.5, 'font-weight': 700, 'font-family': FONT }, g);
        t.textContent = layer + '  ' + OSI_NAMES[i];
        var cx = x + bw - 18;
        var cy = y + bh / 2;
        var dPath = side
          ? 'M' + (cx - 5) + ' ' + (cy + 3) + ' L' + cx + ' ' + (cy - 3) + ' L' + (cx + 5) + ' ' + (cy + 3)
          : 'M' + (cx - 5) + ' ' + (cy - 3) + ' L' + cx + ' ' + (cy + 3) + ' L' + (cx + 5) + ' ' + (cy - 3);
        var c = el('path', { d: dPath, fill: 'none', stroke: col, 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
        row.bars.push(r);
        row.txt.push(t);
        row.chev.push(c);
      });
      rows.push(row);
    }

    var air = el('text', { x: 200, y: top + 6 * rowH + bh + 16, 'text-anchor': 'middle', fill: 'var(--pp-muted)', 'font-size': 10, 'font-family': FONT }, svg);
    air.textContent = 'wifi';
    box.appendChild(svg);

    function renderChips(k) {
      var layer = 7 - k;
      var out = [];
      OSI_CHIPS.forEach(function (d) { if (layer <= d.l) out.push([d.t, OSI_COLS[d.c]]); });
      out.push([layer === 7 ? 'msg' : 'msg*', OSI_COLS[layer === 7 ? 0 : 1]]);
      if (layer <= 2) out.push(['fcs', OSI_COLS[5]]);
      if (layer === 1) out.push(['~ wifi ~', OSI_COLS[6]]);

      chipBox.innerHTML = '';
      out.forEach(function (o) {
        var s = document.createElement('span');
        s.className = 'chip';
        s.style.background = o[1];
        s.textContent = o[0];
        chipBox.appendChild(s);
      });

      var note = document.createElement('span');
      note.style.cssText = 'color:var(--pp-muted);font-weight:400;padding:6px 4px';
      note.textContent = layer === 7 ? '' : '* encrypted';
      chipBox.appendChild(note);
    }

    var items = [];
    function pick(k) {
      items.forEach(function (li, i) {
        li.setAttribute('data-on', i === k ? '1' : '0');
        li.firstChild.setAttribute('aria-expanded', i === k ? 'true' : 'false');
      });
      rows.forEach(function (r, i) {
        var on = i === k;
        r.bars.forEach(function (b, s) {
          b.setAttribute('fill', on ? r.col : 'var(--pp-surface)');
          b.setAttribute('stroke-width', on ? 2.5 : 1.5);
          b.style.opacity = on ? '1' : '.7';
          r.txt[s].setAttribute('fill', on ? '#0b0b10' : 'var(--pp-text)');
          r.chev[s].setAttribute('stroke', on ? '#0b0b10' : r.col);
        });
        if (i !== 6) {
          r.peer.setAttribute('stroke-dasharray', on ? 'none' : '4 4');
          r.peer.setAttribute('opacity', on ? 1 : .5);
          r.peer.setAttribute('stroke-width', on ? 3 : 1.5);
        }
      });
      renderChips(k);
    }

    OSI_STEPS.forEach(function (s, i) {
      var li = createStepItem(
        7 - i,
        s.title,
        'layer ' + (7 - i) + ' ' + OSI_NAMES[i] + '  ·  unit: ' + OSI_UNITS[i],
        s.note,
        s.msg,
        function () { pick(i); }
      );
      li.style.setProperty('--c', OSI_COLS[i]);
      list.appendChild(li);
      items.push(li);
    });

    svg.querySelectorAll('g[data-i]').forEach(function (g) {
      g.addEventListener('click', function () { pick(+g.getAttribute('data-i')); });
    });

    pick(0);
  }

  /* ---------------------------------------------------------------
     init
  ---------------------------------------------------------------- */
  buildSequence('dns');
  buildSequence('http');
  buildOsi();
})();

/* =================================================================
   security learning journal
   ================================================================= */
(function () {
  'use strict';

  if (!document.getElementById('note-form') || !document.getElementById('notes')) return;

  /* ---------------------------------------------------------------
     storage & state
  ---------------------------------------------------------------- */
  var KEY = 'security-journal-v1';
  var $ = function (id) { return document.getElementById(id); };
  var state = { notes: [], questions: [], filter: 'all', seeded: false };

  function load() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (raw) {
        var d = JSON.parse(raw);
        if (d && Array.isArray(d.notes)) {
          state.notes = d.notes;
          state.questions = Array.isArray(d.questions) ? d.questions : [];
          state.seeded = !!d.seeded;
          return;
        }
      }
    } catch (e) { /* storage unavailable */ }
    state.notes = [
      {
        id: 'ex1',
        topic: 'sql injection',
        lab: 'example lab',
        summary: 'untrusted input ends up inside a database query. parameterised queries keep data and commands separate. still unsure how second-order injection differs.',
        ts: Date.now(),
        example: true
      },
      {
        id: 'ex2',
        topic: 'cross-site scripting',
        lab: 'example lab',
        summary: 'a page reflects or stores user input without encoding, so it runs as script in another visitor\u2019s browser. next: compare output encoding with content security policy.',
        ts: Date.now() - 1,
        example: true
      }
    ];
    state.questions = [
      {
        id: 'exq1',
        text: 'when does input validation help, and when is output encoding the real fix?',
        done: false
      }
    ];
    save();
  }

  function save() {
    try {
      window.localStorage.setItem(KEY, JSON.stringify({
        notes: state.notes,
        questions: state.questions,
        seeded: true
      }));
    } catch (e) { /* storage unavailable */ }
  }

  /* ---------------------------------------------------------------
     helpers
  ---------------------------------------------------------------- */
  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function fmt(ts) {
    try {
      return new Date(ts).toLocaleDateString(undefined, {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      }).toLowerCase();
    } catch (e) {
      return '';
    }
  }

  function topics() {
    var seen = {};
    state.notes.forEach(function (n) { seen[n.topic.toLowerCase()] = 1; });
    return Object.keys(seen).sort();
  }

  /* ---------------------------------------------------------------
     rendering
  ---------------------------------------------------------------- */
  function renderChips() {
    var box = $('chips');
    box.textContent = '';
    var list = ['all'].concat(topics());
    if (list.indexOf(state.filter) < 0) state.filter = 'all';

    list.forEach(function (t) {
      var b = el('button', 'chip', t);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(state.filter === t));
      b.onclick = function () { state.filter = t; render(); };
      box.appendChild(b);
    });

    var dl = $('topic-list');
    dl.textContent = '';
    topics().forEach(function (t) {
      var opt = document.createElement('option');
      opt.value = t;
      dl.appendChild(opt);
    });
  }

  function renderNotes() {
    var q = $('search').value.trim().toLowerCase();
    var out = state.notes.filter(function (n) {
      if (state.filter !== 'all' && n.topic.toLowerCase() !== state.filter) return false;
      if (!q) return true;
      return (n.topic + ' ' + n.lab + ' ' + n.summary).toLowerCase().indexOf(q) >= 0;
    }).sort(function (a, b) { return b.ts - a.ts; });

    var ul = $('notes');
    ul.textContent = '';
    $('count').textContent = state.notes.length ? (out.length + ' of ' + state.notes.length + ' notes') : '';

    if (!out.length) {
      var msg = state.notes.length
        ? 'no notes match. try another search or topic.'
        : 'no notes yet. save your first one above.';
      ul.appendChild(el('li', 'empty', msg));
      return;
    }

    out.forEach(function (n) {
      var li = el('li', 'note');
      li.appendChild(el('h3', null, n.topic.toLowerCase()));
      li.appendChild(el('p', null, n.summary));

      var meta = el('div', 'meta');
      meta.appendChild(el('span', 'tag', '#' + n.topic.toLowerCase().replace(/\s+/g, '-')));
      meta.appendChild(el('span', null, 'from ' + n.lab));
      meta.appendChild(el('span', null, fmt(n.ts)));
      if (n.example) meta.appendChild(el('span', 'ex', 'example'));
      meta.appendChild(el('span', 'spacer'));

      var del = el('button', 'btn ghost', 'delete');
      del.type = 'button';
      del.setAttribute('aria-label', 'delete note ' + n.topic);
      del.onclick = function () {
        state.notes = state.notes.filter(function (x) { return x.id !== n.id; });
        save();
        render();
      };

      meta.appendChild(del);
      li.appendChild(meta);
      ul.appendChild(li);
    });
  }

  function renderQs() {
    var ul = $('qs');
    ul.textContent = '';
    if (!state.questions.length) {
      ul.appendChild(el('li', 'empty', 'no open questions.'));
      return;
    }

    state.questions.forEach(function (x) {
      var li = el('li', 'q' + (x.done ? ' done' : ''));
      var c = document.createElement('input');
      c.type = 'checkbox';
      c.checked = !!x.done;
      c.setAttribute('aria-label', 'mark answered');
      c.onchange = function () { x.done = c.checked; save(); renderQs(); };

      var s = el('span', null, x.text);
      var del = el('button', 'btn ghost', 'remove');
      del.type = 'button';
      del.onclick = function () {
        state.questions = state.questions.filter(function (y) { return y.id !== x.id; });
        save();
        renderQs();
      };

      li.appendChild(c);
      li.appendChild(s);
      li.appendChild(del);
      ul.appendChild(li);
    });
  }

  function render() {
    renderChips();
    renderNotes();
    renderQs();
  }

  /* ---------------------------------------------------------------
     events
  ---------------------------------------------------------------- */
  $('note-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var t = $('note-topic').value.trim();
    var l = $('note-lab').value.trim();
    var s = $('note-summary').value.trim();
    if (!t || !l || !s) return;

    state.notes.push({ id: uid(), topic: t, lab: l, summary: s, ts: Date.now() });
    save();
    $('note-topic').value = '';
    $('note-lab').value = '';
    $('note-summary').value = '';
    state.filter = 'all';
    $('search').value = '';
    render();
  });

  $('q-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = $('q-input').value.trim();
    if (!v) return;
    state.questions.unshift({ id: uid(), text: v, done: false });
    save();
    $('q-input').value = '';
    renderQs();
  });

  $('search').addEventListener('input', renderNotes);

  $('copy').addEventListener('click', function () {
    var txt = state.notes.map(function (n) {
      return n.topic + ' (' + n.lab + ', ' + fmt(n.ts) + ')\n' + n.summary;
    }).join('\n\n') + (
        state.questions.length
          ? '\n\nquestions\n' + state.questions.map(function (q) { return (q.done ? '[x] ' : '[ ] ') + q.text; }).join('\n')
          : ''
      );
    var note = $('copied');
    try {
      navigator.clipboard.writeText(txt).then(
        function () { note.textContent = 'copied'; },
        function () { note.textContent = 'copy was blocked'; }
      );
    } catch (e) {
      note.textContent = 'copy was blocked';
    }
    setTimeout(function () { note.textContent = ''; }, 2500);
  });

  /* ---------------------------------------------------------------
     init
  ---------------------------------------------------------------- */
  load();
  render();
})();

/* =================================================================
   daily habit audit (20-question survey)
   ================================================================= */
(function () {
  'use strict';

  var stageEl = document.getElementById('ha-survey');
  if (!stageEl) return;

  /* ---------------------------------------------------------------
     20-question bank across 5 pillars (each option scored 0..3)
  ---------------------------------------------------------------- */
  var STORE_KEY = 'daily-habit-audit-v2';
  var HISTORY_KEY = 'daily-habit-audit-history-v1';
  var MAX_HISTORY = 30;

  var PILLARS = [
    {
      id: 'sleep', label: 'sleep', color: 'var(--ha-sleep)',
      items: [
        {
          id: 'wake',
          q: 'how consistent is your wake-up time across the week?',
          effort: 'quick win', impact: 3,
          win: 'anchor one wake-up window',
          tip: 'keep wake times within a 30-minute window for 7 days — your body clock aligns far faster than chasing early bedtimes.',
          options: [
            { score: 0, label: 'changes by 2+ hours', sub: 'big weekday/weekend swing' },
            { score: 1, label: 'shifts by 1–2 hours', sub: 'irregular mornings' },
            { score: 2, label: 'within ~45 minutes', sub: 'mostly steady' },
            { score: 3, label: 'same time daily', sub: 'within 15–30 minutes' }
          ]
        },
        {
          id: 'duration',
          q: 'on a typical night, how much actual sleep do you get?',
          effort: 'medium', impact: 3,
          win: 'protect a 7+ hour sleep window',
          tip: 'set a bedtime alarm 45 minutes before sleep instead of waiting until you feel exhausted.',
          options: [
            { score: 0, label: 'under 5.5 hours' },
            { score: 1, label: '5.5 to 6.5 hours' },
            { score: 2, label: '6.5 to 7.5 hours' },
            { score: 3, label: '7.5 to 9 hours' }
          ]
        },
        {
          id: 'screens',
          q: 'when do you usually put your phone or laptop away before sleep?',
          effort: 'easy', impact: 2,
          win: 'park screens 30 min earlier',
          tip: 'charge your phone across the room and swap the last half hour for music, reading, or stretching.',
          options: [
            { score: 0, label: 'right before closing my eyes' },
            { score: 1, label: 'about 10–20 min before' },
            { score: 2, label: '30–45 min before' },
            { score: 3, label: '1 hour+ screen-free' }
          ]
        },
        {
          id: 'caffeine',
          q: 'when is your last coffee, tea, energy drink, or cola?',
          effort: 'quick win', impact: 3,
          win: 'move your caffeine cutoff to 2 pm',
          tip: 'caffeine can stay active 8+ hours later and quietly flatten deep sleep even when you fall asleep fine.',
          options: [
            { score: 0, label: 'after 5 pm' },
            { score: 1, label: 'between 2 pm and 5 pm' },
            { score: 2, label: 'before 2 pm' },
            { score: 3, label: 'morning only / none' }
          ]
        }
      ]
    },
    {
      id: 'energy', label: 'energy', color: 'var(--ha-energy)',
      items: [
        {
          id: 'sun',
          q: 'do you get outdoor daylight within an hour of waking up?',
          effort: 'quick win', impact: 3,
          win: 'catch morning daylight outside',
          tip: '5–15 minutes of real sky light (even cloudy) wakes up alertness now and improves melatonin timing tonight.',
          options: [
            { score: 0, label: 'rarely go outside early' },
            { score: 1, label: 'mostly through a window' },
            { score: 2, label: '5–10 min outdoors' },
            { score: 3, label: '15+ min outdoors' }
          ]
        },
        {
          id: 'water',
          q: 'how steady is your water intake across the day?',
          effort: 'easy', impact: 2,
          win: 'hydrate before your first drink',
          tip: 'leave a filled bottle on your desk at night so the first 500 ml takes zero willpower.',
          options: [
            { score: 0, label: 'only when very thirsty' },
            { score: 1, label: 'a couple of glasses' },
            { score: 2, label: 'fairly steady' },
            { score: 3, label: 'water on waking + steady' }
          ]
        },
        {
          id: 'move',
          q: 'how much intentional movement or exercise fits into most days?',
          effort: 'easy', impact: 3,
          win: 'lock in one 15–20 min daily walk',
          tip: 'attach a short walk right after lunch or work — consistency beats waiting for perfect gym days.',
          options: [
            { score: 0, label: 'mostly sitting all day' },
            { score: 1, label: 'light chores or stretching' },
            { score: 2, label: '20–40 min brisk activity' },
            { score: 3, label: '45+ min workout or sport' }
          ]
        },
        {
          id: 'meals',
          q: 'how often do your meals keep your energy steady instead of crashing?',
          effort: 'medium', impact: 2,
          win: 'upgrade one meal with protein',
          tip: 'add eggs, curd, paneer, dal, or nuts to your first meal to smooth out afternoon fog and sugar swings.',
          options: [
            { score: 0, label: 'mostly skipped or sugary/fried' },
            { score: 1, label: 'hit or miss each day' },
            { score: 2, label: 'mostly balanced meals' },
            { score: 3, label: 'protein + whole foods daily' }
          ]
        }
      ]
    },
    {
      id: 'mood', label: 'mood & mind', color: 'var(--ha-mood)',
      items: [
        {
          id: 'outside',
          q: 'how much guilt-free, screen-free downtime do you get daily?',
          effort: 'easy', impact: 2,
          win: 'carve out 15 screen-free minutes',
          tip: 'take one walk, chai break, or reading pause without bringing a screen along.',
          options: [
            { score: 0, label: 'almost none' },
            { score: 1, label: 'under 10 minutes' },
            { score: 2, label: '15–30 minutes' },
            { score: 3, label: '30+ minutes daily' }
          ]
        },
        {
          id: 'social',
          q: 'how connected do you feel to friends or family on a typical week?',
          effort: 'easy', impact: 2,
          win: 'send one real check-in',
          tip: 'swap five minutes of passive scrolling for one quick voice note, call, or in-person chat.',
          options: [
            { score: 0, label: 'pretty isolated lately' },
            { score: 1, label: 'quick texts only' },
            { score: 2, label: 'a few real chats' },
            { score: 3, label: 'regular meaningful catch-ups' }
          ]
        },
        {
          id: 'winddown',
          q: 'do you have a clear finish line where work or study truly stops?',
          effort: 'quick win', impact: 2,
          win: 'create a 2-minute shutdown ritual',
          tip: 'write tomorrow\u2019s top 2 priorities, close loose tabs, and physically step away from your desk.',
          options: [
            { score: 0, label: 'never really switches off' },
            { score: 1, label: 'often spills into bedtime' },
            { score: 2, label: 'mostly stops on time' },
            { score: 3, label: 'clean cutoff every evening' }
          ]
        },
        {
          id: 'stress',
          q: 'when stress spikes, do you have a go-to way to reset your head?',
          effort: 'easy', impact: 2,
          win: 'try 4 slow breaths on stress spikes',
          tip: 'a 60-second pause (inhale 4s, exhale 6s) lowers tension faster than pushing straight through.',
          options: [
            { score: 0, label: 'i just spiral or doomscroll' },
            { score: 1, label: 'distract myself until it fades' },
            { score: 2, label: 'sometimes step back & reset' },
            { score: 3, label: 'reliable reset habit' }
          ]
        }
      ]
    },
    {
      id: 'focus', label: 'focus & friction', color: 'var(--ha-focus)',
      items: [
        {
          id: 'phone-away',
          q: 'where does your phone sit while you study, code, or read?',
          effort: 'quick win', impact: 3,
          win: 'move the phone out of arm\u2019s reach',
          tip: 'even a silent phone on the desk drains attention — putting it in a drawer or another room works noticeably better.',
          options: [
            { score: 0, label: 'right beside me, lighting up' },
            { score: 1, label: 'face down within reach' },
            { score: 2, label: 'silent in a bag or drawer' },
            { score: 3, label: 'in another room' }
          ]
        },
        {
          id: 'notifs',
          q: 'how noisy are your phone and laptop notifications right now?',
          effort: 'quick win', impact: 3,
          win: 'silence non-human notifications',
          tip: 'turn off banners and badges for everything except calls, direct messages, and calendar reminders.',
          options: [
            { score: 0, label: 'everything pings constantly' },
            { score: 1, label: 'some muted, still noisy' },
            { score: 2, label: 'mostly quiet during focus' },
            { score: 3, label: 'only real people & alerts' }
          ]
        },
        {
          id: 'blocks',
          q: 'how often do you stick to one task without switching tabs?',
          effort: 'easy', impact: 2,
          win: 'run one 25-minute single-task block',
          tip: 'pick a single finishable step, close extra tabs, and wait until the timer rings before checking anything else.',
          options: [
            { score: 0, label: 'jumping every few minutes' },
            { score: 1, label: 'rarely past 10 minutes' },
            { score: 2, label: '20–30 min stretches' },
            { score: 3, label: '45+ min deep blocks' }
          ]
        },
        {
          id: 'prep',
          q: 'do you set up tomorrow\u2019s workspace or first task the night before?',
          effort: 'easy', impact: 2,
          win: 'do a 2-minute evening reset',
          tip: 'clear your desk, fill your water bottle, and name the very first task so mornings need zero decision energy.',
          options: [
            { score: 0, label: 'never — wing it each morning' },
            { score: 1, label: 'only before big deadlines' },
            { score: 2, label: 'most weeknights' },
            { score: 3, label: 'part of my nightly routine' }
          ]
        }
      ]
    },
    {
      id: 'recovery', label: 'recovery & environment', color: 'var(--ha-recovery)',
      items: [
        {
          id: 'breaks',
          q: 'during long desk sessions, how often do you stand up and rest your eyes?',
          effort: 'quick win', impact: 2,
          win: 'add micro-breaks every hour',
          tip: 'stand for 60 seconds and look 20 feet away once an hour — prevents neck stiffness and mental drag.',
          options: [
            { score: 0, label: 'sit 3+ hours straight' },
            { score: 1, label: 'only when sore or tired' },
            { score: 2, label: 'roughly every 60–90 min' },
            { score: 3, label: 'regular stretch & eye breaks' }
          ]
        },
        {
          id: 'room',
          q: 'how sleep-friendly is your bedroom (dark, quiet, cool)?',
          effort: 'easy', impact: 2,
          win: 'make your bedroom darker & cooler',
          tip: 'even tiny fixes — masking stray LEDs, cracking a window, or a cheap sleep mask — noticeably cut wake-ups.',
          options: [
            { score: 0, label: 'bright, warm, or noisy' },
            { score: 1, label: 'one thing keeps bugging me' },
            { score: 2, label: 'mostly comfortable' },
            { score: 3, label: 'dialed in: dark, cool, quiet' }
          ]
        },
        {
          id: 'evening-light',
          q: 'do you dim harsh overhead lights in the evening?',
          effort: 'quick win', impact: 2,
          win: 'switch to warm lamps after 9 pm',
          tip: 'dimming bright ceiling bulbs at night cues your brain to wind down without needing strict discipline.',
          options: [
            { score: 0, label: 'bright overheads till bed' },
            { score: 1, label: 'only dim at the last minute' },
            { score: 2, label: 'often use softer light' },
            { score: 3, label: 'warm, dim evening lighting' }
          ]
        },
        {
          id: 'late-meals',
          q: 'how close to bedtime do you finish your last heavy meal?',
          effort: 'easy', impact: 2,
          win: 'finish dinner 2+ hours before bed',
          tip: 'going to bed while digesting a heavy meal raises heart rate overnight and leaves mornings sluggish.',
          options: [
            { score: 0, label: 'late snacking right before bed' },
            { score: 1, label: 'about 1 hour before' },
            { score: 2, label: '2 hours before' },
            { score: 3, label: '3+ hours before sleep' }
          ]
        }
      ]
    }
  ];

  var STEPS = [];
  PILLARS.forEach(function (p) {
    p.items.forEach(function (item) {
      STEPS.push({ pillar: p, item: item });
    });
  });

  var RING_CIRCUMFERENCE = 2 * Math.PI * 52;

  /* ---------------------------------------------------------------
     state & helpers
  ---------------------------------------------------------------- */
  var state = {
    view: 'intro',     // 'intro' | 'question' | 'results' | 'history'
    prevView: 'intro', // return target when closing history
    openId: null,      // expanded saved entry id
    viewingSaved: null,// saved entry currently shown in full analysis
    dir: 'next',       // 'next' | 'prev'
    index: 0,
    answers: {},       // item.id -> option index
    advancing: false,
    timer: null
  };

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function loadHistory() {
    try {
      var raw = window.localStorage.getItem(HISTORY_KEY);
      if (raw) {
        var list = JSON.parse(raw);
        if (Array.isArray(list)) return list;
      }
      // Migrate single v2 saved score if present
      var oldRaw = window.localStorage.getItem(STORE_KEY);
      if (oldRaw) {
        var old = JSON.parse(oldRaw);
        if (old && typeof old.score === 'number') {
          var migrated = [{
            id: 'legacy-1',
            score: old.score,
            date: old.date || 'saved',
            time: '',
            answered: 20,
            tier: tierFor(old.score).label,
            pillars: [],
            wins: []
          }];
          window.localStorage.setItem(HISTORY_KEY, JSON.stringify(migrated));
          return migrated;
        }
      }
      return [];
    } catch (e) {
      return [];
    }
  }

  function saveHistory(list) {
    try {
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, MAX_HISTORY)));
      return true;
    } catch (e) {
      return false;
    }
  }

  function loadLast() {
    var list = loadHistory();
    return list.length ? list[0] : null;
  }

  function openHistory(fromView) {
    clearAdvanceTimer();
    state.viewingSaved = null;
    state.prevView = fromView || state.view;
    state.dir = 'next';
    state.view = 'history';
    var list = loadHistory();
    state.openId = list.length ? list[0].id : null;
    render();
  }

  function openSavedAnalysis(entry) {
    clearAdvanceTimer();
    state.viewingSaved = entry;
    state.dir = 'next';
    state.view = 'results';
    render();
  }

  function optScore(item, optIdx) {
    var opt = item.options[optIdx];
    return opt ? opt.score : 0;
  }

  function computeMetrics() {
    var answered = 0;
    var earned = 0;
    var possible = 0;
    var pillarStats = [];

    PILLARS.forEach(function (p) {
      var pEarned = 0;
      var pPossible = 0;
      var pDone = 0;
      p.items.forEach(function (item) {
        if (Object.prototype.hasOwnProperty.call(state.answers, item.id)) {
          var s = optScore(item, state.answers[item.id]);
          pEarned += s;
          pPossible += 3;
          pDone++;
          earned += s;
          possible += 3;
          answered++;
        }
      });
      var pct = pPossible ? Math.round((pEarned / pPossible) * 100) : 0;
      pillarStats.push({ pillar: p, earned: pEarned, possible: pPossible, done: pDone, pct: pct });
    });

    var score100 = possible ? Math.round((earned / possible) * 100) : 0;
    return { answered: answered, earned: earned, possible: possible, score: score100, pillars: pillarStats };
  }

  function tierFor(score) {
    if (score >= 82) return { label: 'thriving baseline', line: 'your core routines are working together well. focus on protecting them and tweaking just one small edge.' };
    if (score >= 65) return { label: 'solid — easy upgrades ahead', line: 'you already have strong anchors in place. fixing one or two friction points should lift energy and focus noticeably.' };
    if (score >= 45) return { label: 'high-leverage room to grow', line: 'several daily habits are dragging against each other. don\u2019t overhaul everything — pick the top quick win below for one week.' };
    return { label: 'reset mode — start tiny', line: 'you don\u2019t need a strict routine right now. pick one tiny anchor habit (daylight, water, or a phone-free wind-down) and make it effortless.' };
  }

  function pillarStatus(pct, done) {
    if (!done) return 'skipped';
    if (pct >= 80) return 'strong';
    if (pct >= 55) return 'steady';
    return 'focus here';
  }

  function buildInsights() {
    var insights = [];
    var scoreOf = function (id) {
      if (!Object.prototype.hasOwnProperty.call(state.answers, id)) return null;
      var found = STEPS.find(function (s) { return s.item.id === id; });
      return found ? optScore(found.item, state.answers[id]) : null;
    };

    var caf = scoreOf('caffeine');
    var dur = scoreOf('duration');
    if (caf !== null && dur !== null && caf <= 1 && dur <= 1) {
      insights.push({
        title: 'sleep-debt + late caffeine loop',
        body: 'short sleep drives afternoon caffeine, and late caffeine reduces deep sleep tonight. moving your cutoff to 2 pm breaks the loop fastest.'
      });
    }

    var sun = scoreOf('sun');
    var scr = scoreOf('screens');
    var elight = scoreOf('evening-light');
    if ((sun !== null && sun <= 1) && ((scr !== null && scr <= 1) || (elight !== null && elight <= 1))) {
      insights.push({
        title: 'light signals are flipped',
        body: 'dim mornings plus bright evenings confuse your internal clock. step outside briefly after waking and dim overheads after 9 pm.'
      });
    }

    var ph = scoreOf('phone-away');
    var nf = scoreOf('notifs');
    if ((ph !== null && ph <= 1) && (nf !== null && nf <= 1)) {
      insights.push({
        title: 'focus tax from notification drag',
        body: 'keeping a noisy phone within reach forces dozens of tiny context switches every hour. silence non-human pings and park it out of sight.'
      });
    }

    var mv = scoreOf('move');
    var brk = scoreOf('breaks');
    if ((mv !== null && mv <= 1) && (brk !== null && brk <= 1)) {
      insights.push({
        title: 'sedentary slump pattern',
        body: 'long stretches of sitting without breaks stall circulation and alertness. one short walk plus 60-second hourly stand-ups help right away.'
      });
    }

    var wd = scoreOf('winddown');
    var lm = scoreOf('late-meals');
    if ((wd !== null && wd <= 1) || (lm !== null && lm <= 1)) {
      insights.push({
        title: 'blurred evening recovery',
        body: 'your brain and body stay in daytime mode right up to bedtime. a clear stop-work cue and earlier dinner make falling asleep smoother.'
      });
    }

    var soc = scoreOf('social');
    var out = scoreOf('outside');
    if ((soc !== null && soc <= 1) && (out !== null && out <= 1)) {
      insights.push({
        title: 'low offline recharge',
        body: 'most downtime is happening solo on screens. one short offline walk or quick real conversation adds a disproportionate mood lift.'
      });
    }

    if (!insights.length) {
      insights.push({
        title: 'no major compounding drag detected',
        body: 'your answers don\u2019t show two habits actively pulling each other down. keep your best anchors steady and pick one upgrade from the list below.'
      });
    }
    return insights.slice(0, 3);
  }

  function topWins() {
    var candidates = [];
    STEPS.forEach(function (entry) {
      if (!Object.prototype.hasOwnProperty.call(state.answers, entry.item.id)) return;
      var idx = state.answers[entry.item.id];
      var s = optScore(entry.item, idx);
      if (s >= 3) return;
      var effortBonus = entry.item.effort === 'quick win' ? 3 : (entry.item.effort === 'easy' ? 2 : 0);
      var priority = (3 - s) * 10 + entry.item.impact * 3 + effortBonus;
      candidates.push({
        pillar: entry.pillar,
        item: entry.item,
        currentLabel: entry.item.options[idx].label,
        targetLabel: entry.item.options[entry.item.options.length - 1].label,
        priority: priority
      });
    });
    candidates.sort(function (a, b) { return b.priority - a.priority; });
    return candidates.slice(0, 4);
  }

  function clearAdvanceTimer() {
    if (state.timer) {
      clearTimeout(state.timer);
      state.timer = null;
    }
    state.advancing = false;
  }

  function goToNext() {
    clearAdvanceTimer();
    state.dir = 'next';
    if (state.index + 1 >= STEPS.length) {
      state.view = 'results';
    } else {
      state.index++;
    }
    render();
  }

  function goBack() {
    clearAdvanceTimer();
    state.dir = 'prev';
    if (state.view === 'results') {
      state.view = 'question';
      state.index = STEPS.length - 1;
      render();
      return;
    }
    if (state.view === 'question') {
      if (state.index === 0) state.view = 'intro';
      else state.index--;
      render();
    }
  }

  function pickAnswer(optIdx, btn) {
    if (state.view !== 'question' || state.advancing) return;
    var step = STEPS[state.index];
    if (!step.item.options[optIdx]) return;
    state.answers[step.item.id] = optIdx;
    if (btn) {
      stageEl.querySelectorAll('.ha-choice').forEach(function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
    }
    state.advancing = true;
    state.timer = setTimeout(goToNext, 220);
  }

  /* ---------------------------------------------------------------
     rendering
  ---------------------------------------------------------------- */
  function makeTrack(pct, color) {
    var track = el('div', 'ha-track');
    track.setAttribute('aria-hidden', 'true');
    var fill = el('span');
    fill.style.width = pct + '%';
    if (color) stageEl.style.setProperty('--c', color);
    else stageEl.style.removeProperty('--c');
    track.appendChild(fill);
    return track;
  }

  function renderIntro() {
    stageEl.textContent = '';
    stageEl.appendChild(makeTrack(0, 'var(--ha-accent)'));

    var body = el('div', 'ha-step-body ha-step-enter');
    body.appendChild(el('p', 'ha-prompt', '20 quick questions. zero fluff.'));
    body.appendChild(el('p', 'ha-intro-copy', 'answer based on your typical week — each question adapts its choices so it feels natural. at the end you\u2019ll get a /100 score, pillar breakdown, pattern analysis, low-hanging fruit, and a 7-day starter plan.'));

    var pills = el('div', 'ha-legend');
    PILLARS.forEach(function (p) {
      var pill = el('span', 'ha-pill');
      var dot = el('span', 'ha-dot');
      dot.style.background = p.color;
      pill.appendChild(dot);
      pill.appendChild(document.createTextNode(p.label));
      pills.appendChild(pill);
    });
    body.appendChild(pills);

    var last = loadLast();
    if (last) {
      body.appendChild(el('p', 'ha-last', 'last saved check-in: ' + last.score + '/100 (' + (last.date || 'saved') + ')'));
    }

    var history = loadHistory();
    var nav = el('div', 'ha-nav');
    var startBtn = el('button', 'btn', 'start survey →');
    startBtn.type = 'button';
    startBtn.addEventListener('click', function () {
      state.dir = 'next';
      state.view = 'question';
      state.index = 0;
      render();
    });
    nav.appendChild(startBtn);

    if (history.length) {
      var right = el('div', 'ha-nav-right');
      var histBtn = el('button', 'btn ghost', 'view saved (' + history.length + ')');
      histBtn.type = 'button';
      histBtn.addEventListener('click', function () { openHistory('intro'); });
      right.appendChild(histBtn);
      nav.appendChild(right);
    }
    body.appendChild(nav);

    stageEl.appendChild(body);
  }

  function renderQuestion() {
    var step = STEPS[state.index];
    var pct = Math.round((state.index / STEPS.length) * 100);
    stageEl.textContent = '';
    stageEl.appendChild(makeTrack(pct, step.pillar.color));

    var wrap = el('div', 'ha-step-body ' + (state.dir === 'prev' ? 'ha-step-prev' : 'ha-step-next'));

    var meta = el('div', 'ha-meta');
    var tag = el('span', 'ha-pillar-tag');
    tag.appendChild(el('span', 'ha-dot'));
    tag.appendChild(document.createTextNode(step.pillar.label));
    meta.appendChild(tag);

    var dots = el('div', 'ha-step-dots');
    dots.setAttribute('aria-hidden', 'true');
    var pillarStart = PILLARS.indexOf(step.pillar) * 4;
    for (var d = 0; d < 4; d++) {
      var gIdx = pillarStart + d;
      var cls = 'ha-sdot' + (gIdx === state.index ? ' now' : (gIdx < state.index ? ' done' : ''));
      dots.appendChild(el('span', cls));
    }
    meta.appendChild(dots);

    meta.appendChild(el('span', '', (state.index + 1) + ' / ' + STEPS.length));
    wrap.appendChild(meta);

    wrap.appendChild(el('p', 'ha-prompt', step.item.q));

    var choices = el('div', 'ha-choices');
    choices.setAttribute('role', 'group');
    choices.setAttribute('aria-label', step.item.q);
    var savedIdx = Object.prototype.hasOwnProperty.call(state.answers, step.item.id)
      ? state.answers[step.item.id]
      : null;

    step.item.options.forEach(function (opt, idx) {
      var btn = el('button', 'ha-choice');
      btn.type = 'button';
      btn.setAttribute('aria-pressed', savedIdx === idx ? 'true' : 'false');
      btn.appendChild(el('span', 'ha-key', String(idx + 1)));

      var txt = el('span', 'ha-choice-text');
      txt.appendChild(el('span', '', opt.label));
      if (opt.sub) txt.appendChild(el('span', 'ha-choice-sub', opt.sub));
      btn.appendChild(txt);

      btn.addEventListener('click', function () { pickAnswer(idx, btn); });
      choices.appendChild(btn);
    });
    wrap.appendChild(choices);

    var nav = el('div', 'ha-nav');
    var backBtn = el('button', 'btn ghost', '← back');
    backBtn.type = 'button';
    backBtn.addEventListener('click', goBack);
    nav.appendChild(backBtn);

    var right = el('div', 'ha-nav-right');
    var skipBtn = el('button', 'btn ghost', state.index + 1 === STEPS.length ? 'see analysis →' : 'skip →');
    skipBtn.type = 'button';
    skipBtn.addEventListener('click', goToNext);
    right.appendChild(skipBtn);
    nav.appendChild(right);
    wrap.appendChild(nav);

    stageEl.appendChild(wrap);
  }

  function animateNumber(targetEl, endVal) {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      targetEl.textContent = String(endVal);
      return;
    }
    var start = performance.now();
    var dur = 750;
    function tick(now) {
      var t = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - t, 3);
      targetEl.textContent = String(Math.round(endVal * eased));
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function renderResults() {
    var saved = state.viewingSaved;
    var metrics;
    var wins;
    var insights;
    var last = null;

    if (saved) {
      if (saved.answers && typeof saved.answers === 'object') {
        var liveAnswers = state.answers;
        state.answers = saved.answers;
        metrics = computeMetrics();
        wins = topWins();
        insights = buildInsights();
        state.answers = liveAnswers;
      } else {
        metrics = {
          answered: saved.answered || STEPS.length,
          score: saved.score || 0,
          pillars: (saved.pillars || []).map(function (p) {
            return { pillar: { id: p.id, label: p.label, color: p.color || 'var(--ha-accent)' }, pct: p.pct || 0, done: p.done || 0 };
          })
        };
        wins = (saved.wins || []).map(function (w) {
          return {
            pillar: { label: w.pillar || '', color: 'var(--ha-accent)' },
            item: { win: w.win, effort: w.effort || 'quick win', tip: w.tip || '' },
            currentLabel: w.currentLabel || '',
            targetLabel: w.targetLabel || ''
          };
        });
        insights = saved.insights || [{
          title: 'earlier check-in snapshot',
          body: 'this saved run was recorded before full answer snapshots were enabled. retake and save again to store full pattern analysis.'
        }];
      }
      var allHist = loadHistory();
      var sIdx = allHist.findIndex(function (x) { return x.id === saved.id; });
      if (sIdx >= 0 && allHist[sIdx + 1]) last = allHist[sIdx + 1];
    } else {
      metrics = computeMetrics();
      wins = topWins();
      insights = buildInsights();
      last = loadLast();
    }

    var tier = tierFor(metrics.score);
    var activePillars = metrics.pillars.filter(function (p) { return p.done > 0; });
    var strongest = activePillars.slice().sort(function (a, b) { return b.pct - a.pct; })[0];
    var weakest = activePillars.slice().sort(function (a, b) { return a.pct - b.pct; })[0];

    stageEl.textContent = '';
    stageEl.appendChild(makeTrack(100, 'var(--ha-accent)'));

    var wrap = el('div', 'ha-step-body ha-step-enter');

    // Hero with animated SVG ring
    var hero = el('div', 'ha-hero');
    var ringWrap = el('div', 'ha-ring');
    var svgNS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 124 124');
    var bgCircle = document.createElementNS(svgNS, 'circle');
    bgCircle.setAttribute('class', 'ha-ring-bg');
    bgCircle.setAttribute('cx', '62');
    bgCircle.setAttribute('cy', '62');
    bgCircle.setAttribute('r', '52');
    var fgCircle = document.createElementNS(svgNS, 'circle');
    fgCircle.setAttribute('class', 'ha-ring-fg');
    fgCircle.setAttribute('cx', '62');
    fgCircle.setAttribute('cy', '62');
    fgCircle.setAttribute('r', '52');
    fgCircle.setAttribute('stroke-dasharray', String(RING_CIRCUMFERENCE));
    fgCircle.setAttribute('stroke-dashoffset', String(RING_CIRCUMFERENCE));
    svg.appendChild(bgCircle);
    svg.appendChild(fgCircle);
    ringWrap.appendChild(svg);

    var ringLabel = el('div', 'ha-ring-label');
    var numEl = el('span', 'ha-ring-num', '0');
    ringLabel.appendChild(numEl);
    ringLabel.appendChild(el('span', 'ha-ring-sub', 'of 100'));
    ringWrap.appendChild(ringLabel);
    hero.appendChild(ringWrap);

    var copy = el('div', 'ha-hero-copy');
    var eyebrowText = saved
      ? 'saved check-in · ' + saved.date + (saved.time ? ' · ' + saved.time : '')
      : (metrics.answered < STEPS.length ? 'survey snapshot (' + metrics.answered + '/' + STEPS.length + ' answered)' : 'your survey analysis');
    copy.appendChild(el('span', 'ha-eyebrow', eyebrowText));
    copy.appendChild(el('h2', 'ha-tier-title', tier.label));
    var summaryText = tier.line;
    if (strongest && weakest && strongest.pillar.id !== weakest.pillar.id) {
      summaryText += ' strongest area: ' + strongest.pillar.label + ' (' + strongest.pct + '%). biggest opportunity: ' + weakest.pillar.label + ' (' + weakest.pct + '%).';
    }
    copy.appendChild(el('p', 'ha-summary', summaryText));

    if (last) {
      var diff = metrics.score - last.score;
      var dCls = 'ha-delta' + (diff > 0 ? ' up' : (diff < 0 ? ' down' : ''));
      var refLabel = saved ? 'previous check-in' : 'last check-in';
      var dTxt = diff === 0 ? 'same as ' + refLabel + ' (' + last.date + ')' : (diff > 0 ? '+' : '') + diff + ' pts vs ' + refLabel + ' (' + last.date + ')';
      copy.appendChild(el('span', dCls, dTxt));
    }
    hero.appendChild(copy);
    wrap.appendChild(hero);

    // Pillar breakdown
    var secPillars = el('div', 'ha-section');
    secPillars.appendChild(el('h3', '', 'pillar breakdown'));
    var pillarsGrid = el('div', 'ha-pillars');
    metrics.pillars.forEach(function (ps, i) {
      var card = el('div', 'ha-pillar');
      card.style.setProperty('--c', ps.pillar.color);
      card.style.animationDelay = (i * 55) + 'ms';
      var pt = el('div', 'ha-pillar-top');
      pt.appendChild(el('span', '', ps.pillar.label));
      var rightMeta = el('span', '', '');
      rightMeta.appendChild(el('b', '', ps.done ? (ps.pct + '%') : '—'));
      rightMeta.appendChild(el('span', 'ha-pillar-status', ' · ' + pillarStatus(ps.pct, ps.done)));
      pt.appendChild(rightMeta);

      var bar = el('div', 'ha-pillar-bar');
      var fill = el('span');
      bar.appendChild(fill);
      card.appendChild(pt);
      card.appendChild(bar);
      pillarsGrid.appendChild(card);

      requestAnimationFrame(function () {
        setTimeout(function () { fill.style.width = ps.pct + '%'; }, 60 + i * 60);
      });
    });
    secPillars.appendChild(pillarsGrid);
    wrap.appendChild(secPillars);

    // Pattern analysis
    var secInsights = el('div', 'ha-section');
    secInsights.appendChild(el('h3', '', 'patterns spotted'));
    var insList = el('ul', 'ha-insights');
    insights.forEach(function (ins) {
      var li = el('li', 'ha-insight');
      li.appendChild(el('b', '', ins.title));
      li.appendChild(el('p', '', ins.body));
      insList.appendChild(li);
    });
    secInsights.appendChild(insList);
    wrap.appendChild(secInsights);

    // Low-hanging fruit recommendations
    var secWins = el('div', 'ha-section');
    secWins.appendChild(el('h3', '', 'low-hanging fruit (recommended first)'));
    secWins.appendChild(el('p', 'ha-note', 'ranked by gap, real-world payoff, and how easy it is to change this week:'));
    var winsList = el('ul', 'ha-wins');
    if (!wins.length) {
      var empty = el('li', 'ha-win');
      empty.appendChild(el('b', '', 'nothing urgent flagged.'));
      empty.appendChild(el('p', '', 'your answered habits look strong across the board — keep protecting what already works.'));
      winsList.appendChild(empty);
    } else {
      wins.forEach(function (w, i) {
        var li = el('li', 'ha-win');
        li.style.setProperty('--c', w.pillar.color);
        li.style.animationDelay = (i * 65) + 'ms';
        var head = el('div', 'ha-win-head');
        head.appendChild(el('b', '', w.item.win));
        head.appendChild(el('span', 'ha-effort', w.pillar.label + ' · ' + w.item.effort));
        li.appendChild(head);
        if (w.currentLabel && w.targetLabel) {
          li.appendChild(el('span', 'ha-shift', w.currentLabel + '  →  ' + w.targetLabel));
        }
        if (w.item.tip) {
          li.appendChild(el('p', '', w.item.tip));
        }
        winsList.appendChild(li);
      });
    }
    secWins.appendChild(winsList);
    wrap.appendChild(secWins);

    // 7-day starter plan
    if (wins.length) {
      var secPlan = el('div', 'ha-section');
      secPlan.appendChild(el('h3', '', '7-day starter plan'));
      var planGrid = el('div', 'ha-plan');
      var labels = ['today', 'days 2–4', 'days 5–7'];
      var defaults = [
        { win: 'keep it light', tip: 'pick the one habit above that feels easiest and notice how you feel tomorrow.' },
        { win: 'repeat & protect', tip: 'tie your new habit to an existing anchor (right after waking, lunch, or dinner).' },
        { win: 'review & adjust', tip: 'retake this survey in a week and see which pillar nudged up first.' }
      ];
      for (var pIdx = 0; pIdx < 3; pIdx++) {
        var src = wins[pIdx] ? { win: wins[pIdx].item.win, tip: wins[pIdx].item.tip } : defaults[pIdx];
        var stepCard = el('div', 'ha-plan-step');
        stepCard.appendChild(el('small', '', labels[pIdx]));
        stepCard.appendChild(el('b', '', src.win));
        stepCard.appendChild(el('p', '', src.tip));
        planGrid.appendChild(stepCard);
      }
      secPlan.appendChild(planGrid);
      wrap.appendChild(secPlan);
    }

    // Actions
    var feedback = el('span', 'ha-saved');
    feedback.setAttribute('aria-live', 'polite');
    function flash(msg) {
      feedback.textContent = msg;
      setTimeout(function () { feedback.textContent = ''; }, 2200);
    }

    var actions = el('div', 'ha-actions');
    if (saved) {
      var backSavedBtn = el('button', 'btn', '← back to saved');
      backSavedBtn.type = 'button';
      backSavedBtn.addEventListener('click', function () {
        state.viewingSaved = null;
        state.dir = 'prev';
        state.view = 'history';
        render();
      });
      actions.appendChild(backSavedBtn);
    } else {
      var saveBtn = el('button', 'btn', 'save check-in');
      saveBtn.type = 'button';
      var histBtn = el('button', 'btn ghost', 'view saved (' + loadHistory().length + ')');
      histBtn.type = 'button';
      histBtn.addEventListener('click', function () { openHistory('results'); });

      saveBtn.addEventListener('click', function () {
        var now = new Date();
        var date = now.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }).toLowerCase();
        var time = now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }).toLowerCase();
        var answersCopy = {};
        Object.keys(state.answers).forEach(function (k) { answersCopy[k] = state.answers[k]; });
        var entry = {
          id: now.getTime().toString(36) + Math.random().toString(36).slice(2, 6),
          score: metrics.score,
          date: date,
          time: time,
          answered: metrics.answered,
          tier: tier.label,
          answers: answersCopy,
          insights: insights,
          pillars: metrics.pillars.map(function (ps) {
            return { id: ps.pillar.id, label: ps.pillar.label, pct: ps.pct, done: ps.done, color: ps.pillar.color };
          }),
          wins: wins.map(function (w) {
            return {
              win: w.item.win,
              pillar: w.pillar.label,
              effort: w.item.effort,
              tip: w.item.tip,
              currentLabel: w.currentLabel,
              targetLabel: w.targetLabel
            };
          })
        };
        var list = loadHistory();
        list.unshift(entry);
        if (saveHistory(list)) {
          try { window.localStorage.setItem(STORE_KEY, JSON.stringify({ score: metrics.score, date: date })); } catch (e) { /* ignore */ }
          histBtn.textContent = 'view saved (' + Math.min(list.length, MAX_HISTORY) + ')';
          flash('saved (' + metrics.score + '/100)');
        } else {
          flash('storage unavailable');
        }
      });

      actions.appendChild(saveBtn);
      actions.appendChild(histBtn);
    }

    var copyBtn = el('button', 'btn ghost', 'copy report');
    copyBtn.type = 'button';
    copyBtn.addEventListener('click', function () {
      var lines = ['daily habit audit — ' + metrics.score + '/100 (' + tier.label + ')', ''];
      metrics.pillars.forEach(function (ps) {
        lines.push(ps.pillar.label + ': ' + (ps.done ? ps.pct + '%' : 'skipped'));
      });
      if (wins.length) {
        lines.push('', 'low-hanging fruit:');
        wins.forEach(function (w) { lines.push('- ' + w.item.win + ' (' + w.pillar.label + ', ' + w.item.effort + ')'); });
      }
      try {
        navigator.clipboard.writeText(lines.join('\n')).then(
          function () { flash('copied'); },
          function () { flash('copy blocked'); }
        );
      } catch (e) {
        flash('copy blocked');
      }
    });

    var backBtn = el('button', 'btn ghost', '← review');
    backBtn.type = 'button';
    backBtn.addEventListener('click', goBack);

    var retakeBtn = el('button', 'btn ghost', 'retake');
    retakeBtn.type = 'button';
    retakeBtn.addEventListener('click', function () {
      state.viewingSaved = null;
      state.answers = {};
      state.index = 0;
      state.dir = 'next';
      state.view = 'question';
      render();
    });

    actions.appendChild(copyBtn);
    if (!saved) actions.appendChild(backBtn);
    actions.appendChild(retakeBtn);
    actions.appendChild(feedback);
    wrap.appendChild(actions);

    stageEl.appendChild(wrap);

    // Kick off score ring + count-up animation
    var targetOffset = RING_CIRCUMFERENCE * (1 - metrics.score / 100);
    requestAnimationFrame(function () {
      fgCircle.setAttribute('stroke-dashoffset', String(targetOffset));
    });
    animateNumber(numEl, metrics.score);
  }

  function renderHistory() {
    var list = loadHistory();
    stageEl.textContent = '';
    stageEl.appendChild(makeTrack(100, 'var(--ha-accent)'));

    var wrap = el('div', 'ha-step-body ha-step-next');

    var head = el('div', 'ha-hist-head');
    head.appendChild(el('h2', '', 'saved check-ins (' + list.length + ')'));
    var backBtn = el('button', 'btn ghost', '← back');
    backBtn.type = 'button';
    backBtn.addEventListener('click', function () {
      state.dir = 'prev';
      state.view = state.prevView || 'intro';
      render();
    });
    head.appendChild(backBtn);
    wrap.appendChild(head);

    if (!list.length) {
      wrap.appendChild(el('p', 'ha-empty', 'no saved check-ins yet. finish a survey and click "save check-in" to track progress over time.'));
      stageEl.appendChild(wrap);
      return;
    }

    var ul = el('ul', 'ha-hist-list');
    list.forEach(function (entry, idx) {
      var isOpen = state.openId === entry.id;
      var li = el('li', 'ha-hist-item' + (isOpen ? ' open' : ''));

      var toggle = el('button', 'ha-hist-toggle');
      toggle.type = 'button';
      toggle.setAttribute('aria-expanded', String(isOpen));

      var left = el('span', 'ha-hist-left');
      left.appendChild(el('span', 'ha-hist-date', entry.date + (entry.time ? ' · ' + entry.time : '')));
      left.appendChild(el('span', 'ha-hist-tier', (entry.tier || '') + (entry.answered && entry.answered < STEPS.length ? ' (' + entry.answered + '/' + STEPS.length + ' answered)' : '')));
      toggle.appendChild(left);

      var right = el('span', 'ha-hist-right');
      var older = list[idx + 1];
      if (older && typeof older.score === 'number') {
        var diff = entry.score - older.score;
        var dCls = 'ha-delta' + (diff > 0 ? ' up' : (diff < 0 ? ' down' : ''));
        var dTxt = diff === 0 ? '0' : (diff > 0 ? '+' : '') + diff;
        right.appendChild(el('span', dCls, dTxt));
      }
      right.appendChild(el('span', 'ha-hist-score', entry.score + '/100'));
      toggle.appendChild(right);

      toggle.addEventListener('click', function () {
        state.openId = isOpen ? null : entry.id;
        renderHistory();
      });
      li.appendChild(toggle);

      if (isOpen) {
        var detail = el('div', 'ha-hist-detail');
        if (Array.isArray(entry.pillars) && entry.pillars.length) {
          var mini = el('div', 'ha-hist-mini');
          entry.pillars.forEach(function (p) {
            var box = el('div', 'ha-hist-pillar');
            box.style.setProperty('--c', p.color || 'var(--ha-accent)');
            box.appendChild(el('span', '', p.label));
            box.appendChild(el('b', '', p.done ? (p.pct + '%') : '—'));
            mini.appendChild(box);
          });
          detail.appendChild(mini);
        }

        if (Array.isArray(entry.wins) && entry.wins.length) {
          var wTitle = el('span', 'ha-note', 'low-hanging fruit from this check-in:');
          detail.appendChild(wTitle);
          var wList = el('ul', 'ha-hist-wins');
          entry.wins.forEach(function (w) {
            wList.appendChild(el('li', '', w.win + ' (' + w.pillar + ' · ' + w.effort + ')'));
          });
          detail.appendChild(wList);
        }

        var foot = el('div', 'ha-hist-foot');
        var viewBtn = el('button', 'btn ghost', 'view full analysis →');
        viewBtn.type = 'button';
        viewBtn.addEventListener('click', function () { openSavedAnalysis(entry); });
        var delBtn = el('button', 'btn ghost', 'delete');
        delBtn.type = 'button';
        delBtn.addEventListener('click', function () {
          var next = loadHistory().filter(function (x) { return x.id !== entry.id; });
          saveHistory(next);
          state.openId = next.length ? next[0].id : null;
          renderHistory();
        });
        foot.appendChild(viewBtn);
        foot.appendChild(delBtn);
        detail.appendChild(foot);
        li.appendChild(detail);
      }

      ul.appendChild(li);
    });
    wrap.appendChild(ul);

    var actions = el('div', 'ha-actions');
    var clearBtn = el('button', 'btn ghost', 'clear all saved');
    clearBtn.type = 'button';
    clearBtn.addEventListener('click', function () {
      try {
        window.localStorage.removeItem(HISTORY_KEY);
        window.localStorage.removeItem(STORE_KEY);
      } catch (e) { /* ignore */ }
      state.openId = null;
      renderHistory();
    });
    actions.appendChild(clearBtn);
    wrap.appendChild(actions);

    stageEl.appendChild(wrap);
  }

  function render() {
    if (state.view === 'intro') renderIntro();
    else if (state.view === 'question') renderQuestion();
    else if (state.view === 'history') renderHistory();
    else renderResults();
  }

  /* ---------------------------------------------------------------
     keyboard & init
  ---------------------------------------------------------------- */
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target && e.target.closest && e.target.closest('a, button')) return;
    if (state.view === 'intro' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      state.dir = 'next';
      state.view = 'question';
      state.index = 0;
      render();
      return;
    }
    if (state.view !== 'question') return;

    if (e.key >= '1' && e.key <= '4') {
      var idx = Number(e.key) - 1;
      var btns = stageEl.querySelectorAll('.ha-choice');
      if (btns[idx]) {
        e.preventDefault();
        pickAnswer(idx, btns[idx]);
      }
    } else if (e.key === 'ArrowLeft' || e.key === 'Backspace') {
      e.preventDefault();
      goBack();
    } else if (e.key === 's' || e.key === 'S' || e.key === 'ArrowRight') {
      e.preventDefault();
      goToNext();
    }
  });

  render();
})();

/* =================================================================
   cheatsheets
   ================================================================= */
(function () {
  'use strict';

  var techsEl = document.getElementById('cs-techs');
  var chipsEl = document.getElementById('cs-chips');
  var findEl = document.getElementById('cs-find');
  var countEl = document.getElementById('cs-count');
  var stageEl = document.getElementById('cs-stage');
  var toastEl = document.getElementById('cs-toast');
  if (!techsEl || !chipsEl || !findEl || !stageEl) return;

  /* ---------------------------------------------------------------
     data (from cheat.html)
  ---------------------------------------------------------------- */
  const SHEET = {
      "sql":  {
                  "sections":  [
                                   {
                                       "t":  "tables and select",
                                       "lv":  "start",
                                       "rows":  [
                                                    [
                                                        "SELECT cols FROM t",
                                                        "read columns from a table"
                                                    ],
                                                    [
                                                        "SELECT *",
                                                        "all columns"
                                                    ],
                                                    [
                                                        "AS alias",
                                                        "rename a column"
                                                    ],
                                                    [
                                                        "DISTINCT",
                                                        "remove duplicate rows"
                                                    ],
                                                    [
                                                        "-- text",
                                                        "comment"
                                                    ],
                                                    [
                                                        "SELECT * FROM users;",
                                                        "every column"
                                                    ],
                                                    [
                                                        "SELECT name, email FROM users;",
                                                        "chosen columns"
                                                    ],
                                                    [
                                                        "SELECT name AS full_name FROM users;",
                                                        "rename in the result"
                                                    ],
                                                    [
                                                        "SELECT DISTINCT city FROM users;",
                                                        "unique values"
                                                    ]
                                                ]
                                   },
                                   {
                                       "t":  "filter and sort",
                                       "lv":  "start",
                                       "rows":  [
                                                    [
                                                        "WHERE cond",
                                                        "filter rows"
                                                    ],
                                                    [
                                                        "AND / OR / NOT",
                                                        "combine conditions"
                                                    ],
                                                    [
                                                        "IN (a, b)",
                                                        "match any listed value"
                                                    ],
                                                    [
                                                        "LIKE \u0027a%\u0027",
                                                        "pattern match"
                                                    ],
                                                    [
                                                        "ORDER BY col DESC",
                                                        "sort high to low"
                                                    ],
                                                    [
                                                        "LIMIT n",
                                                        "cap the rows"
                                                    ],
                                                    [
                                                        "WHERE name LIKE \u0027A%\u0027",
                                                        "starts with A"
                                                    ]
                                                ]
                                   },
                                   {
                                       "t":  "changing data and creating tables",
                                       "lv":  "start",
                                       "rows":  [
                                                    [
                                                        "INSERT INTO t (a,b) VALUES (1,2)",
                                                        "add a row"
                                                    ],
                                                    [
                                                        "UPDATE t SET a = 1 WHERE ...",
                                                        "change rows"
                                                    ],
                                                    [
                                                        "DELETE FROM t WHERE ...",
                                                        "remove rows"
                                                    ],
                                                    [
                                                        "CREATE TABLE t (...)",
                                                        "define a table"
                                                    ],
                                                    [
                                                        "PRIMARY KEY",
                                                        "unique row identity"
                                                    ]
                                                ]
                                   },
                                   {
                                       "t":  "joins",
                                       "lv":  "build",
                                       "rows":  [
                                                    [
                                                        "JOIN b ON a.id = b.a_id",
                                                        "match rows across tables"
                                                    ],
                                                    [
                                                        "LEFT JOIN",
                                                        "keep every left row"
                                                    ],
                                                    [
                                                        "WHERE b.id IS NULL",
                                                        "rows with no match"
                                                    ],
                                                    [
                                                        "UNION ALL",
                                                        "stack results"
                                                    ],
                                                    [
                                                        "alias t x",
                                                        "short table names"
                                                    ],
                                                    [
                                                        "JOIN / INNER JOIN",
                                                        "only rows that match on both sides"
                                                    ],
                                                    [
                                                        "RIGHT JOIN",
                                                        "the mirror of left"
                                                    ],
                                                    [
                                                        "FULL JOIN",
                                                        "everything from both sides"
                                                    ],
                                                    [
                                                        "WHERE o.id IS NULL;",
                                                        "users with no orders"
                                                    ]
                                                ]
                                   },
                                   {
                                       "t":  "grouping and aggregates",
                                       "lv":  "build",
                                       "rows":  [
                                                    [
                                                        "COUNT(*)",
                                                        "number of rows"
                                                    ],
                                                    [
                                                        "SUM(x) AVG(x)",
                                                        "total and average"
                                                    ],
                                                    [
                                                        "GROUP BY col",
                                                        "one result row per value"
                                                    ],
                                                    [
                                                        "HAVING cond",
                                                        "filter groups"
                                                    ],
                                                    [
                                                        "COUNT(DISTINCT x)",
                                                        "unique values"
                                                    ]
                                                ]
                                   },
                                   {
                                       "t":  "subqueries and ctes",
                                       "lv":  "build",
                                       "rows":  [
                                                    [
                                                        "WHERE x IN (SELECT ...)",
                                                        "filter by another query"
                                                    ],
                                                    [
                                                        "WITH name AS (...)",
                                                        "name a step"
                                                    ],
                                                    [
                                                        "EXISTS (SELECT ...)",
                                                        "true if any row is found"
                                                    ],
                                                    [
                                                        "DATE_TRUNC(\u0027month\u0027, d)",
                                                        "round a date down (postgres)"
                                                    ],
                                                    [
                                                        "CASE WHEN c THEN a ELSE b END",
                                                        "conditional value"
                                                    ]
                                                ]
                                   },
                                   {
                                       "t":  "window functions",
                                       "lv":  "advanced",
                                       "rows":  [
                                                    [
                                                        "OVER (PARTITION BY x)",
                                                        "window per group"
                                                    ],
                                                    [
                                                        "ROW_NUMBER()",
                                                        "number rows in a window"
                                                    ],
                                                    [
                                                        "RANK()",
                                                        "rank with ties"
                                                    ],
                                                    [
                                                        "LAG(x) / LEAD(x)",
                                                        "previous or next row value"
                                                    ],
                                                    [
                                                        "SUM(x) OVER (ORDER BY d)",
                                                        "running total"
                                                    ],
                                                    [
                                                        "ROW_NUMBER() OVER (ORDER BY created_at)",
                                                        "number the rows"
                                                    ],
                                                    [
                                                        "LAG(total)  OVER (PARTITION BY user_id ORDER BY created_at)",
                                                        "previous row"
                                                    ],
                                                    [
                                                        "SUM(total)  OVER (ORDER BY created_at)",
                                                        "running total"
                                                    ]
                                                ]
                                   },
                                   {
                                       "t":  "designing good tables",
                                       "lv":  "advanced",
                                       "rows":  [
                                                    [
                                                        "REFERENCES t(id)",
                                                        "foreign key"
                                                    ],
                                                    [
                                                        "NOT NULL",
                                                        "value required"
                                                    ],
                                                    [
                                                        "UNIQUE",
                                                        "no duplicates allowed"
                                                    ],
                                                    [
                                                        "CHECK (cond)",
                                                        "custom rule"
                                                    ],
                                                    [
                                                        "PRIMARY KEY (a, b)",
                                                        "composite key"
                                                    ],
                                                    [
                                                        "WHERE email = ? (prepared statement)",
                                                        "bind user input as data, never string concatenation, to prevent SQL injection"
                                                    ]
                                                ]
                                   },
                                   {
                                       "t":  "transactions, indexes and speed",
                                       "lv":  "advanced",
                                       "rows":  [
                                                    [
                                                        "BEGIN / COMMIT / ROLLBACK",
                                                        "group statements"
                                                    ],
                                                    [
                                                        "CREATE INDEX name ON t (col)",
                                                        "speed up lookups"
                                                    ],
                                                    [
                                                        "EXPLAIN ANALYZE query",
                                                        "see the real plan"
                                                    ],
                                                    [
                                                        "LIMIT with ORDER BY",
                                                        "page through results"
                                                    ],
                                                    [
                                                        "SELECT only needed columns",
                                                        "less data moved"
                                                    ],
                                                    [
                                                        "COMMIT;",
                                                        "or ROLLBACK; to undo everything"
                                                    ]
                                                ]
                                   }
                               ],
                  "watch":  [
                                "`NULL` means unknown. `col = NULL` is never true. use `IS NULL` or `IS NOT NULL`.",
                                "`UPDATE` and `DELETE` without `WHERE` hit every row. write the `WHERE` first, or test with a `SELECT`.",
                                "`COUNT(col)` skips `NULL`s, while `COUNT(*)` counts rows.",
                                "wrapping a column in a function, such as `WHERE LOWER(email) = ...`, usually stops a plain index being used."
                            ]
              },
      "git":  {
                  "sections":  [
                                   {
                                       "t":  "your first repository",
                                       "lv":  "start",
                                       "rows":  [
                                                    [
                                                        "git init",
                                                        "start a repo here"
                                                    ],
                                                    [
                                                        "git status",
                                                        "see changes and staging"
                                                    ],
                                                    [
                                                        "git add file",
                                                        "stage a file"
                                                    ],
                                                    [
                                                        "git commit -m \"msg\"",
                                                        "save staged changes"
                                                    ],
                                                    [
                                                        "git log --oneline",
                                                        "compact history"
                                                    ],
                                                    [
                                                        "git add notes.md",
                                                        "stage one file"
                                                    ]
                                                ]
                                   },
                                   {
                                       "t":  "seeing and managing changes",
                                       "lv":  "start",
                                       "rows":  [
                                                    [
                                                        "git diff",
                                                        "unstaged changes"
                                                    ],
                                                    [
                                                        "git diff --staged",
                                                        "staged changes"
                                                    ],
                                                    [
                                                        "git add -p",
                                                        "stage by hunk"
                                                    ],
                                                    [
                                                        "git restore file",
                                                        "discard edits (careful)"
                                                    ],
                                                    [
                                                        "git rm --cached file",
                                                        "stop tracking a file"
                                                    ],
                                                    [
                                                        "git restore --staged file",
                                                        "unstage, keep the edits"
                                                    ]
                                                ]
                                   },
                                   {
                                       "t":  "branches",
                                       "lv":  "start",
                                       "rows":  [
                                                    [
                                                        "git switch -c name",
                                                        "create and switch to a branch"
                                                    ],
                                                    [
                                                        "git switch name",
                                                        "change branch"
                                                    ],
                                                    [
                                                        "git branch",
                                                        "list branches"
                                                    ],
                                                    [
                                                        "git merge name",
                                                        "merge name into the current branch"
                                                    ],
                                                    [
                                                        "git branch -d name",
                                                        "delete a merged branch"
                                                    ],
                                                    [
                                                        "git switch -c login-page",
                                                        "create and move to a branch"
                                                    ],
                                                    [
                                                        "git switch main",
                                                        "go back"
                                                    ],
                                                    [
                                                        "git merge login-page",
                                                        "bring its work into main"
                                                    ],
                                                    [
                                                        "git branch -d login-page",
                                                        "delete after merging"
                                                    ]
                                                ]
                                   },
                                   {
                                       "t":  "remotes and teamwork",
                                       "lv":  "build",
                                       "rows":  [
                                                    [
                                                        "git clone url",
                                                        "copy a remote repo"
                                                    ],
                                                    [
                                                        "git fetch",
                                                        "download without merging"
                                                    ],
                                                    [
                                                        "git pull --rebase",
                                                        "update your branch cleanly"
                                                    ],
                                                    [
                                                        "git push -u origin br",
                                                        "publish a branch"
                                                    ],
                                                    [
                                                        "git remote -v",
                                                        "show remotes"
                                                    ],
                                                    [
                                                        "git push -u origin my-branch",
                                                        "publish and remember the link"
                                                    ]
                                                ]
                                   },
                                   {
                                       "t":  "undoing things safely",
                                       "lv":  "build",
                                       "rows":  [
                                                    [
                                                        "git commit --amend",
                                                        "rewrite the last commit"
                                                    ],
                                                    [
                                                        "git revert sha",
                                                        "undo a commit with a new commit"
                                                    ],
                                                    [
                                                        "git reset --soft HEAD~1",
                                                        "uncommit, keep changes"
                                                    ],
                                                    [
                                                        "git reset --hard sha",
                                                        "move back and discard changes"
                                                    ],
                                                    [
                                                        "git reflog",
                                                        "find lost commits"
                                                    ],
                                                    [
                                                        "git revert abc123",
                                                        "new commit that cancels abc123"
                                                    ],
                                                    [
                                                        "git reset --hard HEAD~1",
                                                        "undo commit and delete changes"
                                                    ],
                                                    [
                                                        "git reset --hard abc123",
                                                        "jump back to a lost state"
                                                    ]
                                                ]
                                   },
                                   {
                                       "t":  "merge conflicts",
                                       "lv":  "build",
                                       "rows":  [
                                                    [
                                                        "\u003c\u003c\u003c\u003c\u003c\u003c\u003c / ======= / \u003e\u003e\u003e\u003e\u003e\u003e\u003e",
                                                        "conflict markers to remove"
                                                    ],
                                                    [
                                                        "git merge --abort",
                                                        "cancel the merge"
                                                    ],
                                                    [
                                                        "git rebase --continue",
                                                        "carry on after fixing"
                                                    ],
                                                    [
                                                        "git commit",
                                                        "or: git merge --continue"
                                                    ]
                                                ]
                                   },
                                   {
                                       "t":  "rebase and clean history",
                                       "lv":  "advanced",
                                       "rows":  [
                                                    [
                                                        "git rebase main",
                                                        "replay commits on main"
                                                    ],
                                                    [
                                                        "git rebase -i HEAD~n",
                                                        "edit the last n commits"
                                                    ],
                                                    [
                                                        "fixup / squash",
                                                        "merge a commit into the previous one"
                                                    ],
                                                    [
                                                        "git cherry-pick sha",
                                                        "copy one commit"
                                                    ],
                                                    [
                                                        "git push --force-with-lease",
                                                        "safe force push"
                                                    ],
                                                    [
                                                        "git rebase -i HEAD~4",
                                                        "edit the last four commits"
                                                    ],
                                                    [
                                                        "git cherry-pick abc123",
                                                        "copy one commit onto the current branch"
                                                    ]
                                                ]
                                   },
                                   {
                                       "t":  "investigate and park work",
                                       "lv":  "advanced",
                                       "rows":  [
                                                    [
                                                        "git stash push -m msg",
                                                        "shelve work"
                                                    ],
                                                    [
                                                        "git stash pop",
                                                        "restore shelved work"
                                                    ],
                                                    [
                                                        "git blame file",
                                                        "who changed each line"
                                                    ],
                                                    [
                                                        "git bisect start",
                                                        "binary search for a bug"
                                                    ],
                                                    [
                                                        "git tag v1.0.0",
                                                        "mark a release"
                                                    ],
                                                    [
                                                        "git stash push -m \"wip search\"",
                                                        "shelve changes"
                                                    ],
                                                    [
                                                        "git log -p -S \"timeout\" file",
                                                        "commits that added or removed text"
                                                    ],
                                                    [
                                                        "git bisect bad",
                                                        "current commit is broken"
                                                    ],
                                                    [
                                                        "git bisect good v1.2",
                                                        "this one worked"
                                                    ],
                                                    [
                                                        "git worktree add ../hotfix main",
                                                        "second checkout, same repo"
                                                    ]
                                                ]
                                   },
                                   {
                                       "t":  "habits of a strong git user",
                                       "lv":  "advanced",
                                       "rows":  [
                                                    [
                                                        "feat: / fix: / docs:",
                                                        "conventional commit prefixes"
                                                    ],
                                                    [
                                                        "git config --global alias.st status",
                                                        "create an alias"
                                                    ],
                                                    [
                                                        "git log --graph --all",
                                                        "see every branch"
                                                    ],
                                                    [
                                                        "git diff main...topic",
                                                        "changes on a branch"
                                                    ],
                                                    [
                                                        "pre-commit",
                                                        "run checks before each commit"
                                                    ],
                                                    [
                                                        "git diff main...feature",
                                                        "what the branch adds"
                                                    ],
                                                    [
                                                        "git log --oneline --graph -n 10",
                                                        "compact history with branch topology (last 10 commits)"
                                                    ]
                                                ]
                                   }
                               ],
                  "watch":  [
                                "`.gitignore` only affects untracked files. if a file is already committed, run `git rm --cached file` to stop tracking it.",
                                "`reset --hard` discards uncommitted work, and nothing can bring that part back.",
                                "run your tests after resolving. a conflict can disappear and still leave broken code.",
                                "rebase rewrites commits. never rebase a branch that other people already pulled.",
                                "never commit secrets. if one leaks, rotate it. removing it from later commits does not remove it from history."
                            ]
              },
      "html":  {
                   "sections":  [
                                    {
                                        "t":  "the page skeleton",
                                        "lv":  "start",
                                        "rows":  [
                                                     [
                                                         "\u003c!DOCTYPE html\u003e",
                                                         "first line of every page"
                                                     ],
                                                     [
                                                         "\u003chtml lang=\"en\"\u003e",
                                                         "root element and language"
                                                     ],
                                                     [
                                                         "\u003cmeta charset=\"utf-8\"\u003e",
                                                         "correct text encoding"
                                                     ],
                                                     [
                                                         "\u003cmeta name=\"viewport\" ...\u003e",
                                                         "mobile scaling"
                                                     ],
                                                     [
                                                         "\u003ctitle\u003e",
                                                         "the browser tab name"
                                                     ]
                                                 ]
                                    },
                                    {
                                        "t":  "text, links, images and lists",
                                        "lv":  "start",
                                        "rows":  [
                                                     [
                                                         "\u003ch1\u003e..\u003ch6\u003e",
                                                         "headings in order"
                                                     ],
                                                     [
                                                         "\u003cp\u003e",
                                                         "paragraph"
                                                     ],
                                                     [
                                                         "\u003ca href=\"url\"\u003e",
                                                         "link"
                                                     ],
                                                     [
                                                         "\u003cimg src alt\u003e",
                                                         "image with description"
                                                     ],
                                                     [
                                                         "\u003cul\u003e \u003col\u003e \u003cli\u003e",
                                                         "lists"
                                                     ]
                                                 ]
                                    },
                                    {
                                        "t":  "semantic structure",
                                        "lv":  "start",
                                        "rows":  [
                                                     [
                                                         "\u003cheader\u003e \u003cfooter\u003e",
                                                         "top and bottom of page or section"
                                                     ],
                                                     [
                                                         "\u003cnav\u003e",
                                                         "main navigation links"
                                                     ],
                                                     [
                                                         "\u003cmain\u003e",
                                                         "the central content"
                                                     ],
                                                     [
                                                         "\u003carticle\u003e \u003csection\u003e",
                                                         "self contained piece, thematic group"
                                                     ],
                                                     [
                                                         "\u003caside\u003e",
                                                         "side content"
                                                     ]
                                                 ]
                                    },
                                    {
                                        "t":  "forms",
                                        "lv":  "build",
                                        "rows":  [
                                                     [
                                                         "\u003clabel for=\"id\"\u003e",
                                                         "name a field"
                                                     ],
                                                     [
                                                         "type=\"email\" / \"number\" / \"date\"",
                                                         "right input and keyboard"
                                                     ],
                                                     [
                                                         "required",
                                                         "block empty submit"
                                                     ],
                                                     [
                                                         "\u003cselect\u003e\u003coption\u003e",
                                                         "dropdown"
                                                     ],
                                                     [
                                                         "\u003cbutton type=\"button\"\u003e",
                                                         "a button that does not submit"
                                                     ]
                                                 ]
                                    },
                                    {
                                        "t":  "tables, media and figures",
                                        "lv":  "build",
                                        "rows":  [
                                                     [
                                                         "\u003ctable\u003e \u003cthead\u003e \u003ctbody\u003e \u003cth\u003e \u003ctd\u003e",
                                                         "data tables"
                                                     ],
                                                     [
                                                         "scope=\"col\"",
                                                         "helps screen readers"
                                                     ],
                                                     [
                                                         "srcset + sizes",
                                                         "pick the best image size"
                                                     ],
                                                     [
                                                         "\u003cvideo controls\u003e",
                                                         "built in player"
                                                     ],
                                                     [
                                                         "\u003cfigure\u003e\u003cfigcaption\u003e",
                                                         "media with a caption"
                                                     ]
                                                 ]
                                    },
                                    {
                                        "t":  "accessibility",
                                        "lv":  "build",
                                        "rows":  [
                                                     [
                                                         "alt=\"\"",
                                                         "hide decorative images"
                                                     ],
                                                     [
                                                         "aria-label",
                                                         "name for icon only controls"
                                                     ],
                                                     [
                                                         "role=\"alert\"",
                                                         "announce a message at once"
                                                     ],
                                                     [
                                                         "lang=\"en\"",
                                                         "correct pronunciation"
                                                     ],
                                                     [
                                                         "\u003cbutton\u003e not \u003cdiv\u003e",
                                                         "keyboard support for free"
                                                     ]
                                                 ]
                                    },
                                    {
                                        "t":  "loading and performance",
                                        "lv":  "advanced",
                                        "rows":  [
                                                     [
                                                         "\u003cscript defer\u003e",
                                                         "run after the page is parsed"
                                                     ],
                                                     [
                                                         "\u003cscript async\u003e",
                                                         "run as soon as downloaded"
                                                     ],
                                                     [
                                                         "loading=\"lazy\"",
                                                         "load images when near view"
                                                     ],
                                                     [
                                                         "width + height on img",
                                                         "stops layout jumps"
                                                     ],
                                                     [
                                                         "\u003clink rel=\"preload\"\u003e",
                                                         "fetch key files early"
                                                     ],
                                                     [
                                                         "\u003cscript src=\"app.js\" defer\u003e\u003c/script\u003e",
                                                         "run after parsing"
                                                     ],
                                                     [
                                                         "\u003cscript src=\"stats.js\" async\u003e\u003c/script\u003e",
                                                         "run whenever ready"
                                                     ]
                                                 ]
                                    },
                                    {
                                        "t":  "meta, seo and sharing",
                                        "lv":  "advanced",
                                        "rows":  [
                                                     [
                                                         "\u003cmeta name=\"description\"\u003e",
                                                         "search snippet"
                                                     ],
                                                     [
                                                         "\u003clink rel=\"canonical\"\u003e",
                                                         "preferred address of a page"
                                                     ],
                                                     [
                                                         "og:title og:image",
                                                         "preview when shared"
                                                     ],
                                                     [
                                                         "robots meta",
                                                         "allow or block indexing"
                                                     ]
                                                 ]
                                    },
                                    {
                                        "t":  "modern html features",
                                        "lv":  "advanced",
                                        "rows":  [
                                                     [
                                                         "\u003cdetails\u003e\u003csummary\u003e",
                                                         "show and hide content"
                                                     ],
                                                     [
                                                         "\u003cdialog\u003e",
                                                         "modal windows"
                                                     ],
                                                     [
                                                         "\u003cdatalist\u003e",
                                                         "suggestions for an input"
                                                     ],
                                                     [
                                                         "data-*",
                                                         "custom values on elements"
                                                     ],
                                                     [
                                                         "\u003ctemplate\u003e",
                                                         "inert markup to clone"
                                                     ]
                                                 ]
                                    }
                                ],
                   "watch":  [
                                 "validation in the browser is a convenience. always validate again on the server.",
                                 "`tabindex=\"0\"` makes something focusable, but `tabindex` above zero breaks the natural order. avoid it."
                             ]
               },
      "python":  {
                     "sections":  [
                                      {
                                          "t":  "run python and use variables",
                                          "lv":  "start",
                                          "rows":  [
                                                       [
                                                           "x = 5",
                                                           "create a variable"
                                                       ],
                                                       [
                                                           "print(x)",
                                                           "show a value"
                                                       ],
                                                       [
                                                           "f\"{x:.2f}\"",
                                                           "format a number"
                                                       ],
                                                       [
                                                           "// % **",
                                                           "floor divide, remainder, power"
                                                       ],
                                                       [
                                                           "type(x)",
                                                           "check the type"
                                                       ],
                                                       [
                                                           "python3 hello.py",
                                                           "run a file"
                                                       ],
                                                       [
                                                           "python3",
                                                           "open the interactive shell"
                                                       ],
                                                       [
                                                           "7 / 2",
                                                           "gives 3.5"
                                                       ],
                                                       [
                                                           "7 // 2",
                                                           "gives 3   (floor division)"
                                                       ],
                                                       [
                                                           "7 % 2",
                                                           "gives 1   (remainder)"
                                                       ],
                                                       [
                                                           "2 ** 5",
                                                           "gives 32"
                                                       ],
                                                       [
                                                           "\"abc\".upper()",
                                                           "ABC"
                                                       ],
                                                       [
                                                           "len(\"hello\")",
                                                           "gives 5"
                                                       ]
                                                   ]
                                      },
                                      {
                                          "t":  "decisions and loops",
                                          "lv":  "start",
                                          "rows":  [
                                                       [
                                                           "if / elif / else",
                                                           "choose a path"
                                                       ],
                                                       [
                                                           "for x in items:",
                                                           "loop over a collection"
                                                       ],
                                                       [
                                                           "range(n)",
                                                           "numbers 0 to n-1"
                                                       ],
                                                       [
                                                           "while cond:",
                                                           "loop while true"
                                                       ],
                                                       [
                                                           "break / continue",
                                                           "leave or skip"
                                                       ],
                                                       [
                                                           "for i in range(3):",
                                                           "gives 0, 1, 2"
                                                       ]
                                                   ]
                                      },
                                      {
                                          "t":  "functions",
                                          "lv":  "start",
                                          "rows":  [
                                                       [
                                                           "def name(a, b=1):",
                                                           "define a function"
                                                       ],
                                                       [
                                                           "return value",
                                                           "send back a result"
                                                       ],
                                                       [
                                                           "name(b=2)",
                                                           "keyword argument"
                                                       ],
                                                       [
                                                           "\"\"\"doc\"\"\"",
                                                           "docstring"
                                                       ],
                                                       [
                                                           "*args **kwargs",
                                                           "collect extra arguments"
                                                       ],
                                                       [
                                                           "area(3, 4)",
                                                           "gives 12"
                                                       ],
                                                       [
                                                           "area(5)",
                                                           "gives 5"
                                                       ],
                                                       [
                                                           "area(height=2, width=6)",
                                                           "keyword arguments"
                                                       ]
                                                   ]
                                      },
                                      {
                                          "t":  "lists, dicts, sets and tuples",
                                          "lv":  "build",
                                          "rows":  [
                                                       [
                                                           "[a, b]",
                                                           "list"
                                                       ],
                                                       [
                                                           "{\"k\": v}",
                                                           "dict"
                                                       ],
                                                       [
                                                           "{a, b}",
                                                           "set"
                                                       ],
                                                       [
                                                           "d.get(k, default)",
                                                           "safe lookup"
                                                       ],
                                                       [
                                                           "[f(x) for x in xs if c]",
                                                           "build a list in one line"
                                                       ],
                                                       [
                                                           "nums = [3, 1, 2]",
                                                           "list: ordered, changeable"
                                                       ],
                                                       [
                                                           "point = (4, 7)",
                                                           "tuple: ordered, fixed"
                                                       ],
                                                       [
                                                           "tags = {\"a\", \"b\"}",
                                                           "set: unique, no order"
                                                       ],
                                                       [
                                                           "user = {\"name\": \"Ana\", \"age\": 30}",
                                                           "dict: key to value"
                                                       ],
                                                       [
                                                           "user.get(\"phone\", \"none\")",
                                                           "safe lookup"
                                                       ],
                                                       [
                                                           "\"a\" in tags",
                                                           "fast membership test"
                                                       ],
                                                       [
                                                           "squares = [x * x for x in range(5)]",
                                                           "gives [0, 1, 4, 9, 16]"
                                                       ]
                                                   ]
                                      },
                                      {
                                          "t":  "files, errors and modules",
                                          "lv":  "build",
                                          "rows":  [
                                                       [
                                                           "with open(p) as f:",
                                                           "safe file handling"
                                                       ],
                                                       [
                                                           "Path(p).read_text()",
                                                           "read a whole file"
                                                       ],
                                                       [
                                                           "try / except / finally",
                                                           "handle errors"
                                                       ],
                                                       [
                                                           "import mod / from mod import x",
                                                           "use other code"
                                                       ],
                                                       [
                                                           "json.loads / json.dumps",
                                                           "parse and write json"
                                                       ]
                                                   ]
                                      },
                                      {
                                          "t":  "classes and dataclasses",
                                          "lv":  "build",
                                          "rows":  [
                                                       [
                                                           "class Name:",
                                                           "define a class"
                                                       ],
                                                       [
                                                           "def __init__(self, ...)",
                                                           "set up an object"
                                                       ],
                                                       [
                                                           "@dataclass",
                                                           "auto init, repr and equality"
                                                       ],
                                                       [
                                                           "class B(A):",
                                                           "inherit from A"
                                                       ],
                                                       [
                                                           "self.attr",
                                                           "data stored on the object"
                                                       ],
                                                       [
                                                           "Point(1, 2) == Point(1, 2)",
                                                           "True"
                                                       ]
                                                   ]
                                      },
                                      {
                                          "t":  "idiomatic python",
                                          "lv":  "advanced",
                                          "rows":  [
                                                       [
                                                           "enumerate(xs)",
                                                           "index and item"
                                                       ],
                                                       [
                                                           "zip(a, b)",
                                                           "loop two lists together"
                                                       ],
                                                       [
                                                           "sorted(xs, key=f)",
                                                           "custom sorting"
                                                       ],
                                                       [
                                                           "yield",
                                                           "make a generator"
                                                       ],
                                                       [
                                                           "Counter(xs)",
                                                           "count things"
                                                       ],
                                                       [
                                                           "Counter(\"banana\").most_common(1)",
                                                           "gives [(\u0027a\u0027, 3)]"
                                                       ]
                                                   ]
                                      },
                                      {
                                          "t":  "decorators, context managers and typing",
                                          "lv":  "advanced",
                                          "rows":  [
                                                       [
                                                           "@decorator",
                                                           "wrap a function"
                                                       ],
                                                       [
                                                           "functools.wraps",
                                                           "keep metadata"
                                                       ],
                                                       [
                                                           "@contextmanager",
                                                           "build a with block"
                                                       ],
                                                       [
                                                           "def f(x: int) -\u003e str:",
                                                           "type hints"
                                                       ],
                                                       [
                                                           "str | None",
                                                           "optional value"
                                                       ]
                                                   ]
                                      },
                                      {
                                          "t":  "projects, packages and tests",
                                          "lv":  "advanced",
                                          "rows":  [
                                                       [
                                                           "python3 -m venv .venv",
                                                           "create an environment"
                                                       ],
                                                       [
                                                           "pip install pkg",
                                                           "add a package"
                                                       ],
                                                       [
                                                           "pytest",
                                                           "run tests"
                                                       ],
                                                       [
                                                           "assert cond",
                                                           "a test check"
                                                       ],
                                                       [
                                                           "if __name__ == \"__main__\":",
                                                           "run only when executed directly"
                                                       ],
                                                       [
                                                           "pytest -q",
                                                           "run all tests"
                                                       ],
                                                       [
                                                           "pytest -k add -x",
                                                           "only matching, stop at first failure"
                                                       ]
                                                   ]
                                      }
                                  ],
                     "watch":  [
                                   "never use a list or dict as a default such as `def f(x=[])`. the same object is shared by every call. use `x=None` and create it inside."
                               ]
                 },
      "linux":  {
                    "sections":  [
                                     {
                                         "t":  "find your way around",
                                         "lv":  "start",
                                         "rows":  [
                                                      [
                                                          "pwd",
                                                          "print the folder you are in"
                                                      ],
                                                      [
                                                          "ls -la",
                                                          "list all files with details"
                                                      ],
                                                      [
                                                          "cd -",
                                                          "jump back to the previous folder"
                                                      ],
                                                      [
                                                          "cd ~",
                                                          "go to your home folder"
                                                      ],
                                                      [
                                                          "man ls",
                                                          "open the manual for a command"
                                                      ],
                                                      [
                                                          "cd /var/log",
                                                          "go to an absolute path"
                                                      ],
                                                      [
                                                          "cd ..",
                                                          "up one level"
                                                      ],
                                                      [
                                                          "cd",
                                                          "straight home"
                                                      ]
                                                  ]
                                     },
                                     {
                                         "t":  "create, copy, move, delete",
                                         "lv":  "start",
                                         "rows":  [
                                                      [
                                                          "mkdir -p a/b/c",
                                                          "create nested folders"
                                                      ],
                                                      [
                                                          "cp -r src dst",
                                                          "copy a folder"
                                                      ],
                                                      [
                                                          "mv old new",
                                                          "move or rename"
                                                      ],
                                                      [
                                                          "rm -r dir",
                                                          "delete a folder and its contents"
                                                      ],
                                                      [
                                                          "touch file",
                                                          "create an empty file"
                                                      ],
                                                      [
                                                          "mkdir -p projects/app",
                                                          "make nested folders"
                                                      ],
                                                      [
                                                          "touch notes.txt",
                                                          "create an empty file"
                                                      ],
                                                      [
                                                          "cp notes.txt backup.txt",
                                                          "copy a file"
                                                      ],
                                                      [
                                                          "cp -r projects archive",
                                                          "copy a folder"
                                                      ],
                                                      [
                                                          "mv notes.txt docs/",
                                                          "move"
                                                      ],
                                                      [
                                                          "mv old.txt new.txt",
                                                          "rename"
                                                      ],
                                                      [
                                                          "rm notes.txt",
                                                          "delete a file"
                                                      ],
                                                      [
                                                          "rm -r archive",
                                                          "delete a folder"
                                                      ],
                                                      [
                                                          "tar -czvf archive.tar.gz dir/",
                                                          "compress a directory into a gzipped tarball"
                                                      ],
                                                      [
                                                          "tar -xzvf archive.tar.gz",
                                                          "extract a gzipped tarball into the current directory"
                                                      ]
                                                  ]
                                     },
                                     {
                                         "t":  "read and search text",
                                         "lv":  "start",
                                         "rows":  [
                                                      [
                                                          "less file",
                                                          "page through a file"
                                                      ],
                                                      [
                                                          "tail -f file",
                                                          "watch a file grow"
                                                      ],
                                                      [
                                                          "grep -rn text dir",
                                                          "search recursively with line numbers"
                                                      ],
                                                      [
                                                          "grep -i text file",
                                                          "ignore case"
                                                      ],
                                                      [
                                                          "find . -name \"*.md\"",
                                                          "find files by name"
                                                      ],
                                                      [
                                                          "cat file",
                                                          "print the whole file"
                                                      ],
                                                      [
                                                          "head -n 20 file",
                                                          "first 20 lines"
                                                      ],
                                                      [
                                                          "tail -n 20 file",
                                                          "last 20 lines"
                                                      ],
                                                      [
                                                          "tail -f app.log",
                                                          "follow new lines live"
                                                      ],
                                                      [
                                                          "grep \"error\" app.log",
                                                          "lines that contain error"
                                                      ],
                                                      [
                                                          "grep -rn \"TODO\" src/",
                                                          "search a folder, show line numbers"
                                                      ],
                                                      [
                                                          "grep -i \"warn\" app.log",
                                                          "ignore case"
                                                      ],
                                                      [
                                                          "find . -name \"*.log\"",
                                                          "find files by name"
                                                      ]
                                                  ]
                                     },
                                     {
                                         "t":  "permissions and ownership",
                                         "lv":  "build",
                                         "rows":  [
                                                      [
                                                          "chmod 644 file",
                                                          "owner read/write, others read"
                                                      ],
                                                      [
                                                          "chmod 755 file",
                                                          "owner all, others read and run"
                                                      ],
                                                      [
                                                          "chmod +x file",
                                                          "make runnable"
                                                      ],
                                                      [
                                                          "chown user:group file",
                                                          "change owner"
                                                      ],
                                                      [
                                                          "ls -l",
                                                          "see permissions"
                                                      ],
                                                      [
                                                          "chmod 755 script.sh",
                                                          "rwxr-xr-x"
                                                      ],
                                                      [
                                                          "chmod +x script.sh",
                                                          "add execute for everyone"
                                                      ],
                                                      [
                                                          "chown ana:dev file",
                                                          "change owner and group"
                                                      ],
                                                      [
                                                          "id \u0026\u0026 whoami",
                                                          "inspect current username, UID, GID, and group memberships"
                                                      ]
                                                  ]
                                     },
                                     {
                                         "t":  "pipes and redirection",
                                         "lv":  "build",
                                         "rows":  [
                                                      [
                                                          "cmd \u003e file",
                                                          "overwrite file with output"
                                                      ],
                                                      [
                                                          "cmd \u003e\u003e file",
                                                          "append to file"
                                                      ],
                                                      [
                                                          "cmd 2\u003e\u00261",
                                                          "merge errors into output"
                                                      ],
                                                      [
                                                          "a | b",
                                                          "feed a into b"
                                                      ],
                                                      [
                                                          "sort | uniq -c",
                                                          "count repeated lines"
                                                      ],
                                                      [
                                                          "ls \u003e files.txt",
                                                          "overwrite a file with the output"
                                                      ],
                                                      [
                                                          "ls \u003e\u003e files.txt",
                                                          "append instead"
                                                      ],
                                                      [
                                                          "sort \u003c files.txt",
                                                          "read input from a file"
                                                      ],
                                                      [
                                                          "cmd 2\u003e errors.txt",
                                                          "send only errors to a file"
                                                      ],
                                                      [
                                                          "cmd \u003e all.txt 2\u003e\u00261",
                                                          "send both to one file"
                                                      ]
                                                  ]
                                     },
                                     {
                                         "t":  "processes and jobs",
                                         "lv":  "build",
                                         "rows":  [
                                                      [
                                                          "ps aux",
                                                          "list all processes"
                                                      ],
                                                      [
                                                          "top",
                                                          "live process monitor"
                                                      ],
                                                      [
                                                          "cmd \u0026",
                                                          "run in the background"
                                                      ],
                                                      [
                                                          "kill pid",
                                                          "ask a process to stop"
                                                      ],
                                                      [
                                                          "kill -9 pid",
                                                          "force a process to stop"
                                                      ],
                                                      [
                                                          "pgrep -a nginx",
                                                          "find by name"
                                                      ],
                                                      [
                                                          "./server \u0026",
                                                          "run in the background"
                                                      ],
                                                      [
                                                          "jobs",
                                                          "list background jobs"
                                                      ],
                                                      [
                                                          "fg %1",
                                                          "bring job 1 to the front"
                                                      ],
                                                      [
                                                          "kill 1234",
                                                          "ask it to stop (SIGTERM)"
                                                      ],
                                                      [
                                                          "kill -9 1234",
                                                          "force it (SIGKILL)"
                                                      ]
                                                  ]
                                     },
                                     {
                                         "t":  "environment and shell setup",
                                         "lv":  "advanced",
                                         "rows":  [
                                                      [
                                                          "export NAME=value",
                                                          "set an environment variable"
                                                      ],
                                                      [
                                                          "source ~/.bashrc",
                                                          "reload shell config"
                                                      ],
                                                      [
                                                          "alias ll=\u0027ls -la\u0027",
                                                          "create a shortcut"
                                                      ],
                                                      [
                                                          "history",
                                                          "list past commands"
                                                      ],
                                                      [
                                                          "Ctrl+R",
                                                          "search history"
                                                      ],
                                                      [
                                                          "export EDITOR=vim",
                                                          "set for this shell and children"
                                                      ],
                                                      [
                                                          "echo $PATH",
                                                          "folders searched for commands"
                                                      ],
                                                      [
                                                          "which python3",
                                                          "where a command comes from"
                                                      ],
                                                      [
                                                          "!!",
                                                          "repeat the last command"
                                                      ]
                                                  ]
                                     },
                                     {
                                         "t":  "text processing power tools",
                                         "lv":  "advanced",
                                         "rows":  [
                                                      [
                                                          "sed \u0027s/a/b/g\u0027",
                                                          "replace everywhere on each line"
                                                      ],
                                                      [
                                                          "awk \u0027{print $2}\u0027",
                                                          "print the second column"
                                                      ],
                                                      [
                                                          "cut -d, -f1",
                                                          "first comma separated field"
                                                      ],
                                                      [
                                                          "xargs cmd",
                                                          "run cmd on piped items"
                                                      ],
                                                      [
                                                          "wc -l",
                                                          "count lines"
                                                      ],
                                                      [
                                                          "sed \u0027s/old/new/g\u0027 file",
                                                          "replace text"
                                                      ],
                                                      [
                                                          "sed -n \u00275,10p\u0027 file",
                                                          "print lines 5 to 10"
                                                      ],
                                                      [
                                                          "awk \u0027{print $1, $3}\u0027 file",
                                                          "print columns 1 and 3"
                                                      ],
                                                      [
                                                          "cut -d, -f2 data.csv",
                                                          "second csv column"
                                                      ],
                                                      [
                                                          "sort -u file",
                                                          "sort, remove duplicates"
                                                      ],
                                                      [
                                                          "wc -l file",
                                                          "count lines"
                                                      ]
                                                  ]
                                     },
                                     {
                                         "t":  "disks, network, services and ssh",
                                         "lv":  "advanced",
                                         "rows":  [
                                                      [
                                                          "df -h",
                                                          "disk space"
                                                      ],
                                                      [
                                                          "free -h",
                                                          "memory"
                                                      ],
                                                      [
                                                          "ss -tulpn",
                                                          "listening ports"
                                                      ],
                                                      [
                                                          "systemctl status svc",
                                                          "check a service"
                                                      ],
                                                      [
                                                          "ssh user@host",
                                                          "open a remote shell"
                                                      ],
                                                      [
                                                          "du -sh *",
                                                          "size of each item here"
                                                      ],
                                                      [
                                                          "journalctl -u nginx -f",
                                                          "follow a service log"
                                                      ],
                                                      [
                                                          "ssh-keygen -t ed25519",
                                                          "make a key pair once"
                                                      ]
                                                  ]
                                     }
                                 ],
                    "watch":  [
                                  "press tab to complete names. it saves typing and prevents typos.",
                                  "there is no trash. `rm -rf` never asks and cannot be undone. read the path twice.",
                                  "avoid `chmod 777`. it gives everyone write access. fix the owner or group instead.",
                                  "never share your private key. only the `.pub` file goes to servers."
                              ]
                },
      "bash":  {
                   "sections":  [
                                    {
                                        "t":  "your first script",
                                        "lv":  "start",
                                        "rows":  [
                                                     [
                                                         "#!/usr/bin/env bash",
                                                         "pick bash as the interpreter"
                                                     ],
                                                     [
                                                         "chmod +x file.sh",
                                                         "make a script runnable"
                                                     ],
                                                     [
                                                         "./file.sh",
                                                         "run a script here"
                                                     ],
                                                     [
                                                         "echo text",
                                                         "print a line"
                                                     ],
                                                     [
                                                         "printf fmt args",
                                                         "print with formatting"
                                                     ],
                                                     [
                                                         "chmod +x hello.sh",
                                                         "allow it to run"
                                                     ],
                                                     [
                                                         "./hello.sh",
                                                         "run it"
                                                     ],
                                                     [
                                                         "bash hello.sh",
                                                         "or run it without chmod"
                                                     ]
                                                 ]
                                    },
                                    {
                                        "t":  "variables and quoting",
                                        "lv":  "start",
                                        "rows":  [
                                                     [
                                                         "name=\"x\"",
                                                         "set a variable"
                                                     ],
                                                     [
                                                         "\"$name\"",
                                                         "use it, quoted"
                                                     ],
                                                     [
                                                         "${name}",
                                                         "use it with text attached"
                                                     ],
                                                     [
                                                         "$(cmd)",
                                                         "run a command and use its output"
                                                     ],
                                                     [
                                                         "\u0027text\u0027",
                                                         "literal text, nothing expands"
                                                     ],
                                                     [
                                                         "echo \"file: ${name}_backup\"",
                                                         "braces when text follows"
                                                     ],
                                                     [
                                                         "today=$(date +%F)",
                                                         "capture command output"
                                                     ],
                                                     [
                                                         "echo \"home is $HOME\"",
                                                         "home is /home/ana"
                                                     ],
                                                     [
                                                         "echo \u0027home is $HOME\u0027",
                                                         "home is $HOME"
                                                     ]
                                                 ]
                                    },
                                    {
                                        "t":  "arguments and input",
                                        "lv":  "start",
                                        "rows":  [
                                                     [
                                                         "$1 $2",
                                                         "first and second argument"
                                                     ],
                                                     [
                                                         "$#",
                                                         "number of arguments"
                                                     ],
                                                     [
                                                         "\"$@\"",
                                                         "all arguments, safely quoted"
                                                     ],
                                                     [
                                                         "shift",
                                                         "drop the first argument"
                                                     ],
                                                     [
                                                         "read -r var",
                                                         "read a line into var"
                                                     ],
                                                     [
                                                         "dir=\"${1:-.}\"",
                                                         "use first argument, or . if missing"
                                                     ]
                                                 ]
                                    },
                                    {
                                        "t":  "conditions",
                                        "lv":  "build",
                                        "rows":  [
                                                     [
                                                         "[ -f f ]",
                                                         "file exists"
                                                     ],
                                                     [
                                                         "[ -d d ]",
                                                         "folder exists"
                                                     ],
                                                     [
                                                         "[ \"$a\" -lt 5 ]",
                                                         "numeric less than"
                                                     ],
                                                     [
                                                         "a \u0026\u0026 b",
                                                         "b only if a succeeds"
                                                     ],
                                                     [
                                                         "a || b",
                                                         "b only if a fails"
                                                     ]
                                                 ]
                                    },
                                    {
                                        "t":  "loops",
                                        "lv":  "build",
                                        "rows":  [
                                                     [
                                                         "for x in list; do ...; done",
                                                         "loop over items"
                                                     ],
                                                     [
                                                         "for f in *.log",
                                                         "loop over files"
                                                     ],
                                                     [
                                                         "while cond; do ...; done",
                                                         "loop while true"
                                                     ],
                                                     [
                                                         "while read -r l; do ...; done \u003c f",
                                                         "read a file line by line"
                                                     ],
                                                     [
                                                         "break / continue",
                                                         "leave or skip a round"
                                                     ]
                                                 ]
                                    },
                                    {
                                        "t":  "functions",
                                        "lv":  "build",
                                        "rows":  [
                                                     [
                                                         "name() { ...; }",
                                                         "define a function"
                                                     ],
                                                     [
                                                         "local var=x",
                                                         "variable private to the function"
                                                     ],
                                                     [
                                                         "return 1",
                                                         "set the exit status"
                                                     ],
                                                     [
                                                         "$(fn)",
                                                         "capture what a function prints"
                                                     ]
                                                 ]
                                    },
                                    {
                                        "t":  "strings, arrays and math",
                                        "lv":  "advanced",
                                        "rows":  [
                                                     [
                                                         "${s%suffix}",
                                                         "remove a suffix"
                                                     ],
                                                     [
                                                         "${s#prefix}",
                                                         "remove a prefix"
                                                     ],
                                                     [
                                                         "${s//a/b}",
                                                         "replace all"
                                                     ],
                                                     [
                                                         "${arr[@]}",
                                                         "every array item"
                                                     ],
                                                     [
                                                         "$(( a + b ))",
                                                         "integer math"
                                                     ],
                                                     [
                                                         "echo \"${s%.txt}\"",
                                                         "report.final    (cut suffix)"
                                                     ],
                                                     [
                                                         "echo \"${s#*.}\"",
                                                         "final.txt       (cut shortest prefix)"
                                                     ],
                                                     [
                                                         "echo \"${s//./_}\"",
                                                         "report_final_txt"
                                                     ],
                                                     [
                                                         "echo \"${#s}\"",
                                                         "length"
                                                     ],
                                                     [
                                                         "echo \"${s^^}\"",
                                                         "upper case"
                                                     ],
                                                     [
                                                         "echo \"${fruits[@]}\"",
                                                         "all items"
                                                     ],
                                                     [
                                                         "echo \"${#fruits[@]}\"",
                                                         "how many"
                                                     ],
                                                     [
                                                         "declare -A age=([ana]=30 [raj]=28)",
                                                         "associative array"
                                                     ]
                                                 ]
                                    },
                                    {
                                        "t":  "safe and robust scripts",
                                        "lv":  "advanced",
                                        "rows":  [
                                                     [
                                                         "set -euo pipefail",
                                                         "fail fast"
                                                     ],
                                                     [
                                                         "trap \u0027cmd\u0027 EXIT",
                                                         "run cleanup on exit"
                                                     ],
                                                     [
                                                         "mktemp -d",
                                                         "safe temp folder"
                                                     ],
                                                     [
                                                         "command -v tool",
                                                         "check a tool exists"
                                                     ],
                                                     [
                                                         "\u003e\u00262",
                                                         "print to stderr"
                                                     ]
                                                 ]
                                    },
                                    {
                                        "t":  "real world patterns",
                                        "lv":  "advanced",
                                        "rows":  [
                                                     [
                                                         "getopts \"vo:\" opt",
                                                         "parse options"
                                                     ],
                                                     [
                                                         "${1:?msg}",
                                                         "require an argument"
                                                     ],
                                                     [
                                                         "\u003c\u003cEOF ... EOF",
                                                         "write a multi line block"
                                                     ],
                                                     [
                                                         "\u003c(cmd)",
                                                         "use command output as a file"
                                                     ],
                                                     [
                                                         "xargs -P4",
                                                         "run four jobs in parallel"
                                                     ],
                                                     [
                                                         "diff \u003c(sort a.txt) \u003c(sort b.txt)",
                                                         "process substitution"
                                                     ],
                                                     [
                                                         "printf \u0027%s\\n\u0027 *.jpg | xargs -P4 -n1 convert-image",
                                                         "run 4 at once"
                                                     ]
                                                 ]
                                    }
                                ],
                   "watch":  [
                                 "always quote expansions like `\"$file\"`. unquoted, a name with a space turns into two arguments.",
                                 "do not loop over `$(ls)`. names with spaces break. use a glob like `*.txt` instead.",
                                 "run `shellcheck script.sh`. it catches quoting bugs before they bite."
                             ]
               },
      "networking":  {
                         "sections":  [
                                          {
                                              "t":  "common ports",
                                              "lv":  "start",
                                              "rows":  [
                                                           [
                                                               "20 / 21 — FTP",
                                                               "file transfer (unencrypted; prefer SFTP on port 22)"
                                                           ],
                                                           [
                                                               "22 — SSH / SFTP",
                                                               "encrypted remote shell and secure file transfer"
                                                           ],
                                                           [
                                                               "25 — SMTP",
                                                               "sending email between mail servers"
                                                           ],
                                                           [
                                                               "53 — DNS",
                                                               "domain name lookups (UDP normally; TCP for large replies \u0026 zone transfers)"
                                                           ],
                                                           [
                                                               "80 / 443 — HTTP / HTTPS",
                                                               "web traffic (plaintext on 80; TLS-encrypted on 443)"
                                                           ],
                                                           [
                                                               "445 — SMB",
                                                               "Windows file sharing and network resources"
                                                           ],
                                                           [
                                                               "3306 — MySQL / 5432 — Postgres",
                                                               "default relational database listener ports"
                                                           ],
                                                           [
                                                               "3389 — RDP",
                                                               "Windows Remote Desktop Protocol"
                                                           ]
                                                       ]
                                          },
                                          {
                                              "t":  "network diagnostics",
                                              "lv":  "build",
                                              "rows":  [
                                                           [
                                                               "ip a \u0026\u0026 ip r",
                                                               "show local IP addresses, interfaces, and routing table"
                                                           ],
                                                           [
                                                               "ss -tulnp",
                                                               "list listening TCP/UDP sockets with process names and PIDs"
                                                           ],
                                                           [
                                                               "dig example.com +short",
                                                               "query DNS A record cleanly without verbose headers"
                                                           ],
                                                           [
                                                               "curl -I https://example.com",
                                                               "fetch only HTTP response headers (status, redirects, security headers)"
                                                           ],
                                                           [
                                                               "ping -c 4 1.1.1.1",
                                                               "test basic reachability and latency with 4 ICMP echo requests"
                                                           ],
                                                           [
                                                               "traceroute example.com",
                                                               "show each router hop between you and a destination host"
                                                           ],
                                                           [
                                                               "OSI: P · D · N · T · S · P · A",
                                                               "Physical, Data Link, Network, Transport, Session, Presentation, Application"
                                                           ]
                                                       ]
                                          }
                                      ],
                         "watch":  [
                                       "DNS usually runs over UDP port 53, but switches to TCP for large responses and zone transfers.",
                                       "prefer SFTP or SSH (port 22) over plaintext protocols like FTP (20/21) and Telnet (23)."
                                   ]
                     },
      "nmap":  {
                   "sections":  [
                                    {
                                        "t":  "host discovery \u0026 port scans",
                                        "lv":  "start",
                                        "rows":  [
                                                     [
                                                         "nmap -sn 192.168.1.0/24",
                                                         "host discovery only (ping sweep), no port scan"
                                                     ],
                                                     [
                                                         "nmap target",
                                                         "scan the top 1,000 common TCP ports"
                                                     ],
                                                     [
                                                         "nmap -p 22,80,443 target",
                                                         "scan specific comma-separated ports"
                                                     ],
                                                     [
                                                         "nmap -p- target",
                                                         "scan all 65,535 TCP ports"
                                                     ],
                                                     [
                                                         "nmap -sS -p- target",
                                                         "TCP SYN scan across all ports (requires root/sudo)"
                                                     ],
                                                     [
                                                         "nmap -sU --top-ports 20 target",
                                                         "scan the top 20 common UDP ports (DNS, SNMP, NTP)"
                                                     ],
                                                     [
                                                         "nmap -Pn target",
                                                         "skip host discovery and treat target as online"
                                                     ]
                                                 ]
                                    },
                                    {
                                        "t":  "service detection \u0026 output",
                                        "lv":  "build",
                                        "rows":  [
                                                     [
                                                         "nmap -sV target",
                                                         "probe open ports to identify service and version info"
                                                     ],
                                                     [
                                                         "nmap -sC target",
                                                         "run default safe NSE scripts"
                                                     ],
                                                     [
                                                         "nmap -sV -sC target",
                                                         "detect service versions and run default NSE scripts together"
                                                     ],
                                                     [
                                                         "nmap -O target",
                                                         "attempt OS fingerprinting (requires root/sudo)"
                                                     ],
                                                     [
                                                         "nmap -A target",
                                                         "aggressive scan: OS, version, default scripts, and traceroute"
                                                     ],
                                                     [
                                                         "nmap -T4 -oN scan.txt target",
                                                         "faster timing template and save normal output to a file"
                                                     ],
                                                     [
                                                         "nmap -oA full_scan target",
                                                         "save output in normal, XML, and grepable formats"
                                                     ]
                                                 ]
                                    }
                                ],
                   "watch":  [
                                 "only scan systems and lab targets you own or have explicit written permission to test.",
                                 "SYN scans (-sS), OS detection (-O), and UDP scans (-sU) usually require sudo.",
                                 "aggressive scans (-A, -T5) are noisy and can overload fragile services."
                             ]
               },
      "wireshark":  {
                        "sections":  [
                                         {
                                             "t":  "display filters",
                                             "lv":  "start",
                                             "rows":  [
                                                          [
                                                              "ip.addr == 192.168.1.10",
                                                              "show packets sent from or received by a specific IP"
                                                          ],
                                                          [
                                                              "ip.src == 192.168.1.10",
                                                              "match only packets coming from this source IP"
                                                          ],
                                                          [
                                                              "tcp.port == 443",
                                                              "filter traffic on port 443 (source or destination)"
                                                          ],
                                                          [
                                                              "dns || http",
                                                              "show only DNS lookups and unencrypted HTTP requests"
                                                          ],
                                                          [
                                                              "!(arp || icmp)",
                                                              "hide ARP and ICMP noise to focus on app traffic"
                                                          ],
                                                          [
                                                              "tcp.flags.syn == 1 \u0026\u0026 tcp.flags.ack == 0",
                                                              "spot new TCP connection attempts (initial SYN packets)"
                                                          ],
                                                          [
                                                              "http.request.method == \"POST\"",
                                                              "isolate HTTP POST submissions inside plaintext captures"
                                                          ],
                                                          [
                                                              "frame contains \"login\"",
                                                              "search raw packet bytes for a case-sensitive string"
                                                          ]
                                                      ]
                                         },
                                         {
                                             "t":  "capture \u0026 analysis",
                                             "lv":  "build",
                                             "rows":  [
                                                          [
                                                              "Follow -\u003e TCP Stream",
                                                              "right-click a packet to reconstruct the full conversation"
                                                          ],
                                                          [
                                                              "tshark -i eth0 -w capture.pcapng",
                                                              "capture live packets from the terminal into a file"
                                                          ],
                                                          [
                                                              "tshark -r capture.pcapng -Y \"dns\"",
                                                              "read a saved capture and apply a display filter"
                                                          ],
                                                          [
                                                              "Statistics -\u003e Conversations",
                                                              "see which IP pairs exchange the most bytes or packets"
                                                          ],
                                                          [
                                                              "Statistics -\u003e Protocol Hierarchy",
                                                              "view the percentage breakdown of protocols in a capture"
                                                          ],
                                                          [
                                                              "File -\u003e Export Objects -\u003e HTTP",
                                                              "extract unencrypted files transferred over HTTP"
                                                          ]
                                                      ]
                                         }
                                     ],
                        "watch":  [
                                      "display filters hide packets you already captured; capture filters (port 80) drop packets before saving.",
                                      "HTTPS traffic is encrypted by TLS — you see IPs, ports, and SNI, not request bodies.",
                                      "only capture traffic on networks you own or are explicitly authorized to monitor."
                                  ]
                    },
      "metasploit":  {
                         "sections":  [
                                          {
                                              "t":  "console, workspace \u0026 search",
                                              "lv":  "start",
                                              "rows":  [
                                                           [
                                                               "msfconsole -q",
                                                               "launch the Metasploit console quietly without the banner"
                                                           ],
                                                           [
                                                               "workspace -a lab1",
                                                               "create and switch to a separate project workspace"
                                                           ],
                                                           [
                                                               "db_status",
                                                               "check whether the PostgreSQL database is connected"
                                                           ],
                                                           [
                                                               "db_import scan.xml",
                                                               "import Nmap XML scan results into the workspace"
                                                           ],
                                                           [
                                                               "hosts \u0026\u0026 services",
                                                               "list discovered hosts and open services stored in the DB"
                                                           ],
                                                           [
                                                               "search type:auxiliary http",
                                                               "search modules by type, keyword, or CVE"
                                                           ],
                                                           [
                                                               "info \u003cmodule\u003e",
                                                               "read module description, options, targets, and references"
                                                           ]
                                                       ]
                                          },
                                          {
                                              "t":  "modules \u0026 sessions",
                                              "lv":  "build",
                                              "rows":  [
                                                           [
                                                               "use \u003cmodule\u003e",
                                                               "load an auxiliary, exploit, or post module"
                                                           ],
                                                           [
                                                               "show options",
                                                               "display required and optional settings for the active module"
                                                           ],
                                                           [
                                                               "set RHOSTS \u003ctarget-ip\u003e",
                                                               "set the authorized lab target address"
                                                           ],
                                                           [
                                                               "set LHOST \u003cyour-ip\u003e",
                                                               "set your local lab listener address"
                                                           ],
                                                           [
                                                               "check",
                                                               "safely test if a target appears vulnerable (when supported)"
                                                           ],
                                                           [
                                                               "run / exploit",
                                                               "execute the currently configured module"
                                                           ],
                                                           [
                                                               "sessions -l / sessions -i 1",
                                                               "list active sessions and interact with session 1"
                                                           ],
                                                           [
                                                               "background",
                                                               "send the active session to the background and return to msf"
                                                           ]
                                                       ]
                                          }
                                      ],
                         "watch":  [
                                       "only use Metasploit inside legal labs (e.g., local VMs, Hack The Box, TryHackMe) or with explicit written authorization.",
                                       "use setg sparingly — global options persist across modules and can point at the wrong target.",
                                       "prefer running check first when a module supports it, to avoid crashing lab services."
                                   ]
                     },
      "burp suite":  {
                         "sections":  [
                                          {
                                              "t":  "proxy \u0026 intercept",
                                              "lv":  "start",
                                              "rows":  [
                                                           [
                                                               "127.0.0.1:8080",
                                                               "default Burp HTTP proxy listener address and port"
                                                           ],
                                                           [
                                                               "http://burp",
                                                               "download Burp\u0027s CA certificate while proxying to inspect HTTPS"
                                                           ],
                                                           [
                                                               "Proxy -\u003e Intercept on/off",
                                                               "pause live browser requests to inspect or edit before sending"
                                                           ],
                                                           [
                                                               "Ctrl+F / Forward",
                                                               "send the currently intercepted request onward"
                                                           ],
                                                           [
                                                               "Target -\u003e Scope",
                                                               "define authorized target hosts so noise stays filtered out"
                                                           ],
                                                           [
                                                               "HTTP history filter: Show only in-scope",
                                                               "keep your request history focused on authorized targets"
                                                           ]
                                                       ]
                                          },
                                          {
                                              "t":  "repeater, decoder \u0026 workflow",
                                              "lv":  "build",
                                              "rows":  [
                                                           [
                                                               "Ctrl+R -\u003e Repeater",
                                                               "send any request to Repeater to tweak and resend manually"
                                                           ],
                                                           [
                                                               "Ctrl+I -\u003e Intruder",
                                                               "send a request to Intruder for controlled parameterized testing"
                                                           ],
                                                           [
                                                               "Ctrl+Shift+D / Decoder",
                                                               "encode or decode Base64, URL, HTML, and Hex strings"
                                                           ],
                                                           [
                                                               "Comparer",
                                                               "diff two responses side-by-side to spot auth or data differences"
                                                           ],
                                                           [
                                                               "Match and Replace",
                                                               "auto-swap headers or tokens on every proxied request"
                                                           ],
                                                           [
                                                               "Organiser / Notes",
                                                               "save interesting requests and notes while reviewing an app"
                                                           ]
                                                       ]
                                          }
                                      ],
                         "watch":  [
                                       "always configure Target Scope first so background browser traffic doesn\u0027t mix into your testing.",
                                       "never test sites outside written scope or bug bounty rules — intercepting your own lab app is the safe way to learn.",
                                       "Burp Community throttles Intruder heavily; Repeater is usually faster for manual learning and verification."
                                   ]
                     },
      "web security":  {
                           "sections":  [
                                            {
                                                "t":  "http status codes",
                                                "lv":  "start",
                                                "rows":  [
                                                             [
                                                                 "200 / 301 / 302",
                                                                 "OK, permanent redirect, temporary redirect"
                                                             ],
                                                             [
                                                                 "400 / 401 / 403 / 404 / 429",
                                                                 "Bad Request, Unauthorized, Forbidden, Not Found, Too Many Requests"
                                                             ],
                                                             [
                                                                 "500 / 502 / 503",
                                                                 "Internal Server Error, Bad Gateway, Service Unavailable"
                                                             ]
                                                         ]
                                            },
                                            {
                                                "t":  "security headers \u0026 checks",
                                                "lv":  "build",
                                                "rows":  [
                                                             [
                                                                 "Content-Security-Policy",
                                                                 "restricts allowed script/style/media sources to reduce XSS impact"
                                                             ],
                                                             [
                                                                 "Strict-Transport-Security",
                                                                 "tells browsers to connect only over HTTPS (HSTS)"
                                                             ],
                                                             [
                                                                 "Set-Cookie: HttpOnly; Secure; SameSite=Lax",
                                                                 "protects session cookies from JS reads, HTTP leaks, and basic CSRF"
                                                             ],
                                                             [
                                                                 "X-Content-Type-Options: nosniff",
                                                                 "stops browsers from MIME-sniffing responses into executable types"
                                                             ],
                                                             [
                                                                 "XSS · SQLi · IDOR · CSRF · SSRF",
                                                                 "core web checks: output encoding, parameterized queries, authz, anti-CSRF tokens, allowlists"
                                                             ]
                                                         ]
                                            }
                                        ],
                           "watch":  [
                                         "never rely on client-side validation or hidden fields alone — enforce checks and authorization on the server."
                                     ]
                       }
  };

  /* ---------------------------------------------------------------
     state & rendering
  ---------------------------------------------------------------- */
  var TECHS = Object.keys(SHEET);
  var esc = function (s) {
    return String(s).replace(/[&<>"]/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m];
    });
  };
  var fmt = function (s) {
    return esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
  };
  var STAR_KEY = 'cheatsheets-starred-v1';
  var starred = loadStars();
  var S = { tech: 'linux', sec: 'all', q: '' };
  var toastT = null;

  function loadStars() {
    try {
      var raw = localStorage.getItem(STAR_KEY);
      var obj = raw ? JSON.parse(raw) : {};
      return (obj && typeof obj === 'object') ? obj : {};
    } catch (_) {
      return {};
    }
  }

  function saveStars() {
    try { localStorage.setItem(STAR_KEY, JSON.stringify(starred)); } catch (_) {}
  }

  function starKey(tech, cmd) {
    return tech + '::' + cmd;
  }

  function starCount() {
    return Object.keys(starred).length;
  }

  function toast(m) {
    if (!toastEl) return;
    toastEl.textContent = m;
    toastEl.hidden = false;
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.hidden = true; }, 1400);
  }

  function view() {
    var q = S.q.trim().toLowerCase();
    if (S.tech === 'starred') {
      var secs = [];
      TECHS.forEach(function (t) {
        if (S.sec !== 'all' && S.sec !== t) return;
        SHEET[t].sections.forEach(function (s) {
          var rows = s.rows.filter(function (r) {
            return starred[starKey(t, r[0])] &&
              (!q || (t + ' ' + s.t + ' ' + r[0] + ' ' + r[1]).toLowerCase().indexOf(q) >= 0);
          });
          if (rows.length) secs.push({ tech: t, s: { t: t + ' · ' + s.t, lv: s.lv }, rows: rows });
        });
      });
      return { secs: secs, watch: [] };
    }
    var D = SHEET[S.tech];
    var secs = D.sections.map(function (s, i) { return { s: s, i: i }; });
    if (S.sec !== 'all') secs = secs.filter(function (x) { return String(x.i) === S.sec; });
    secs = secs.map(function (x) {
      return {
        tech: S.tech,
        s: x.s,
        i: x.i,
        rows: x.s.rows.filter(function (r) {
          return !q || (x.s.t + ' ' + r[0] + ' ' + r[1]).toLowerCase().indexOf(q) >= 0;
        })
      };
    }).filter(function (x) { return x.rows.length; });
    var watch = (S.sec === 'all') ? D.watch.filter(function (w) { return !q || w.toLowerCase().indexOf(q) >= 0; }) : [];
    return { secs: secs, watch: watch };
  }

  function render() {
    var sc = starCount();
    var pillList = TECHS.map(function (t) { return [t, t]; });
    pillList.push(['starred', sc ? '★ starred (' + sc + ')' : '★ starred']);

    techsEl.innerHTML = pillList.map(function (p) {
      var on = p[0] === S.tech;
      return '<button type="button" role="tab" aria-selected="' + (on ? 'true' : 'false') +
        '" class="cs-pill' + (on ? ' on' : '') + '" data-cs-act="tech" data-v="' + esc(p[0]) + '">' + esc(p[1]) + '</button>';
    }).join('');

    var chipList;
    if (S.tech === 'starred') {
      var starredTechs = TECHS.filter(function (t) {
        return SHEET[t].sections.some(function (s) {
          return s.rows.some(function (r) { return starred[starKey(t, r[0])]; });
        });
      });
      chipList = [['all', 'all saved']].concat(starredTechs.map(function (t) { return [t, t]; }));
    } else {
      var D = SHEET[S.tech];
      chipList = [['all', 'all topics']].concat(D.sections.map(function (s, i) { return [String(i), s.t]; }));
    }
    chipsEl.innerHTML = chipList.map(function (c) {
      var on = c[0] === S.sec;
      return '<button type="button" aria-pressed="' + (on ? 'true' : 'false') +
        '" class="cs-chip' + (on ? ' on' : '') + '" data-cs-act="sec" data-v="' + esc(c[0]) + '">' + esc(c[1]) + '</button>';
    }).join('');

    var v = view();
    var n = v.secs.reduce(function (a, x) { return a + x.rows.length; }, 0);
    if (countEl) countEl.textContent = n + (n === 1 ? ' command' : ' commands');

    var emptyMsg = (S.tech === 'starred' && !sc)
      ? 'no saved commands yet. click ☆ on any command to star it.'
      : 'nothing matches "' + esc(S.q) + '" in ' + esc(S.tech) + '. try fewer letters.';

    stageEl.innerHTML = (v.secs.length || v.watch.length)
      ? '<div class="cs-grid">' +
        v.secs.map(function (x) {
          return '<section class="cs-sec"><div class="cs-sec-h"><h2>' + esc(x.s.t) + '</h2><span>' + esc(x.s.lv) + '</span></div>' +
            x.rows.map(function (r) {
              var k = starKey(x.tech, r[0]);
              var isStar = !!starred[k];
              return '<div class="cs-row">' +
                '<div class="cs-row-main"><code>' + esc(r[0]) + '</code><small>' + esc(r[1]) + '</small></div>' +
                '<div class="cs-row-actions">' +
                  '<button type="button" class="cs-btn cs-star' + (isStar ? ' on' : '') + '" data-cs-act="star" data-k="' + esc(k) +
                    '" aria-pressed="' + (isStar ? 'true' : 'false') + '" aria-label="' + (isStar ? 'unstar ' : 'star ') + esc(r[0]) +
                    '" title="' + (isStar ? 'remove from saved' : 'save command') + '">' + (isStar ? '★' : '☆') + '</button>' +
                  '<button type="button" class="cs-btn cs-copy" data-cs-act="copy" data-c="' + esc(r[0]) +
                    '" aria-label="copy ' + esc(r[0]) + '" title="copy command">copy</button>' +
                '</div></div>';
            }).join('') + '</section>';
        }).join('') +
        (v.watch.length
          ? '<section class="cs-sec cs-watch"><div class="cs-sec-h"><h2>watch out</h2><span>common traps</span></div><ul>' +
            v.watch.map(function (w) { return '<li>' + fmt(w) + '</li>'; }).join('') + '</ul></section>'
          : '') +
        '</div>'
      : '<p class="cs-empty">' + emptyMsg + '</p>';
  }

  function copy(text, btn) {
    var markCopied = function () {
      toast('copied');
      if (!btn) return;
      btn.textContent = 'copied';
      btn.classList.add('copied');
      clearTimeout(btn._t);
      btn._t = setTimeout(function () {
        btn.textContent = 'copy';
        btn.classList.remove('copied');
      }, 1200);
    };
    var fallback = function () {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (_) {}
      ta.remove();
      if (ok) markCopied();
      else toast('select the text to copy');
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(markCopied, fallback);
    } else {
      fallback();
    }
  }

  /* ---------------------------------------------------------------
     events & boot
  ---------------------------------------------------------------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-cs-act]');
    if (!b) return;
    var a = b.dataset.csAct;
    if (a === 'tech') {
      S.tech = b.dataset.v;
      S.sec = 'all';
      try { history.replaceState(null, '', '#' + encodeURIComponent(S.tech)); } catch (_) {}
      render();
    } else if (a === 'sec') {
      S.sec = b.dataset.v;
      render();
    } else if (a === 'copy') {
      copy(b.dataset.c, b);
    } else if (a === 'star') {
      var k = b.dataset.k;
      if (starred[k]) {
        delete starred[k];
        toast('removed');
      } else {
        starred[k] = true;
        toast('saved');
      }
      saveStars();
      render();
    }
  });

  findEl.addEventListener('input', function (e) {
    S.q = e.target.value;
    render();
  });

  document.addEventListener('keydown', function (e) {
    var tag = document.activeElement && document.activeElement.tagName;
    if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
      e.preventDefault();
      findEl.focus();
    } else if (e.key === 'Escape' && document.activeElement === findEl && findEl.value) {
      findEl.value = '';
      S.q = '';
      render();
    }
  });

  window.addEventListener('hashchange', function () {
    var t = decodeURIComponent(location.hash.slice(1));
    if ((SHEET[t] || t === 'starred') && t !== S.tech) {
      S.tech = t;
      S.sec = 'all';
      render();
    }
  });

  var h = decodeURIComponent(location.hash.slice(1));
  S.tech = (SHEET[h] || h === 'starred') ? h : 'linux';
  render();
})();
