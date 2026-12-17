(function () {
  'use strict';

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
  var controlsEl = document.getElementById('controls');
  var stageEl = document.getElementById('stage');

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
