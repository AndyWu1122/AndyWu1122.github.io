// 全站共用的小功能。每一段都會先檢查頁面上有沒有那個元素，沒有就跳過。
// 1. 導覽列的捲動進度  2. 開場打字  3. 監控曲線（canvas）  4. 頁尾的咪咪  5. 彩蛋終端機
// 6. 終端機的隱藏指令動畫（sudo rm -rf /、reboot、meow）  7. F12 主控台的招呼
(function () {
  "use strict";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.body.dataset.root || "";   // 首頁是 ""，專案頁是 "../"
  const $ = (id) => document.getElementById(id);
  // 頁面語言：<html lang="en"> 是英文版（/en/），其他都是中文
  const EN = /^en/i.test(document.documentElement.lang || "");
  const TIMELINE = [
    ["2026-12-03", "手沖大賽評分", "Pour-over competition judging"],
    ["2026-11-29", "個人網頁上線", "Launched this site"],
    ["2026-11-27", "異地加密備份", "Encrypted offsite backups"],
    ["2026-11-24", "校園鬼抓人", "GPS Tag"],
    ["2026-11-23", "投資組合檢查", "Portfolio checker"],
    ["2026-11-17", "硬碟被快照塞滿", "Snapshots filled the disk"],
    ["2026-11-16", "每日晨報", "Morning Briefing"],
    ["2026-11-10", "遠端關筆電", "Remote laptop shutdown"],
    ["2026-11-05", "Arduino 溫濕度紀錄", "Arduino temperature and humidity logger"],
    ["2026-11-03", "設定全部進 git，開始寫開發日誌", "Every config in git, plus a dev log"],
    ["2026-10-24", "咖啡紀錄 App", "Coffee Log app"],
    ["2026-08", "第一批服務上線", "First services"],
    ["2026-04", "用舊筆電架起 Proxmox", "Proxmox on an old laptop"],
    ["2025-09", "進入成大電機系", "Started EE at NCKU"]
  ].map(([d, zh, en]) => "* " + d + "  " + (EN ? en : zh));
  const T = EN ? {
    hint: "Tap the screen above to spike the CPU",
    cat: ["Meow~ did you read today's briefing?", "Have you tried GPS Tag?", "Press ~ to open the terminal", "The server idles at just 1.9 W", "Rumor says typing meow in the terminal does something", "Please don't touch my keyboard", "I live in the morning briefing too", "Never type sudo rm -rf /", "Bet you can't catch me. Try tag"],
    projects: { "homelab": "Self-hosted Homelab", "task-dashboard": "Morning Briefing", "gps-tag": "GPS Tag", "pc-control": "Remote Control Panel", "coffee-log": "Coffee Log", "pourover-judge": "Pour-over Judging" },
    files: {
      about: ["I'm Andy, an Electrical Engineering student at NCKU.", "I like turning small everyday annoyances into tools. Most of them run on a server I set up myself."],
      contact: ["GitHub  github.com/AndyWu1122"],
      timeline: TIMELINE
    },
    fab: "Terminal", dialog: "Interactive terminal", close: "Close Esc",
    greet: "Welcome! Type help to see available commands.",
    opening: (p) => "Opening " + p + " …",
    help: ["Available commands:", "  whoami          who I am", "  ls [projects]   list files or projects",
           "  cat <file>      about.md, contact.txt, timeline.log", "  open <project>  open a project page (cd works too)",
           "  cd ~            back to the home page", "  clear           clear the screen", "  exit            close the terminal"],
    whoami: "Andy — Electrical Engineering student at NCKU. This site collects the projects I've built.",
    catNeed: "cat: missing file name, e.g. cat about.md", catMissing: (f) => "cat: " + f + ": No such file",
    noProject: (a) => "Project not found: " + a + ". Try ls projects",
    sudo: "andy is not in the sudoers file. This incident will be reported.",
    notFound: (c) => c + ": command not found (type help to see available commands)",
    secret: ["Shh, these aren't in help:", "  sudo rm -rf /   never do this", "  reboot          restart the server", "  meow            call Mimi's friends",
             "  matrix          code rain", "  htop            see who's eating the CPU", "  tag             catch Mimi", "  brew            make a pour-over", "  hack            hack in (not really)"],
    rmDenied: (f) => "rm: cannot remove '" + f + "': Permission denied (try sudo?)",
    rmMissing: "rm: missing operand (e.g. sudo rm -rf /)",
    rm: { pw: "[sudo] password for andy: ", removed: (f) => "removed '" + f + "'",
          oops: ["…", "Just kidding.", "Restoring from backup"], done: "Restore complete. Nothing was lost. Please don't do that again." },
    reboot: {
      bcast: "Broadcast message from andy@ncku: The system is going down for reboot NOW!",
      boot: ["ANDY BIOS v2026.11   Press DEL to enter setup (there is no setup)", "Memory check ................ OK", "Loading andy@ncku …", "",
             ["OK", "Started coffee.service"], ["OK", "Started the morning briefing (06:30 sharp)"], ["OK", "Started Mimi, the desk pet"],
             ["OK", "Mounted /projects (6 projects)"], ["WARN", "Homework not finished, skipping"], ["OK", "Reached target: personal site"], ""],
      login: ["andy@ncku login: ", "andy"], done: "Welcome back. Last login: just now"
    },
    meow: { call: "Calling Mimi's friends…", say: "meow", done: "Meow. Those were all Mimi's friends." },
    matrix: { start: "Connecting to the matrix…", msg: "Follow the cat.", done: "The code rain stopped." },
    htop: {
      procs: [[42, "Mimi (asleep on the keyboard)", 99, 3.1], [630, "Morning briefing", 6, 8.4], [1124, "GPS Tag server", 4, 5.2], [2718, "Remote control panel", 2, 2.8],
              [1024, "Coffee machine", 1.5, 0.9], [300, "Backup", 0.8, 1.6], [4242, "htop", 0.6, 0.4], [9999, "Homework", 0, 0.1]],
      tasks: (up) => "Tasks: 8, 1 running   Uptime: " + up, head: "  PID  CPU%  MEM%  COMMAND", quit: " quit (any key or tap works too)",
      done: "htop exited. Mimi is still using 99% of the CPU."
    },
    tag: {
      start: "Mimi is loose! Click or tap Mimi to catch", hud: (s) => "Catch Mimi! " + s + "s left", quit: "Give up", meow: "Meow!",
      caught: (t) => "Caught in " + t + " s!", done: (t) => "You caught Mimi in " + t + " seconds.",
      away: "Time's up, Mimi got away. Type tag to try again.", quitDone: "Game over. Mimi says come back soon."
    },
    brew: {
      start: "Brewing a pour-over…",
      steps: [["Grind", "18 g, medium-fine", 1200], ["Bloom", "30 s", 1500], ["Pour ", "250 ml at 92°C", 2200], ["Done ", "careful, it's hot"]],
      done: "Coffee's ready. The real tasting notes are in the Coffee Log app (open coffee-log)."
    },
    hack: {
      start: "Hacking in… (not really)", progress: "Hacking", retry: "Retrying…", cat: "Mimi: nothing actually happened.",
      lines: ["Bypassing firewall layer 7", "Decrypting coffee.key", "Downloading more RAM", "Injecting meow.dll", "Cracking the treat cabinet",
              "Compiling hollywood.exe", "Sweeping bugs under the rug", "Reversing the polarity"],
      done: "Nothing was hacked. You just watched a cool animation."
    },
    console: ["Hi, you found me.", "Press ~ on the page to open the terminal, then type ls -a.", "No framework here. The source is at github.com/AndyWu1122/AndyWu1122.github.io"]
  } : {
    hint: "點一下上面的畫面，CPU 會飆高",
    cat: ["喵～今天的晨報看了嗎？", "要不要玩鬼抓人？", "按 ~ 可以打開終端機", "主人的伺服器閒置只吃 1.9 W", "聽說在終端機打 meow 會有驚喜", "不要摸我的鍵盤", "我也住在晨報裡", "千萬不要打 sudo rm -rf /", "你抓得到我嗎？試試 tag"],
    projects: { "homelab": "自架 Homelab", "task-dashboard": "每日晨報", "gps-tag": "GPS 鬼抓人", "pc-control": "遠端控制台", "coffee-log": "咖啡紀錄", "pourover-judge": "手沖大賽評分" },
    files: {
      about: ["我是 Andy，成大電機學生。", "我喜歡把生活裡的小麻煩做成工具，大部分跑在自己架的伺服器上。"],
      contact: ["GitHub  github.com/AndyWu1122"],
      timeline: TIMELINE
    },
    fab: "終端機", dialog: "可以打字的終端機", close: "關閉 Esc",
    greet: "歡迎！打 help 看可以用的指令。",
    opening: (p) => "正在打開 " + p + " …",
    help: ["可以用的指令：", "  whoami          我是誰", "  ls [projects]   列出檔案或專案",
           "  cat <檔名>      about.md、contact.txt、timeline.log", "  open <專案>     打開專案頁（也可以用 cd）",
           "  cd ~            回首頁", "  clear           清畫面", "  exit            關掉終端機"],
    whoami: "Andy — 成大電機學生，這裡記錄我做過的專案。",
    catNeed: "cat: 要給檔名，例如 cat about.md", catMissing: (f) => "cat: " + f + ": 沒有這個檔案",
    noProject: (a) => "找不到專案 " + a + "，打 ls projects 看有哪些",
    sudo: "andy 不在 sudoers 名單裡，這件事會被回報。",
    notFound: (c) => c + ": command not found（打 help 看可以用的指令）",
    secret: ["噓，這些 help 裡沒有：", "  sudo rm -rf /   千萬不要", "  reboot          重開機", "  meow            叫咪咪的朋友來",
             "  matrix          程式碼雨", "  htop            看誰在吃 CPU", "  tag             抓咪咪", "  brew            沖一杯手沖", "  hack            入侵（假的）"],
    rmDenied: (f) => "rm: 無法移除 '" + f + "'：權限不夠（要加 sudo？）",
    rmMissing: "rm: 少了要刪的東西（例如 sudo rm -rf /）",
    rm: { pw: "[sudo] andy 的密碼：", removed: (f) => "已刪除 '" + f + "'",
          oops: ["……", "開玩笑的。", "還好有備份，正在還原"], done: "還原完成，什麼都沒少。下次不要亂打了。" },
    reboot: {
      bcast: "Broadcast message from andy@ncku：系統要重新開機了！",
      boot: ["ANDY BIOS v2026.11   按 DEL 進入設定（其實沒有設定）", "記憶體檢查 ................ OK", "正在載入 andy@ncku …", "",
             ["OK", "啟動 coffee.service（咖啡機）"], ["OK", "啟動 每日晨報（06:30 準時送達）"], ["OK", "啟動 咪咪（桌寵）"],
             ["OK", "掛載 /projects（6 個專案）"], ["WARN", "作業還沒寫完，先跳過"], ["OK", "抵達目標：個人網頁"], ""],
      login: ["andy@ncku login: ", "andy"], done: "歡迎回來。上次登入：剛剛"
    },
    meow: { call: "正在呼叫咪咪的朋友…", say: "喵", done: "喵。剛剛那些都是咪咪的朋友。" },
    matrix: { start: "正在連線到 matrix…", msg: "跟著咪咪走。", done: "程式碼雨停了。" },
    htop: {
      procs: [[42, "咪咪（睡在鍵盤上）", 99, 3.1], [630, "每日晨報", 6, 8.4], [1124, "鬼抓人伺服器", 4, 5.2], [2718, "遠端控制台", 2, 2.8],
              [1024, "咖啡機", 1.5, 0.9], [300, "備份", 0.8, 1.6], [4242, "htop", 0.6, 0.4], [9999, "作業", 0, 0.1]],
      tasks: (up) => "工作 8 個，1 個執行中   運作時間 " + up, head: "  PID  CPU%  MEM%  指令", quit: " 離開（任意鍵或點一下也可以）",
      done: "htop 結束。咪咪還是佔著 99% 的 CPU。"
    },
    tag: {
      start: "咪咪跑出來了！用滑鼠或手指點到牠就算抓到", hud: (s) => "抓住咪咪！剩 " + s + " 秒", quit: "放棄", meow: "喵！",
      caught: (t) => "抓到了！用了 " + t + " 秒", done: (t) => "抓到咪咪了，用了 " + t + " 秒。",
      away: "時間到，咪咪跑掉了。再打 tag 挑戰一次。", quitDone: "不玩了。咪咪說下次再來。"
    },
    brew: {
      start: "正在沖一杯手沖…",
      steps: [["磨豆", "18g・中細研磨", 1200], ["悶蒸", "30 秒", 1500], ["注水", "250ml・92°C", 2200], ["完成", "小心燙"]],
      done: "咖啡好了。真的喝過的紀錄在咖啡紀錄 App（open coffee-log）。"
    },
    hack: {
      start: "正在入侵……（假的）", progress: "入侵中", retry: "再試一次…", cat: "咪咪：其實什麼都沒發生。",
      lines: ["繞過防火牆第 7 層", "解密 coffee.key", "下載更多 RAM", "注入 meow.dll", "破解罐罐櫃的密碼", "編譯 hollywood.exe", "把 bug 掃到地毯下", "反轉電源極性"],
      done: "什麼都沒被入侵，你只是看了一段很酷的動畫。"
    },
    console: ["嗨，被你找到了。", "在頁面上按 ~ 打開終端機，再打 ls -a。", "這個網站沒有用框架，原始碼都在 github.com/AndyWu1122/AndyWu1122.github.io"]
  };
  // 咪咪的 15×9 像素圖（兩格走路動作）：O = 毛色、d = 深色（眼睛、條紋、腳）。頁尾、meow 指令、F12 主控台共用
  const CAT = [[
    "...........O..O", "...........OOOO", "O..........OdOd", "O..........OOOO", ".O..OOOOOOOOOO.",
    "..OOOdOOdOOOOO.", "..OOOOOOOOOOO..", "...O.O....O.O..", "...d.d....d.d.."
  ], [
    "...........O..O", "...........OOOO", ".O.........OdOd", "O..........OOOO", "O...OOOOOOOOOO.",
    ".OOOOdOOdOOOOO.", "..OOOOOOOOOOO..", "..O...O..O...O.", "..d...d..d...d."
  ]];

  /* ---------- 1. 捲動進度 ---------- */
  const prog = $("nav-prog"), bar = $("nav-bar");
  if (prog && bar) {
    let busy = false;
    const update = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const r = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      const n = Math.round(r * 10);
      prog.innerHTML = "[<b>" + "█".repeat(n) + "</b>" + "░".repeat(10 - n) + "] " + String(Math.round(r * 100)).padStart(3, " ") + "%";
      bar.style.width = r * 100 + "%";
      busy = false;
    };
    addEventListener("scroll", () => { if (!busy) { busy = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener("resize", update);
    update();
  }

  /* ---------- 2. 開場打字 ---------- */
  const typed = $("typed");
  if (typed && !reduce) {
    const word = typed.textContent;
    typed.textContent = "";
    let i = 0;
    setTimeout(function step() {
      typed.textContent = word.slice(0, ++i);
      if (i < word.length) setTimeout(step, 95);
    }, 350);
  }
  const hint = $("hint");
  if (hint && matchMedia("(hover: none)").matches) hint.textContent = T.hint;

  /* ---------- 3. 監控曲線 ---------- */
  const cv = $("monitor");
  const monCtx = cv && cv.getContext ? cv.getContext("2d") : null;
  if (monCtx) {
    const hero = cv.parentElement, ctx = monCtx;
    const css = getComputedStyle(document.documentElement);
    const COLORS = ["--x-g1", "--x-g2", "--x-g3"].map((v) => css.getPropertyValue(v).trim());
    const GRID = css.getPropertyValue("--x-line").trim();
    const STEP = 7, base = [0.34, 0.52, 0.18], vol = [0.05, 0.018, 0.07];
    let W = 0, H = 0, S = [], off = 0, mx = -999, heat = 0, visible = true, raf = 0;
    const fresh = (i, prev) => Math.min(0.95, Math.max(0.03, prev + (base[i] - prev) * 0.08 + (Math.random() - 0.5) * vol[i] * 2));
    const y = (v) => H - 14 - v * H * 0.62;
    function resize() {
      const dpr = Math.min(2, devicePixelRatio || 1);
      W = hero.clientWidth; H = hero.clientHeight;
      if (!W || !H) return;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.ceil(W / STEP) + 3;
      S = base.map((b, i) => { const a = [b]; for (let k = 1; k < n; k++) a.push(fresh(i, a[k - 1])); return a; });
      draw();
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = GRID; ctx.lineWidth = 1; ctx.beginPath();
      for (let gy = H - 14; gy > 0; gy -= 44) { ctx.moveTo(0, gy + 0.5); ctx.lineTo(W, gy + 0.5); }
      ctx.stroke();
      S.forEach((pts, i) => {
        ctx.beginPath();
        for (let k = 0; k < pts.length; k++) {
          const x = k * STEP - off;
          const bump = heat * Math.exp(-Math.pow((x - mx) / 90, 2)) * (i === 0 ? 0.55 : i === 2 ? 0.4 : 0.12);
          const yy = y(Math.min(0.98, pts[k] + bump));
          if (k) ctx.lineTo(x, yy); else ctx.moveTo(x, yy);
        }
        ctx.strokeStyle = COLORS[i]; ctx.globalAlpha = 0.75; ctx.lineWidth = 1.6;
        ctx.shadowColor = COLORS[i]; ctx.shadowBlur = 10; ctx.stroke(); ctx.shadowBlur = 0;
        if (i === 0) { ctx.lineTo(W + STEP, H); ctx.lineTo(-STEP, H); ctx.closePath(); ctx.fillStyle = COLORS[0]; ctx.globalAlpha = 0.07; ctx.fill(); }
        ctx.globalAlpha = 1;
      });
    }
    function frame() {
      off += 0.9;
      if (off >= STEP) { off -= STEP; S.forEach((pts, i) => { pts.shift(); pts.push(fresh(i, pts[pts.length - 1])); }); }
      heat *= 0.985;
      draw();
      raf = requestAnimationFrame(frame);
    }
    const start = () => { if (!raf && !reduce && visible && !document.hidden) raf = requestAnimationFrame(frame); };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const poke = (e, amount) => {
      const r = hero.getBoundingClientRect();
      mx = e.clientX - r.left; heat = Math.min(1, heat + amount);
      if (reduce) draw();
    };
    hero.addEventListener("pointermove", (e) => poke(e, 0.05));
    hero.addEventListener("pointerdown", (e) => poke(e, 1));
    new IntersectionObserver((es) => { visible = es[0].isIntersecting; visible ? start() : stop(); }).observe(hero);
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
    if ("ResizeObserver" in window) new ResizeObserver(resize).observe(hero); else addEventListener("resize", resize);
    resize(); start();
  }

  // SVG 的 animateMotion 不吃 CSS 的 prefers-reduced-motion，要自己停
  if (reduce) document.querySelectorAll("svg.flow").forEach((s) => { if (s.pauseAnimations) { s.pauseAnimations(); s.setCurrentTime && s.setCurrentTime(0); } });

  /* ---------- 4. 咪咪 ---------- */
  const catCv = $("cat-cv");
  const catCtx = catCv && catCv.getContext ? catCv.getContext("2d") : null;
  if (catCtx) {
    const ctx = catCtx, btn = $("cat"), track = $("cat-track"), bub = $("bubble");
    const FRAMES = CAT;
    const LINES = T.cat;
    let x = 20, dir = 1, f = 0, t = 0, li = 0, raf = 0, hideT;
    function paint() {
      const css = getComputedStyle(document.documentElement);
      const col = { O: css.getPropertyValue("--cat").trim(), d: css.getPropertyValue("--cat-dk").trim() };
      ctx.clearRect(0, 0, 15, 9);
      FRAMES[f].forEach((row, r) => [...row].forEach((ch, c) => {
        if (col[ch]) { ctx.fillStyle = col[ch]; ctx.fillRect(dir > 0 ? c : 14 - c, r, 1, 1); }
      }));
    }
    function place() { btn.style.transform = "translateX(" + x + "px)"; if (!bub.hidden) bub.style.left = x + 30 + "px"; }
    function loop() {
      const max = track.clientWidth - 60;
      x += 0.55 * dir;
      if (x > max) { x = max; dir = -1; paint(); }
      if (x < 0) { x = 0; dir = 1; paint(); }
      if (++t % 12 === 0) { f = 1 - f; paint(); }
      place();
      raf = requestAnimationFrame(loop);
    }
    btn.addEventListener("click", () => {
      bub.textContent = LINES[li++ % LINES.length];
      bub.hidden = false; place();
      clearTimeout(hideT); hideT = setTimeout(() => (bub.hidden = true), 2800);
    });
    paint(); place();
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", paint);
    new IntersectionObserver((es) => {
      cancelAnimationFrame(raf); raf = 0;
      if (es[0].isIntersecting && !reduce) raf = requestAnimationFrame(loop);
    }).observe(track);
  }

  /* ---------- 5. 彩蛋終端機 ---------- */
  const PROJECTS = T.projects;
  const FILES = Object.assign({ ".secret": T.secret }, T.files);   // .secret.txt 只有 ls -a 看得到
  document.body.insertAdjacentHTML("beforeend",
    '<button class="fab" id="fab" aria-haspopup="dialog"><b>›_</b> ' + T.fab + '</button>' +
    '<div class="term" id="term" hidden role="dialog" aria-modal="true" aria-label="' + T.dialog + '"><div class="term-box">' +
    '<div class="term-bar"><span>andy@ncku: ~</span><button id="term-close">' + T.close + '</button></div>' +
    '<div class="term-out" id="term-out" aria-live="polite"></div>' +
    '<form class="term-form" id="term-form"><label class="pr" for="term-in">andy@ncku:~$</label>' +
    '<input id="term-in" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="send"></form>' +
    "</div></div>");
  const term = $("term"), out = $("term-out"), input = $("term-in"), fab = $("fab");
  let hist = [], hi = 0, greeted = false;
  const line = (text, cls) => { const d = document.createElement("div"); if (cls) d.className = cls; d.textContent = text; out.appendChild(d); return d; };
  function openTerm() {
    term.hidden = false;
    if (!greeted) { line(T.greet, "dim"); greeted = true; }
    setTimeout(() => input.focus(), 0);
  }
  function closeTerm() { term.hidden = true; fab.focus(); }
  const projName = (a) => (a || "").replace(/^(\.\/)?(~\/)?projects\//, "").replace(/\/$/, "");
  const go = (path) => { location.href = root + path; return [T.opening(path)]; };
  const CMDS = {
    help: () => T.help,
    whoami: () => [T.whoami],
    ls: (a) => /^-\w*a/.test(a[0] || "") ? [".  ..  .secret.txt  about.md  contact.txt  timeline.log  projects/"]
             : a[0] && projName(a[0] + "/") === "" ? [Object.keys(PROJECTS).map((p) => p + "/").join("  ")]
             : ["about.md  contact.txt  timeline.log  projects/"],
    cat: (a) => {
      if (!a[0]) return [T.catNeed];
      const f = a[0].replace(/\.(md|txt|log)$/, "");
      if (FILES[f]) return FILES[f];
      return [T.catMissing(a[0])];
    },
    open: (a) => {
      if (!a[0] || a[0] === "~" || a[0] === ".." || a[0] === "/") return go("index.html");
      const p = projName(a[0]);
      if (PROJECTS[p]) return go("projects/" + p + ".html");
      return [T.noProject(a[0])];
    },
    // rm -rf /、rm -fr ~、rm -r -f /* 都算；沒加 sudo 只會被拒絕
    rm: (a) => { const f = a.filter((x) => !x.startsWith("-")).pop(); return [f ? T.rmDenied(f) : T.rmMissing]; },
    sudo: (a) => {
      const cmd = a.join(" ");
      if (/^rm\s(?=.*-\w*r)(?=.*-\w*f).*\s(\/\*?|~\/?|\*)$/.test(cmd)) return startEgg(playRm);
      if (cmd === "reboot") return startEgg(playReboot);
      if (a[0] === "rm" && a.slice(1).every((x) => x.startsWith("-"))) return [T.rmMissing];   // sudo rm -rf 後面沒接東西
      return [T.sudo];
    },
    reboot: () => startEgg(playReboot),
    meow: () => startEgg(playMeow),
    matrix: () => startEgg(playMatrix),
    htop: () => startEgg(playHtop),
    tag: () => startEgg(playTag, true),   // 要用點的抓咪咪，所以只有按鍵盤才算跳過
    brew: () => startEgg(playBrew),
    hack: () => startEgg(playHack)
  };
  CMDS.cd = CMDS.open;
  $("term-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const raw = input.value.trim();
    input.value = "";
    const echo = document.createElement("div");
    echo.innerHTML = '<span class="pr">andy@ncku:~$</span> ';
    echo.appendChild(document.createTextNode(raw));
    out.appendChild(echo);
    if (raw) { hist.push(raw); hi = hist.length; }
    const [c, ...args] = raw.split(/\s+/);
    if (!c) { /* 空白行 */ }
    else if (c === "clear") out.textContent = "";
    else if (c === "exit") { closeTerm(); return; }
    else if (CMDS[c]) CMDS[c](args).forEach((t) => line(t));
    else line(T.notFound(c), "dim");
    out.scrollTop = out.scrollHeight;
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" && hi > 0) { hi--; input.value = hist[hi]; e.preventDefault(); }
    else if (e.key === "ArrowDown") { hi = Math.min(hist.length, hi + 1); input.value = hist[hi] || ""; e.preventDefault(); }
  });
  fab.addEventListener("click", openTerm);
  document.querySelectorAll("[data-open-term]").forEach((b) => b.addEventListener("click", openTerm));
  $("term-close").addEventListener("click", closeTerm);
  term.addEventListener("click", (e) => { if (e.target === term) closeTerm(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !term.hidden) { closeTerm(); return; }
    if ((e.key === "~" || e.key === "`") && term.hidden && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
      e.preventDefault(); openTerm();
    }
  });

  /* ---------- 6. 隱藏指令的動畫 ---------- */
  // 指令清單在 cat .secret.txt。先在終端機印幾行，再關掉終端機播動畫；按任意鍵或點一下可以跳過。
  // 播完（或跳過）會把畫面恢復原狀，再打開終端機印一行結語。減少動態效果時只換畫面、不移動。
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  let egg = null;   // 正在播的動畫，同時只播一個
  function startEgg(play, keysOnly) {
    if (egg) return [];
    const run = { off: false, undo: [], done: "" };
    egg = run;
    input.disabled = true;
    const eat = (e) => { e.preventDefault(); e.stopPropagation(); };
    const skip = (e) => {
      eat(e);
      if (e.repeat) return;   // 按住 Enter 會連發，不算跳過
      // 手指點一下跳過之後，同一下的 click 不要點到底下的連結
      if (e.type === "pointerdown") { addEventListener("click", eat, { capture: true, once: true }); setTimeout(() => removeEventListener("click", eat, true), 600); }
      finish();
    };
    function finish() {
      if (run.off) return;
      run.off = true; egg = null;
      removeEventListener("keydown", skip, true);
      removeEventListener("pointerdown", skip, true);
      run.undo.splice(0).reverse().forEach((f) => { try { f(); } catch (err) { /* 收尾出錯也不要卡住 */ } });
      input.disabled = false;
      openTerm();
      if (run.done) line(run.done, "dim");
      out.scrollTop = out.scrollHeight;
    }
    setTimeout(() => { if (!run.off) { addEventListener("keydown", skip, true); if (!keysOnly) addEventListener("pointerdown", skip, true); } }, 250);
    play(run).then(finish, finish);
    return [];
  }
  // 在終端機印一行再停一下；被跳過就回傳 false
  async function say(run, text, ms) {
    line(text); out.scrollTop = out.scrollHeight;
    await sleep(ms);
    return !run.off;
  }
  const box = (el) => el.getBoundingClientRect();
  const tok = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  // 蓋住整個畫面的 canvas，動畫結束自動移除；拿不到 context 就回傳 null（動畫直接結束）
  function stage(run, cls) {
    const cv = el("canvas", cls);
    const ctx = cv.getContext ? cv.getContext("2d") : null;
    if (!ctx) return null;
    document.body.appendChild(cv);
    run.undo.push(() => cv.remove());
    const { width: W, height: H } = box(cv), dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
    return { cv, ctx, W, H };
  }
  // 每種毛色（0 橘、1 灰、2 棕）× 兩格動作的 15×9 小圖，之後放大貼上去
  function catSprites() {
    return [["--cat", "--cat-dk"], ["--cat2", "--cat2-dk"], ["--cat3", "--cat3-dk"]].map(([o, d]) => CAT.map((rows) => {
      const s = el("canvas"); s.width = 15; s.height = 9;
      const c = s.getContext ? s.getContext("2d") : null;
      if (!c) return s;
      const col = { O: tok(o), d: tok(d) };
      rows.forEach((row, r) => [...row].forEach((ch, x) => { if (col[ch]) { c.fillStyle = col[ch]; c.fillRect(x, r, 1, 1); } }));
      return s;
    }));
  }
  // canvas 上的圓角對話框；pal 先用 palette() 拿一次顏色，免得每一格都去讀 CSS
  const palette = () => ({ win: tok("--win"), line: tok("--line"), fg: tok("--fg"), sans: tok("--sans") });
  function bubble(ctx, pal, text, x, y, size) {
    ctx.font = "500 " + size + "px " + pal.sans;
    const w = ctx.measureText(text).width + size * 1.1, h = size * 1.8;
    ctx.fillStyle = pal.win; ctx.strokeStyle = pal.line; ctx.lineWidth = 1;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y - h, w, h, h / 2); else ctx.rect(x, y - h, w, h);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = pal.fg; ctx.textBaseline = "middle";
    ctx.fillText(text, x + size * 0.55, y - h / 2);
  }

  // sudo rm -rf /：畫面一塊塊掉下去 → 空白頁上「開玩笑的」→ 從備份長回來
  async function playRm(run) {
    const R = T.rm;
    run.done = R.done;
    const pw = line(R.pw);
    for (let i = 0; i < 8; i++) { await sleep(70); if (run.off) return; pw.textContent += "*"; }
    await sleep(300);
    const victims = Object.keys(PROJECTS).map((p) => "/projects/" + p).concat(["/about.md", "/timeline.log", "/assets/style.css", "/index.html"]);
    for (const f of victims) if (!(await say(run, R.removed(f), 90))) return;
    await sleep(350); if (run.off) return;
    term.hidden = true;
    // 把畫面切成一塊一塊：比畫面高的容器就往裡面找，畫面內的掉下去，畫面外的先藏起來
    const vh = innerHeight, falling = [], hidden = [], shells = [];
    (function split(el) {
      for (const c of el.children) {
        if (c === term || /^(SCRIPT|STYLE|LINK|META|NOSCRIPT|TEMPLATE)$/.test(c.tagName)) continue;
        const r = box(c);
        if (!r.width || !r.height) continue;
        if (r.height > vh * 0.9 && c.children.length) { shells.push(c); split(c); }
        else if (r.bottom > 0 && r.top < vh) falling.push(c);
        else hidden.push(c);
      }
    })(document.body);
    const anims = [];
    const hide = (el) => { const v = el.style.visibility; el.style.visibility = "hidden"; run.undo.push(() => (el.style.visibility = v)); };
    run.undo.push(() => anims.forEach((a) => a.cancel()));
    hidden.forEach(hide);
    if (reduce) falling.concat(shells).forEach(hide);
    else {
      falling.forEach((el) => {
        const r = box(el), wob = (Math.random() - 0.5) * 4;
        const to = "translate(" + Math.round((Math.random() - 0.5) * 140) + "px," + Math.round(vh - r.top + 80) + "px) rotate(" + Math.round((Math.random() - 0.5) * 50) + "deg)";
        anims.push(el.animate([
          { transform: "none" },
          { transform: "rotate(" + wob + "deg)", offset: 0.1 },
          { transform: "rotate(" + -wob + "deg)", offset: 0.2 },
          { transform: "none", offset: 0.28, easing: "cubic-bezier(.55,0,1,.45)" },
          { transform: to }
        ], { duration: 1500 + Math.random() * 400, delay: (1 - Math.min(1, Math.max(0, r.bottom / vh))) * 250 + Math.random() * 450, fill: "forwards" }));
      });
      // 往裡面找過的容器（例如很高的開場畫面）只留下背景，讓背景也淡掉
      shells.forEach((el) => anims.push(el.animate({ backgroundColor: "transparent", borderColor: "transparent", boxShadow: "none" }, { duration: 500, delay: 900, fill: "forwards" })));
    }
    await sleep(reduce ? 300 : 2500); if (run.off) return;
    const msg = document.createElement("div");
    msg.className = "egg-msg";
    document.body.appendChild(msg);
    run.undo.push(() => msg.remove());
    for (const t of R.oops.slice(0, 2)) { msg.textContent = t; await sleep(1100); if (run.off) return; }
    for (let p = 0; p <= 10; p++) {
      msg.textContent = R.oops[2] + " [" + "█".repeat(p) + "░".repeat(10 - p) + "] " + p * 10 + "%";
      await sleep(120); if (run.off) return;
    }
    await sleep(300); if (run.off) return;
    msg.remove();
    if (!reduce) {
      // 長回來：同一段動畫倒著播，快一點
      anims.forEach((a) => { a.updatePlaybackRate(2.2); a.reverse(); });
      await sleep(1250);
    }
  }

  // reboot：畫面像老電視關機縮成一個點 → 黑底開機訊息 → 再從一個點拉開
  async function playReboot(run) {
    const B = T.reboot;
    run.done = B.done;
    if (!(await say(run, B.bcast, 900))) return;
    term.hidden = true;
    const scr = document.createElement("div"), hole = document.createElement("div"), log = document.createElement("div");
    scr.className = "egg-crt"; hole.className = "egg-hole"; log.className = "egg-boot";
    scr.append(hole, log);
    document.body.appendChild(scr);
    run.undo.push(() => scr.remove());
    const { width: W, height: H } = box(scr);
    // 洞是透明的，外面用超大的 box-shadow 塗黑；洞縮小 = 黑色往中間收
    const steps = [
      { width: W + "px", height: H + "px", backgroundColor: "rgba(255,255,255,0)" },
      { width: W + "px", height: "3px", backgroundColor: "rgba(255,255,255,.9)", offset: 0.45 },
      { width: "8px", height: "3px", backgroundColor: "rgba(255,255,255,.9)", offset: 0.8 },
      { width: "2px", height: "2px", backgroundColor: "rgba(255,255,255,0)" }
    ];
    if (!reduce) {
      await hole.animate(steps, { duration: 650, easing: "ease-in", fill: "forwards" }).finished.catch(() => {});
      if (run.off) return;
    }
    scr.classList.add("off");
    await sleep(600); if (run.off) return;
    for (const item of B.boot) {
      const row = document.createElement("div");
      if (Array.isArray(item)) {
        const tag = document.createElement("b");
        tag.className = item[0] === "OK" ? "ok" : "warn";
        tag.textContent = item[0] === "OK" ? "  OK  " : " WARN ";
        row.append("[", tag, "] " + item[1]);
      } else row.textContent = item || " ";
      log.appendChild(row);
      await sleep(item === B.boot[0] ? 700 : 150 + Math.random() * 170); if (run.off) return;
    }
    const login = document.createElement("div");
    login.textContent = B.login[0];
    log.appendChild(login);
    await sleep(500);
    for (const ch of B.login[1]) { if (run.off) return; login.textContent += ch; await sleep(120); }
    await sleep(700); if (run.off) return;
    if (!reduce) {
      log.hidden = true;
      scr.classList.remove("off");
      await hole.animate(steps.slice().reverse().map((s, i, all) => Object.assign({}, s, { offset: i === 0 ? 0 : i === all.length - 1 ? 1 : 1 - s.offset })),
                         { duration: 600, easing: "ease-out", fill: "forwards" }).finished.catch(() => {});
    }
  }

  // meow：一群像素貓跑過畫面，最後一隻大的從最下面慢慢走過
  async function playMeow(run) {
    const M = T.meow;
    run.done = M.done;
    if (!(await say(run, M.call, 700))) return;
    term.hidden = true;
    const st = stage(run, "egg-cats");
    if (!st) return;
    const { ctx, W, H } = st, sprites = catSprites(), pal = palette();
    if (reduce) {
      const s = Math.max(6, Math.min(W, H) / 40);
      const x = (W - 15 * s) / 2, y = (H - 9 * s) / 2;
      ctx.drawImage(sprites[0][0], x, y, 15 * s, 9 * s);
      bubble(ctx, pal, M.say, x + 12 * s, y - 6, 16);
      await sleep(1800);
      return;
    }
    // 每隻貓：大小 s（一格幾 px）、什麼時候出發 d、幾秒跑完 D
    const cats = [];
    const n = Math.round(Math.min(28, 10 + W / 60));
    for (let i = 0; i < n; i++) {
      const s = 2 + Math.random() * 4.5;
      cats.push({ s, d: Math.random() * 2.6, D: 1.8 + Math.random() * 1.4, y: 30 + Math.random() * Math.max(10, H - 90 - 9 * s),
                  coat: Math.random() < 0.5 ? 0 : Math.random() < 0.5 ? 1 : 2, ph: Math.random() * 6, talk: Math.random() < 0.3 });
    }
    const S = Math.max(6, Math.min(W * 0.4, H * 0.5) / 15);
    cats.push({ s: S, d: 3, D: 3.6, y: H - 9 * S - 6, coat: 0, ph: 0, talk: true, big: true });
    cats.sort((a, b) => a.s - b.s);   // 大的（比較近）畫在上面
    const t0 = performance.now();
    await new Promise((done) => {
      function frame(now) {
        if (run.off) return done();
        const t = (now - t0) / 1000;
        let left = false;
        ctx.clearRect(0, 0, W, H);
        for (const c of cats) {
          const p = (t - c.d) / c.D;
          if (p < 1) left = true;
          if (p < 0 || p > 1) continue;
          const x = -15 * c.s + (W + 15 * c.s) * p;
          const y = c.y - Math.abs(Math.sin(t * (c.big ? 6 : 11) + c.ph)) * c.s * (c.big ? 0.5 : 1.3);
          ctx.drawImage(sprites[c.coat][Math.floor(t * (c.big ? 5 : 9) + c.ph) & 1], x, y, 15 * c.s, 9 * c.s);
          if (c.talk && p > 0.3 && p < 0.65) bubble(ctx, pal, M.say, x + 12 * c.s, y - 4, c.big ? 20 : 13);
        }
        if (!left) return done();
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
  }

  // 打字機效果：一個字一個字放進 el（不等它打完）
  async function typeInto(run, target, text, ms) {
    target.textContent = "";
    for (const ch of text) { if (run.off) return; target.textContent += ch; await sleep(ms); }
  }

  // matrix：整個畫面下起綠色字元雨，中間浮出一句話，再淡掉
  async function playMatrix(run) {
    const X = T.matrix;
    run.done = X.done;
    if (!(await say(run, X.start, 700))) return;
    term.hidden = true;
    const st = stage(run, "egg-rain");
    if (!st) return;
    const { cv, ctx, W, H } = st;
    const bg = tok("--t-bg"), green = tok("--x-g1"), head = tok("--x-fg");
    const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(bg);
    const fade = "rgba(" + (m ? [1, 2, 3].map((i) => parseInt(m[i], 16)).join(",") : "12,15,19") + ",0.12)";
    const fs = W < 600 ? 14 : 16, cols = Math.ceil(W / fs), rows = Math.ceil(H / fs);
    const CH = "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789ANDY";
    const pick = () => CH[Math.floor(Math.random() * CH.length)];
    ctx.font = fs + "px " + tok("--mono");
    ctx.textBaseline = "top";
    const msg = el("div", "egg-say");
    msg.hidden = true;
    document.body.appendChild(msg);
    run.undo.push(() => msg.remove());
    if (reduce) {
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = green;
      for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) if (Math.random() < 0.3) ctx.fillText(pick(), c * fs, r * fs);
      msg.hidden = false; msg.textContent = X.msg;
      await sleep(2400);
      return;
    }
    // 每一行字的「頭」在第幾格；負的代表還沒落下來
    const drops = Array.from({ length: cols }, () => -Math.floor(Math.random() * rows));
    const t0 = performance.now();
    let last = 0, shown = false, fading = false;
    await new Promise((done) => {
      function frame(now) {
        if (run.off) return done();
        const t = (now - t0) / 1000;
        if (now - last > 55) {
          last = now;
          ctx.fillStyle = fade; ctx.fillRect(0, 0, W, H);   // 半透明蓋一層 = 舊的字慢慢變暗
          for (let i = 0; i < cols; i++) {
            const y = drops[i] * fs;
            if (y >= fs) { ctx.fillStyle = bg; ctx.fillRect(i * fs, y - fs, fs, fs); ctx.fillStyle = green; ctx.fillText(pick(), i * fs, y - fs); }
            if (y >= 0) { ctx.fillStyle = head; ctx.fillText(pick(), i * fs, y); }
            drops[i]++;
            if (y > H && Math.random() > 0.95 && t < 4.4) drops[i] = 0;
          }
        }
        if (!shown && t > 1.6) { shown = true; msg.hidden = false; typeInto(run, msg, X.msg, 110); }
        if (!fading && t > 5.2) { fading = true; cv.style.transition = msg.style.transition = "opacity .8s"; cv.style.opacity = msg.style.opacity = "0"; }
        if (t > 6.1) return done();
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
  }

  // htop：終端機變成假的系統監控，咪咪吃掉 99% CPU；按任意鍵（q）或點一下離開，最多 28 秒
  async function playHtop(run) {
    const P = T.htop;
    run.done = P.done;
    const form = $("term-form"), scr = el("div", "egg-htop");
    out.hidden = true; form.hidden = true;
    out.after(scr);
    run.undo.push(() => { scr.remove(); out.hidden = false; form.hidden = false; });
    const procs = P.procs.map(([pid, name, cpu, mem]) => ({ pid, name, cpu, mem, base: cpu }));
    const pad = (v, n) => String(v).padStart(n, " ");
    // 「CPU [|||||||   ] 99.1%」：前半綠、中間黃、最後紅
    const meter = (label, pct, cls) => {
      const row = el("div"), n = Math.round(pct / 5), bar = el("span");
      row.append(el("span", "b", label + " ["));
      for (let i = 0; i < 20; i++) bar.append(el("span", i < n ? (cls || (i < 10 ? "g" : i < 16 ? "y" : "r")) : "", i < n ? "|" : " "));
      row.append(bar, el("span", "b", "] "), pad(pct.toFixed(1), 5) + "%");
      return row;
    };
    const t0 = performance.now();
    for (let k = 0; k < 40; k++) {
      if (run.off) return;
      procs.forEach((p) => { p.cpu = p.base >= 90 ? 97.5 + Math.random() * 2.4 : Math.max(0, p.base * (0.6 + Math.random() * 0.8)); });
      procs.sort((a, b) => b.cpu - a.cpu);
      const cpu = Math.min(99.9, procs.reduce((s, p) => s + p.cpu, 0) / 1.12), up = Math.floor((performance.now() - t0) / 1000) + Math.floor(t0 / 1000);
      const hms = [up / 3600, (up / 60) % 60, up % 60].map((v) => String(Math.floor(v)).padStart(2, "0")).join(":");
      const rows = [meter("CPU", cpu), meter("MEM", 38 + Math.random() * 4, "c"), el("div", "", P.tasks(hms)), el("div", "", "\u00a0"), el("div", "hd", P.head)];
      procs.forEach((p, i) => rows.push(el("div", i === 0 ? "sel" : "", pad(p.pid, 5) + " " + pad(p.cpu.toFixed(1), 5) + " " + pad(p.mem.toFixed(1), 5) + "  " + p.name)));
      const foot = el("div");
      foot.append(el("span", "k", "q"), P.quit);
      rows.push(el("div", "", "\u00a0"), foot);
      scr.replaceChildren(...rows);
      await sleep(700);
    }
  }

  // tag：咪咪在畫面上亂跑、會躲滑鼠或手指，30 秒內點到牠就算抓到
  async function playTag(run) {
    const G = T.tag, LIMIT = 30;
    run.done = G.quitDone;
    if (!(await say(run, G.start, 1000))) return;
    term.hidden = true;
    const st = stage(run, "egg-tag");
    if (!st) return;
    const { cv, ctx, W, H } = st, spr = catSprites()[0], pal = palette();
    const hud = el("div", "egg-hud"), msg = el("span"), quit = el("button", "", G.quit);
    quit.type = "button";
    hud.append(msg, quit);
    document.body.appendChild(hud);
    run.undo.push(() => hud.remove());
    const s = W < 600 ? 5 : 6, cw = 15 * s, ch = 9 * s;
    const top = box(hud).bottom + 8, bottom = H - ch;
    const cat = { x: (W - cw) / 2, y: (top + bottom) / 2, vx: 0, vy: 0, th: Math.random() * 6.3, dir: 1, ft: 0 };
    const ptr = { x: -1e4, y: -1e4, at: -1e4 };
    let result = "", energy = 1, caughtAt = 0, secs = "", jumpAt = 0;
    const t0 = performance.now();
    let last = t0;
    const hop = () => { cat.x = Math.random() * (W - cw); cat.y = top + Math.random() * Math.max(1, bottom - top); };
    const onMove = (e) => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.at = performance.now(); };
    cv.addEventListener("pointermove", onMove);
    cv.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      onMove(e);
      if (result) return;
      const pad = e.pointerType === "mouse" ? 10 : 26;   // 手指比較粗，判定放寬一點
      if (e.clientX > cat.x - pad && e.clientX < cat.x + cw + pad && e.clientY > cat.y - pad && e.clientY < cat.y + ch + pad) {
        result = "caught"; caughtAt = performance.now();
        secs = ((caughtAt - t0) / 1000).toFixed(1);
        msg.textContent = G.caught(secs);
        run.done = G.done(secs);
        return;
      }
      // 沒點到：咪咪嚇一跳，往反方向衝（減少動態效果時直接換位置）
      if (reduce) return hop();
      const dx = cat.x + cw / 2 - e.clientX, dy = cat.y + ch / 2 - e.clientY, d = Math.hypot(dx, dy) || 1;
      if (d < 260) { cat.vx += dx / d * 900 * energy; cat.vy += dy / d * 900 * energy; }
    });
    quit.addEventListener("click", () => { if (!result) result = "quit"; });
    function draw() {
      ctx.clearRect(0, 0, W, H);
      const img = spr[result === "caught" ? 0 : Math.floor(cat.ft) & 1];   // & 1：就算是負數也只會是 0 或 1
      if (cat.dir < 0) { ctx.save(); ctx.translate(cat.x + cw, cat.y); ctx.scale(-1, 1); ctx.drawImage(img, 0, 0, cw, ch); ctx.restore(); }
      else ctx.drawImage(img, cat.x, cat.y, cw, ch);
      if (result === "caught") bubble(ctx, pal, G.meow, cat.dir > 0 ? cat.x + 11 * s : cat.x - 10, cat.y - 4, 15);
    }
    await new Promise((done) => {
      function frame(now) {
        if (run.off || result === "quit") return done();
        if (result === "caught") { draw(); return now - caughtAt > 1600 ? done() : requestAnimationFrame(frame); }
        // 瀏覽器給的 now 可能比 t0 早一點點（第一格），時間差不能是負的
        const t = Math.max(0, (now - t0) / 1000), dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
        last = now;
        if (t > LIMIT) { run.done = G.away; return done(); }
        msg.textContent = G.hud(Math.ceil(LIMIT - t));
        energy = Math.max(0.4, 1 - t / 25);   // 越跑越累，後面比較好抓
        const dx = cat.x + cw / 2 - ptr.x, dy = cat.y + ch / 2 - ptr.y, d = Math.hypot(dx, dy) || 1;
        const near = now - ptr.at < 1500 && d < 240;
        if (reduce) {
          if (now - jumpAt > 1800) { hop(); jumpAt = now; }   // 每 1.8 秒換個地方（點空了也會換），滑鼠靠近不會跳走
        } else {
          // 平常：朝一個慢慢轉彎的方向散步；滑鼠或手指靠近就往反方向跑
          cat.th += (Math.random() - 0.5) * 4 * dt;
          let ax = (Math.cos(cat.th) * 120 - cat.vx) * 2, ay = (Math.sin(cat.th) * 120 - cat.vy) * 2;
          if (near) { const k = (240 - d) / 240 * 4000 * energy; ax += dx / d * k; ay += dy / d * k; }
          cat.vx += ax * dt; cat.vy += ay * dt;
          const sp = Math.hypot(cat.vx, cat.vy), max = 650 * energy + 100;
          if (sp > max) { cat.vx *= max / sp; cat.vy *= max / sp; }
          cat.x += cat.vx * dt; cat.y += cat.vy * dt;
          // 撞牆會停下來轉頭，被逼到角落就抓得到
          if (cat.x < 0 || cat.x > W - cw) { cat.x = Math.min(W - cw, Math.max(0, cat.x)); cat.vx *= -0.3; cat.th = Math.PI - cat.th; }
          if (cat.y < top || cat.y > bottom) { cat.y = Math.min(bottom, Math.max(top, cat.y)); cat.vy *= -0.3; cat.th = -cat.th; }
          if (Math.abs(cat.vx) > 5) cat.dir = cat.vx > 0 ? 1 : -1;
          cat.ft += dt * (2 + Math.hypot(cat.vx, cat.vy) / 40);
        }
        draw();
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
  }

  // brew：在終端機裡沖一杯手沖：磨豆 → 悶蒸 → 注水（杯子慢慢滿）→ 冒煙
  async function playBrew(run) {
    const B = T.brew;
    run.done = B.done;
    if (!(await say(run, B.start, 500))) return;
    const steam = line(" \n \n ", "egg-steam"), cup = line("", "egg-cup");   // 蒸氣先佔三行，冒煙時杯子才不會跳
    const CUP = ["   .-----------.", "   |           |--.", "   |           |  |", "   |           |--'", "   \\___________/"];
    const STEAM = [["      (   )  (", "       ) (   )", "      (   )  ("], ["       ) (   )", "      (   )  (", "       ) (   )"]];
    // level 0～3：從杯底往上裝幾層
    const fill = (level) => { cup.textContent = CUP.map((r, i) => (i >= 1 && i <= 3 && 4 - i <= level) ? "   |~~~~~~~~~~~" + r.slice(15) : r).join("\n"); };
    fill(0);
    const steps = B.steps, last = steps.length - 1;
    for (let i = 0; i < last; i++) {
      const [name, detail, ms] = steps[i], tag = "[" + (i + 1) + "/" + steps.length + "] " + name + " ";
      const row = line("");
      for (let p = 0; p <= 10; p++) {
        row.textContent = tag + "[" + "█".repeat(p) + "░".repeat(10 - p) + "] " + p * 10 + "%";
        if (i === last - 1) fill(Math.round(p * 3 / 10));
        out.scrollTop = out.scrollHeight;
        await sleep(ms / 10); if (run.off) return;
      }
      row.textContent = tag + "… " + detail;
    }
    line("[" + steps.length + "/" + steps.length + "] " + steps[last][0] + " … " + steps[last][1]);
    for (let k = 0; k < (reduce ? 1 : 7); k++) {
      steam.textContent = STEAM[k % 2].join("\n");
      out.scrollTop = out.scrollHeight;
      await sleep(reduce ? 1200 : 330); if (run.off) return;
    }
  }

  // hack：好萊塢式駭客畫面 → ACCESS DENIED → 再試一次 → ACCESS GRANTED → 咪咪說其實什麼都沒發生
  async function playHack(run) {
    const K = T.hack;
    run.done = K.done;
    if (!(await say(run, K.start, 600))) return;
    term.hidden = true;
    const scr = el("div", "egg-hack"), feed = el("div", "egg-feed"), box2 = el("div", "egg-say");
    scr.append(feed, box2);
    document.body.appendChild(scr);
    run.undo.push(() => scr.remove());
    const hex = (n) => Array.from({ length: n }, () => "0123456789abcdef"[Math.floor(Math.random() * 16)]).join("");
    const fake = () => Math.random() < 0.3
      ? "> " + K.lines[Math.floor(Math.random() * K.lines.length)] + " … " + (Math.random() < 0.85 ? "OK" : "RETRY")
      : "0x" + hex(8) + "  " + [hex(4), hex(4), hex(4), hex(4)].join(" ") + "  " + hex(12);
    const push = (n) => { for (let i = 0; i < n; i++) feed.append(el("div", "", fake())); while (feed.childElementCount > 90) feed.firstChild.remove(); };
    const bar = (p) => K.progress + " [" + "█".repeat(p) + "░".repeat(10 - p) + "] " + String(p * 10).padStart(3, " ") + "%";
    const show = (text, cls) => { box2.className = "egg-say" + (cls ? " " + cls : ""); box2.textContent = text; };
    if (reduce) {
      push(60);
      show("ACCESS GRANTED", "big");
      await sleep(1600); if (run.off) return;
    } else {
      // 跑進度條，同時程式碼一直往上捲
      const climb = async (ms) => { for (let p = 0; p <= 10; p++) { show(bar(p)); for (let k = 0; k < 3; k++) { push(2); await sleep(ms / 30); if (run.off) return false; } } return true; };
      if (!(await climb(2400))) return;
      show("ACCESS DENIED", "big bad");
      for (let k = 0; k < 10; k++) { push(1); await sleep(90); if (run.off) return; }
      show(K.retry);
      await sleep(600); if (run.off) return;
      if (!(await climb(900))) return;
      show("ACCESS GRANTED", "big");
      for (let k = 0; k < 14; k++) { push(1); await sleep(90); if (run.off) return; }
    }
    // 咪咪出來講真話
    const pix = catSprites()[0][0];
    pix.className = "egg-pix";
    box2.className = "egg-say";
    box2.replaceChildren(pix, el("div", "", K.cat));
    await sleep(2000);
  }

  /* ---------- 7. F12 主控台的招呼 ---------- */
  // 打開開發者工具的人會看到用色塊畫的咪咪和提示
  try {
    const fur = getComputedStyle(document.documentElement).getPropertyValue("--cat").trim() || "#e59a4f";
    const COL = { ".": "transparent", O: fur, d: "#7a4a22" };
    let fmt = "";
    const sty = [];
    CAT[0].forEach((row) => {
      row.replace(/(.)\1*/g, (m, ch) => { fmt += "%c" + "  ".repeat(m.length); sty.push("font:12px/1 monospace;background:" + COL[ch]); return m; });
      fmt += "\n";
    });
    console.log(fmt, ...sty);
    console.log("%c" + T.console[0] + "\n%c" + T.console.slice(1).join("\n"), "font:700 15px/1.8 sans-serif;color:" + fur, "font:13px/1.7 monospace;color:#8796aa");
  } catch (e) { /* 主控台不能用就算了 */ }
})();
