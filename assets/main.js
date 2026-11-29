// 全站共用的小功能。每一段都會先檢查頁面上有沒有那個元素，沒有就跳過。
// 1. 導覽列的捲動進度  2. 開場打字  3. 監控曲線（canvas）  4. 頁尾的咪咪  5. 彩蛋終端機
(function () {
  "use strict";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.body.dataset.root || "";   // 首頁是 ""，專案頁是 "../"
  const $ = (id) => document.getElementById(id);
  // 頁面語言：<html lang="en"> 是英文版（/en/），其他都是中文
  const EN = /^en/i.test(document.documentElement.lang || "");
  const TIMELINE = [
    ["2026-11-29", "個人作品集網站上線", "Launched this portfolio site"],
    ["2026-11-27", "異地加密備份上線", "Encrypted offsite backups go live"],
    ["2026-11-24", "開發校園實境鬼抓人", "Started building GPS Tag"],
    ["2026-11-23", "投資組合規則檢查", "Rule-based portfolio checker"],
    ["2026-11-17", "處理儲存空間耗盡事故", "Resolved a storage exhaustion incident"],
    ["2026-11-16", "開始開發每日晨報", "Started the Morning Briefing"],
    ["2026-11-10", "遠端控制台加入筆電遠端關機", "Added remote laptop shutdown to the control panel"],
    ["2026-11-05", "Arduino 溫濕度紀錄器", "Arduino temperature and humidity logger"],
    ["2026-11-03", "所有設定納入 git，開始撰寫開發日誌", "Put every config under git and started a dev log"],
    ["2026-10-24", "開發咖啡紀錄 PWA", "Built the Coffee Log PWA"],
    ["2026-08", "第一批容器化服務上線", "First containerized services go live"],
    ["2026-04", "以退役筆電架設 Proxmox 與 Ubuntu Server", "Set up Proxmox and Ubuntu Server on a retired laptop"],
    ["2025-09", "進入國立成功大學電機工程學系", "Started Electrical Engineering at National Cheng Kung University"]
  ].map(([d, zh, en]) => "* " + d + "  " + (EN ? en : zh));
  const T = EN ? {
    hint: "Tap the screen above to spike the CPU",
    cat: ["Meow~ did you read today's briefing?", "This site is handcrafted in plain HTML", "Press ~ to open the terminal", "The server idles at just 1.9 W", "Please don't touch my keyboard", "I live in the morning briefing too"],
    projects: { "homelab": "Self-hosted Homelab", "task-dashboard": "Morning Briefing", "gps-tag": "GPS Tag", "pc-control": "Remote Control Panel", "coffee-log": "Coffee Log" },
    files: {
      about: ["I'm Andy, an Electrical Engineering student at NCKU focused on backend development and systems operations.", "I turn everyday needs into services people actually use, and run them on a homelab I built myself."],
      skills: ["Backend: Python (Flask, FastAPI), Node.js (Express, Socket.IO), SQLite, PostgreSQL, Supabase",
               "Systems & networking: Linux, Docker, Proxmox, systemd, Nginx, Tailscale, DNS",
               "Frontend: HTML, CSS, JavaScript, PWA, IndexedDB, Service Worker, Leaflet", "Hardware: C, Arduino, OpenCV"],
      contact: ["GitHub  github.com/AndyWu1122"],
      timeline: TIMELINE
    },
    fab: "Terminal", dialog: "Interactive terminal", close: "Close Esc",
    greet: "Welcome! Type help to see available commands.",
    opening: (p) => "Opening " + p + " …",
    help: ["Available commands:", "  whoami          who I am", "  ls [projects]   list files or projects",
           "  cat <file>      about.md, skills.txt, contact.txt, timeline.log", "  open <project>  open a project page (cd works too)",
           "  cd ~            back to the home page", "  clear           clear the screen", "  exit            close the terminal"],
    whoami: "Andy — Electrical Engineering student at NCKU, focused on backend development and systems operations.",
    catNeed: "cat: missing file name, e.g. cat about.md", catMissing: (f) => "cat: " + f + ": No such file",
    noProject: (a) => "Project not found: " + a + ". Try ls projects",
    sudo: "andy is not in the sudoers file. This incident will be reported.",
    notFound: (c) => c + ": command not found (type help to see available commands)"
  } : {
    hint: "點一下上面的畫面，CPU 會飆高",
    cat: ["喵～今天的晨報看了嗎？", "這個網站是純 HTML 手刻的喔", "按 ~ 可以打開終端機", "主人的伺服器閒置只吃 1.9 W", "不要摸我的鍵盤", "我也住在晨報裡"],
    projects: { "homelab": "自架 Homelab", "task-dashboard": "每日晨報", "gps-tag": "GPS 鬼抓人", "pc-control": "遠端控制台", "coffee-log": "咖啡紀錄" },
    files: {
      about: ["我是 Andy，成大電機系學生，專注於後端開發與系統維運。", "我習慣把日常需求做成真正會被使用的服務，並部署在自己建置的 Homelab 上。"],
      skills: ["後端：Python（Flask、FastAPI）、Node.js（Express、Socket.IO）、SQLite、PostgreSQL、Supabase",
               "系統與網路：Linux、Docker、Proxmox、systemd、Nginx、Tailscale、DNS",
               "前端：HTML、CSS、JavaScript、PWA、IndexedDB、Service Worker、Leaflet", "硬體：C、Arduino、OpenCV"],
      contact: ["GitHub  github.com/AndyWu1122"],
      timeline: TIMELINE
    },
    fab: "終端機", dialog: "可以打字的終端機", close: "關閉 Esc",
    greet: "歡迎！打 help 看可以用的指令。",
    opening: (p) => "正在打開 " + p + " …",
    help: ["可以用的指令：", "  whoami          我是誰", "  ls [projects]   列出檔案或專案",
           "  cat <檔名>      about.md、skills.txt、contact.txt、timeline.log", "  open <專案>     打開專案頁（也可以用 cd）",
           "  cd ~            回首頁", "  clear           清畫面", "  exit            關掉終端機"],
    whoami: "Andy — 成大電機系學生，專注於後端開發與系統維運。",
    catNeed: "cat: 要給檔名，例如 cat about.md", catMissing: (f) => "cat: " + f + ": 沒有這個檔案",
    noProject: (a) => "找不到專案 " + a + "，打 ls projects 看有哪些",
    sudo: "andy 不在 sudoers 名單裡，這件事會被回報。",
    notFound: (c) => c + ": command not found（打 help 看可以用的指令）"
  };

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
    // 15×9 的像素圖：O = 毛色、d = 深色（眼睛、條紋、腳）
    const FRAMES = [[
      "...........O..O", "...........OOOO", "O..........OdOd", "O..........OOOO", ".O..OOOOOOOOOO.",
      "..OOOdOOdOOOOO.", "..OOOOOOOOOOO..", "...O.O....O.O..", "...d.d....d.d.."
    ], [
      "...........O..O", "...........OOOO", ".O.........OdOd", "O..........OOOO", "O...OOOOOOOOOO.",
      ".OOOOdOOdOOOOO.", "..OOOOOOOOOOO..", "..O...O..O...O.", "..d...d..d...d."
    ]];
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
  const FILES = T.files;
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
  const line = (text, cls) => { const d = document.createElement("div"); if (cls) d.className = cls; d.textContent = text; out.appendChild(d); };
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
    ls: (a) => a[0] && projName(a[0] + "/") === "" ? [Object.keys(PROJECTS).map((p) => p + "/").join("  ")]
                                               : ["about.md  contact.txt  skills.txt  timeline.log  projects/"],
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
    sudo: () => [T.sudo]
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
})();
