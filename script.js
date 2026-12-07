/**
 * Edit this CONTENT object to personalize the gift.
 */
const CONTENT = {
  name: "Parivalla",
  dateLabel: "Your special day",
  heroLine: "A quiet little place made of your favorite frames.",
  finaleLine: "Another year of you — my favorite chapter.",
  letter: [
    "Happiest 25th Birthday, my girl! ❤️",
    "It’s been 7 beautiful years of us together, filled with lots of laughter, emotions, adventures, secrets, gossips, late night talks and countless memories. I’m so glad to have you in my life. You’re not just my best friend, you’re my family, my second sister and a very special part of my heart. Life feels a little more beautiful with you in it. I hope we stay like this forever, making more memories and growing together. Love you endlessly! ❤️🫂",
  ],
};

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const portal = document.getElementById("portal");
const wishCake = document.getElementById("wishCake");
const letterStage = document.getElementById("letterStage");
const letterStageBody = document.getElementById("letterStageBody");
const enterBtn = document.getElementById("enterBtn");
const world = document.getElementById("world");
const progressBar = document.querySelector("#progress span");
const confettiCanvas = document.getElementById("confetti");
const confettiCtx = confettiCanvas.getContext("2d");

let wishBlown = false;
let confettiParticles = [];
let confettiRaf = null;
let scrollReady = false;
let lenis = null;
let scrollRaf = null;
let levelsReady = false;

const LEVELS = {
  current: 1,
  cleared: { 1: false, 2: false, 3: false },
};

function isDesktop() {
  return window.matchMedia("(min-width: 1024px)").matches;
}

function syncDeviceLabels() {
  document.querySelectorAll(".enter-label").forEach((el) => {
    el.textContent = isDesktop() ? el.dataset.desktop : el.dataset.mobile;
  });
}

function setupGalleryMarquee() {
  const strip = document.getElementById("photoStrip");
  const track = strip?.querySelector(".gallery-track");
  if (!strip || !track || track.dataset.loopReady) return;

  track.innerHTML += track.innerHTML;
  track.dataset.loopReady = "true";

  if (reduceMotion) {
    strip.classList.add("is-static");
  }
}

function bindContent() {
  document.title = `Happy Birthday, ${CONTENT.name}`;
  syncDeviceLabels();

  document.querySelectorAll("[data-bind]").forEach((el) => {
    const key = el.getAttribute("data-bind");
    if (CONTENT[key] != null) el.textContent = CONTENT[key];
  });

  letterStageBody.innerHTML = "";
  CONTENT.letter.forEach((line) => {
    const p = document.createElement("p");
    p.textContent = line;
    letterStageBody.appendChild(p);
  });
}

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function updateScrollScenes() {
  if (!world || world.hidden) return;

  const scrollY = lenis ? lenis.scroll : window.scrollY || document.documentElement.scrollTop;
  const doc = document.documentElement;
  const pageProgress =
    scrollY / Math.max(1, doc.scrollHeight - window.innerHeight);
  if (progressBar) progressBar.style.width = `${pageProgress * 100}%`;

  const hero = document.getElementById("hero");
  const heroCopy = document.querySelector(".hero-copy");
  if (hero && heroCopy) {
    const rect = hero.getBoundingClientRect();
    const p = clamp(-rect.top / Math.max(hero.offsetHeight * 0.7, 1), 0, 1);
    heroCopy.style.transform = `translate3d(0, ${28 * p}px, 0)`;
    heroCopy.style.opacity = String(1 - p * 0.85);
  }
}

function initLenis() {
  if (reduceMotion || typeof Lenis === "undefined") return null;

  const instance = new Lenis({
    duration: 1.35,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    syncTouch: false,
    touchMultiplier: 1.1,
    wheelMultiplier: 0.92,
  });

  const raf = (time) => {
    instance.raf(time);
    scrollRaf = requestAnimationFrame(raf);
  };
  scrollRaf = requestAnimationFrame(raf);
  instance.on("scroll", updateScrollScenes);
  return instance;
}

function initScrollExperience() {
  if (scrollReady) {
    updateScrollScenes();
    return;
  }
  scrollReady = true;
  lenis = initLenis();
  if (!lenis) {
    window.addEventListener(
      "scroll",
      () => {
        if (scrollReady) updateScrollScenes();
      },
      { passive: true }
    );
  }
  updateScrollScenes();
}

function sizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  confettiCanvas.width = Math.floor(window.innerWidth * dpr);
  confettiCanvas.height = Math.floor(window.innerHeight * dpr);
  confettiCanvas.style.width = `${window.innerWidth}px`;
  confettiCanvas.style.height = `${window.innerHeight}px`;
  confettiCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function burstConfetti() {
  if (reduceMotion) return;
  sizeCanvas();
  const colors = ["#FF4D6D", "#14B8A6", "#FF7A92", "#14181F", "#FFFFFF", "#5EEAD4"];
  const cx = window.innerWidth / 2;
  const cy = window.innerHeight * 0.42;
  confettiParticles = Array.from({ length: 80 }, () => {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2.5 + Math.random() * 5.5;
    return {
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2,
      w: 3 + Math.random() * 4,
      h: 5 + Math.random() * 6,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.22,
      color: colors[(Math.random() * colors.length) | 0],
      life: 1,
    };
  });

  if (confettiRaf) cancelAnimationFrame(confettiRaf);
  const tick = () => {
    confettiCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    confettiParticles.forEach((p) => {
      p.vy += 0.12;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      p.life -= 0.011;
      confettiCtx.save();
      confettiCtx.globalAlpha = Math.max(p.life, 0);
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate(p.rot);
      confettiCtx.fillStyle = p.color;
      confettiCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      confettiCtx.restore();
    });
    confettiParticles = confettiParticles.filter((p) => p.life > 0);
    if (confettiParticles.length) confettiRaf = requestAnimationFrame(tick);
    else {
      confettiCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      confettiRaf = null;
    }
  };
  confettiRaf = requestAnimationFrame(tick);
}

function showLetterStage() {
  letterStage.hidden = false;
  requestAnimationFrame(() => {
    letterStage.classList.add("is-open");
  });
}

function blowWish(e) {
  if (e) e.preventDefault();
  if (wishBlown) return;
  wishBlown = true;

  if (wishCake) {
    wishCake.classList.add("is-blown");
    wishCake.disabled = true;
  }

  try {
    burstConfetti();
  } catch (_) {
    /* ignore canvas issues */
  }

  const hint = document.getElementById("blowHint");
  if (hint) hint.textContent = "Wish received ✨";

  window.setTimeout(() => {
    if (portal) portal.classList.add("is-gone");
    showLetterStage();
    window.setTimeout(() => {
      if (portal) portal.hidden = true;
    }, 520);
  }, reduceMotion ? 200 : 850);
}

function enterWorld() {
  letterStage.classList.remove("is-open");
  world.hidden = false;
  window.setTimeout(() => {
    letterStage.hidden = true;
    initScrollExperience();
    initLevels();
  }, 480);
}

function balloonMarkup() {
  return `
    <span class="balloon__body"></span>
    <svg class="balloon__string" viewBox="0 0 40 120" preserveAspectRatio="none" aria-hidden="true">
      <path d="M 20 0 C 8 22, 32 44, 14 66 C 2 84, 26 100, 20 118"></path>
    </svg>
  `;
}

function spawnBalloons() {
  const layer = document.getElementById("balloons");
  if (!layer || reduceMotion) return;

  const colors = ["#FF4D6D", "#FF7A92", "#14B8A6", "#5EEAD4", "#F43F5E", "#FB7185", "#2DD4BF"];
  const count = window.matchMedia("(min-width: 768px)").matches ? 12 : 8;

  layer.innerHTML = "";
  for (let i = 0; i < count; i++) {
    const el = document.createElement("div");
    el.className = "balloon";
    const size = 36 + Math.random() * 34;
    const rise = 12 + Math.random() * 10;
    const sway = 3.2 + Math.random() * 2.4;
    const delay = -(Math.random() * rise);

    el.style.setProperty("--x", `${6 + Math.random() * 84}%`);
    el.style.setProperty("--size", `${size}px`);
    el.style.setProperty("--rise", `${rise}s`);
    el.style.setProperty("--sway", `${sway}s`);
    el.style.setProperty("--delay", `${delay}s`);
    el.style.setProperty("--balloon", colors[i % colors.length]);
    el.innerHTML = balloonMarkup();
    layer.appendChild(el);
  }
}

/* ——— Levels state machine ——— */

function syncLevelChrome() {
  document.querySelectorAll("#levelsProgress li").forEach((li) => {
    const step = Number(li.dataset.step);
    li.classList.toggle("is-active", step === LEVELS.current && !LEVELS.cleared[step]);
    li.classList.toggle("is-done", !!LEVELS.cleared[step]);
  });

  // Only one level panel visible at a time
  for (let n = 1; n <= 3; n++) {
    const panel = document.getElementById(`level${n}`);
    if (!panel) continue;
    const show = LEVELS.current === n;
    panel.hidden = !show;
    panel.classList.toggle("is-active", show);
  }
}

function clearLevel(level) {
  if (LEVELS.cleared[level]) return;
  LEVELS.cleared[level] = true;
  burstConfetti();

  const card = document.querySelector(`#level${level} .level-card`);
  const reveal = document.getElementById(`reveal${level}`);
  if (card) card.hidden = true;
  if (reveal) reveal.hidden = false;

  syncLevelChrome();
}

function goToLevel(next) {
  if (next === "done") {
    LEVELS.current = 4;
    syncLevelChrome();
    const gallery = document.getElementById("stripWrap");
    if (gallery) {
      gallery.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }
    return;
  }

  const n = Number(next);
  LEVELS.current = n;
  syncLevelChrome();

  const panel = document.getElementById(`level${n}`);
  if (panel) {
    panel.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  }

  if (n === 2) resetTicTacToe();
  if (n === 3) resetMaze();
}

function initLevels() {
  if (levelsReady) {
    syncLevelChrome();
    return;
  }
  levelsReady = true;

  document.querySelectorAll("[data-continue]").forEach((btn) => {
    btn.addEventListener("click", () => goToLevel(btn.getAttribute("data-continue")));
  });

  setupWishSlider();
  setupTicTacToe();
  setupMaze();
  syncLevelChrome();
}

/* ——— Level 1: Wish Slider ——— */

function setupWishSlider() {
  const root = document.getElementById("wishSlider");
  const input = document.getElementById("wishSliderInput");
  const fill = document.getElementById("wishSliderFill");
  const thumb = document.getElementById("wishSliderThumb");
  if (!root || !input || !fill || !thumb) return;

  let completed = false;

  const paint = (unit) => {
    const pct = `${unit * 100}%`;
    fill.style.width = pct;
    thumb.style.left = pct;
  };

  const syncFromInput = () => {
    if (completed || LEVELS.cleared[1]) return;
    const next = clamp(Number(input.value) / 1000, 0, 1);
    paint(next);

    // Must pull all the way to the end (∞)
    if (next >= 0.995) {
      completed = true;
      input.value = "1000";
      input.disabled = true;
      paint(1);
      root.classList.add("is-complete");
      clearLevel(1);
    }
  };

  input.addEventListener("input", syncFromInput);
  input.addEventListener("change", syncFromInput);
  paint(0);
}

/* ——— Level 2: Heart Tic Tac Toe ——— */

const TTT_WINS = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

let tttBoard = Array(9).fill(null);
let tttLock = false;

function tttWinner(board) {
  for (const [a, b, c] of TTT_WINS) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
  }
  if (board.every(Boolean)) return "draw";
  return null;
}

function tttBestMove(board) {
  const empty = board.map((v, i) => (v ? null : i)).filter((v) => v !== null);

  const findWin = (mark) => {
    for (const i of empty) {
      const next = board.slice();
      next[i] = mark;
      if (tttWinner(next) === mark) return i;
    }
    return null;
  };

  // Easy-medium: sometimes skip blocking (20%) so player can win
  const winMove = findWin("O");
  if (winMove != null) return winMove;

  const blockMove = findWin("X");
  if (blockMove != null && Math.random() > 0.2) return blockMove;

  if (!board[4] && empty.includes(4)) return 4;

  const corners = [0, 2, 6, 8].filter((i) => empty.includes(i));
  if (corners.length) return corners[(Math.random() * corners.length) | 0];

  return empty[(Math.random() * empty.length) | 0];
}

function renderTtt() {
  const cells = document.querySelectorAll("#tttBoard [data-cell]");
  cells.forEach((btn) => {
    const i = Number(btn.dataset.cell);
    const val = tttBoard[i];
    btn.textContent = val === "X" ? "♥" : val === "O" ? "🕊" : "";
    btn.classList.toggle("is-heart", val === "X");
    btn.classList.toggle("is-dove", val === "O");
    btn.disabled = !!val || tttLock || LEVELS.cleared[2];
  });
}

function setTttStatus(text) {
  const el = document.getElementById("tttStatus");
  if (el) el.textContent = text;
}

function resetTicTacToe() {
  tttBoard = Array(9).fill(null);
  tttLock = false;
  const retry = document.getElementById("tttRetry");
  if (retry) retry.hidden = true;
  setTttStatus("Your turn · place a ♥");
  renderTtt();
}

function finishTtt(result) {
  tttLock = true;
  const retry = document.getElementById("tttRetry");
  if (result === "X") {
    setTttStatus("You win · memory unlocked");
    if (retry) retry.hidden = true;
    clearLevel(2);
    return;
  }
  if (result === "O") setTttStatus("Dove wins · try again");
  else setTttStatus("Draw · try again");
  if (retry) retry.hidden = false;
}

function setupTicTacToe() {
  const boardEl = document.getElementById("tttBoard");
  const retry = document.getElementById("tttRetry");
  if (!boardEl) return;

  resetTicTacToe();

  boardEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cell]");
    if (!btn || tttLock || LEVELS.cleared[2]) return;
    if (document.getElementById("level2")?.hidden) return;

    const i = Number(btn.dataset.cell);
    if (tttBoard[i]) return;

    tttBoard[i] = "X";
    renderTtt();

    let result = tttWinner(tttBoard);
    if (result) {
      finishTtt(result);
      return;
    }

    tttLock = true;
    setTttStatus("Dove is thinking…");
    window.setTimeout(() => {
      const move = tttBestMove(tttBoard);
      if (move != null) tttBoard[move] = "O";
      result = tttWinner(tttBoard);
      tttLock = !!result;
      renderTtt();
      if (result) finishTtt(result);
      else {
        tttLock = false;
        setTttStatus("Your turn · place a ♥");
        renderTtt();
      }
    }, reduceMotion ? 120 : 420);
  });

  if (retry) retry.addEventListener("click", resetTicTacToe);
}

/* ——— Level 3: Friendship Path maze ——— */

// Classic corridor maze — 0 path, 1 wall (11×11)
const MAZE_COLS = 11;
const MAZE_ROWS = 11;
const MAZE_MAP = [
  1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
  1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1,
  1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1,
  1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1,
  1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1,
  1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1,
  1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1,
  1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1,
  1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1,
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1,
  1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
];
const MAZE_START = { r: 1, c: 1 };
const MAZE_END = { r: 9, c: 9 };

let mazePos = { ...MAZE_START };
let mazeDragging = false;

function mazeIndex(r, c) {
  return r * MAZE_COLS + c;
}

function isMazePath(r, c) {
  if (r < 0 || c < 0 || r >= MAZE_ROWS || c >= MAZE_COLS) return false;
  return MAZE_MAP[mazeIndex(r, c)] === 0;
}

function placeMazePiece() {
  const grid = document.getElementById("mazeGrid");
  const piece = document.getElementById("mazePiece");
  if (!grid || !piece) return;
  const cell = grid.children[mazeIndex(mazePos.r, mazePos.c)];
  if (!cell) return;
  const gridRect = grid.getBoundingClientRect();
  const cellRect = cell.getBoundingClientRect();
  const maze = document.getElementById("maze");
  const mazeRect = maze.getBoundingClientRect();
  piece.style.left = `${cellRect.left - mazeRect.left + (cellRect.width - piece.offsetWidth) / 2}px`;
  piece.style.top = `${cellRect.top - mazeRect.top + (cellRect.height - piece.offsetHeight) / 2}px`;
}

function buildMaze() {
  const grid = document.getElementById("mazeGrid");
  if (!grid) return;
  grid.style.gridTemplateColumns = `repeat(${MAZE_COLS}, 1fr)`;
  grid.innerHTML = "";

  for (let r = 0; r < MAZE_ROWS; r++) {
    for (let c = 0; c < MAZE_COLS; c++) {
      const cell = document.createElement("div");
      cell.className = "maze-cell";
      const wall = MAZE_MAP[mazeIndex(r, c)] === 1;
      cell.classList.toggle("is-wall", wall);
      cell.classList.toggle("is-path", !wall);
      if (r === MAZE_START.r && c === MAZE_START.c) cell.classList.add("is-start");
      if (r === MAZE_END.r && c === MAZE_END.c) cell.classList.add("is-end");
      cell.dataset.r = String(r);
      cell.dataset.c = String(c);
      grid.appendChild(cell);
    }
  }

  requestAnimationFrame(placeMazePiece);
}

function shakeMaze() {
  if (reduceMotion) return;
  const maze = document.getElementById("maze");
  if (!maze) return;
  maze.classList.remove("is-shake");
  void maze.offsetWidth;
  maze.classList.add("is-shake");
}

function tryMoveMazeTo(r, c) {
  if (LEVELS.cleared[3]) return false;
  if (!isMazePath(r, c)) {
    shakeMaze();
    return false;
  }

  const dr = Math.abs(r - mazePos.r);
  const dc = Math.abs(c - mazePos.c);

  // Orthogonal only — classic corridor feel
  if (!((dr === 1 && dc === 0) || (dr === 0 && dc === 1) || (dr === 0 && dc === 0))) {
    // Greedy step toward target along one axis at a time
    let nr = mazePos.r;
    let nc = mazePos.c;
    if (Math.abs(r - mazePos.r) >= Math.abs(c - mazePos.c)) {
      nr = mazePos.r + Math.sign(r - mazePos.r);
    } else {
      nc = mazePos.c + Math.sign(c - mazePos.c);
    }
    if (!isMazePath(nr, nc)) {
      shakeMaze();
      return false;
    }
    mazePos = { r: nr, c: nc };
  } else {
    mazePos = { r, c };
  }

  placeMazePiece();
  if (mazePos.r === MAZE_END.r && mazePos.c === MAZE_END.c) clearLevel(3);
  return true;
}

function cellFromPoint(clientX, clientY) {
  const el = document.elementFromPoint(clientX, clientY);
  const cell = el?.closest?.(".maze-cell");
  if (!cell || cell.classList.contains("is-wall")) return null;
  return { r: Number(cell.dataset.r), c: Number(cell.dataset.c) };
}

function resetMaze() {
  mazePos = { ...MAZE_START };
  mazeDragging = false;
  buildMaze();
}

function setupMaze() {
  const maze = document.getElementById("maze");
  if (!maze) return;

  buildMaze();

  const onDown = (e) => {
    if (LEVELS.cleared[3]) return;
    if (document.getElementById("level3")?.hidden) return;
    mazeDragging = true;
    maze.setPointerCapture?.(e.pointerId);
    const cell = cellFromPoint(e.clientX, e.clientY);
    if (cell) tryMoveMazeTo(cell.r, cell.c);
    e.preventDefault();
  };

  const onMove = (e) => {
    if (!mazeDragging) return;
    const cell = cellFromPoint(e.clientX, e.clientY);
    if (cell) tryMoveMazeTo(cell.r, cell.c);
    e.preventDefault();
  };

  const onUp = () => {
    mazeDragging = false;
  };

  maze.addEventListener("pointerdown", onDown);
  maze.addEventListener("pointermove", onMove);
  maze.addEventListener("pointerup", onUp);
  maze.addEventListener("pointercancel", onUp);
  window.addEventListener("resize", () => placeMazePiece(), { passive: true });
}

function init() {
  if (wishCake) {
    wishCake.addEventListener("click", blowWish);
    wishCake.addEventListener("pointerup", (e) => {
      if (e.pointerType === "touch" || e.pointerType === "pen") blowWish(e);
    });
  }
  const blowHint = document.getElementById("blowHint");
  if (blowHint) blowHint.addEventListener("click", blowWish);
  if (portal) {
    portal.addEventListener("click", (e) => {
      if (wishBlown) return;
      if (e.target.closest("#wishCake, #blowHint, .wish-cake")) blowWish(e);
    });
  }
  if (enterBtn) enterBtn.addEventListener("click", enterWorld);

  try {
    bindContent();
    sizeCanvas();
    spawnBalloons();
    setupGalleryMarquee();
  } catch (err) {
    console.error("Birthday gift init error:", err);
  }

  let resizeTimer = null;
  let lastDesktop = window.matchMedia("(min-width: 768px)").matches;
  window.addEventListener(
    "resize",
    () => {
      sizeCanvas();
      syncDeviceLabels();
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        const nowDesktop = window.matchMedia("(min-width: 768px)").matches;
        if (nowDesktop !== lastDesktop) {
          lastDesktop = nowDesktop;
          spawnBalloons();
        }
        if (scrollReady) updateScrollScenes();
      }, 160);
    },
    { passive: true }
  );
}

init();
