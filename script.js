const state = {
  generatedCode: "",
  codeDownloadUsed: false,
  downloadProgress: 0,
  clickCount: 0,
  noChoiceClickCount: 0,
  noChoiceCompleted: false,
  noChoiceActive: false,
  quizIndex: 0,
  lifeProgress: 0,
  lifeTimer: null,
  matchPairsFound: 0,
  matchOpenCards: [],
  matchCards: [],
  matchLocked: false,
  completedMinigames: {
    quickMatch: false,
    game2: false,
    game3: false,
    quiz: false,
  },
  game2Hits: 0,
  game2Active: false,
  game2Timers: {
    activationTimer: null,
    missTimer: null,
  },
  game3Round: 1,
  game3Pattern: [],
  game3InputIndex: 0,
  game3Playing: false,
  downloadTimer: null,
  matrixTimer: null,
};

const TARGET_CLICKS = 50;
const GAME2_TARGET_HITS = 5;
const GAME3_ROUNDS = 3;
const GAME3_START_LENGTH = 3;
const QUIZ_QUESTIONS = [
  {
    question: "Which season do I love the most?",
    answers: ["Summer", "Autumn", "Winter", "Spring"],
    correctIndex: 1,
  },
  {
    question: "Who is my favourite cat?",
    answers: ["Sissi", "Yuki", "Cat owners don't have favourites", "Kuro"],
    correctIndex: 2,
  },
  {
    question: "Did you enjoy the website so far?",
    answers: ["For sure not", "Nah", "Yes!", "No"],
    correctIndex: 2,
  },
];
const MATCH_EMOJIS = ["💜", "💙", "✨", "🌙", "🩷"];
// ================= FINAL MESSAGE (YES/NO) =================
const FINAL_MESSAGE = `Okay so yeah, this is pretty much the most straightfoward part.

I really like spending time with you, and I wanted to ask if you (again) want to be my girlfirend, and this time I even added Buttons!`;
// ================= FINAL MESSAGE: YES destination =================
const YES_SITE_MESSAGE = "YAYYYYY! YOU SAID YES!!! NOW I GOT A GIRLFRIEND AGAIN!!! THANK YOOUUUUU!";

// ================= IF NO (apologise → 50-click game) =================
const NO_CHALLENGE_MESSAGE = "You chose no. Now I am really sad... You better apologise for what you've done.";

const MINIGAME_ICONS = {
  quickMatch: "🧩",
  game2: "⚡",
  game3: "🧠",
  quiz: "📝",
};
const els = {
  lockScreen: document.getElementById("lockScreen"),
  downloadScreen: document.getElementById("downloadScreen"),
  gameScreen: document.getElementById("gameScreen"),
  rewardScreen: document.getElementById("rewardScreen"),
  quizScreen: document.getElementById("quizScreen"),
  lifeDownloadScreen: document.getElementById("lifeDownloadScreen"),
  memoryGameScreen: document.getElementById("memoryGameScreen"),
  minigameMenuScreen: document.getElementById("minigameMenuScreen"),
  game2Screen: document.getElementById("game2Screen"),
  game3Screen: document.getElementById("game3Screen"),
  finalScreen: document.getElementById("finalScreen"),
  finalYesBtn: document.getElementById("finalYesBtn"),
  finalNoBtn: document.getElementById("finalNoBtn"),
  yesSiteScreen: document.getElementById("yesSiteScreen"),
  yesSiteMessageBox: document.getElementById("yesSiteMessageBox"),
  noChoiceScreen: document.getElementById("noChoiceScreen"),
  noChoiceMessageBox: document.getElementById("noChoiceMessageBox"),
  noApologiseBtn: document.getElementById("noApologiseBtn"),
  noPleaseGameArea: document.getElementById("noPleaseGameArea"),
  noPleaseCounter: document.getElementById("noPleaseCounter"),
  noPleaseArena: document.getElementById("noPleaseArena"),
  noPleaseBtn: document.getElementById("noPleaseBtn"),
  globalHeartsLayer: document.getElementById("globalHeartsLayer"),
  codeInput: document.getElementById("codeInput"),
  lockMessage: document.getElementById("lockMessage"),
  enterCodeBtn: document.getElementById("enterCodeBtn"),
  downloadCodeBtn: document.getElementById("downloadCodeBtn"),
  progressFill: document.getElementById("progressFill"),
  progressText: document.getElementById("progressText"),
  downloadStatus: document.getElementById("downloadStatus"),
  fixDownloadBtn: document.getElementById("fixDownloadBtn"),
  clickCounter: document.getElementById("clickCounter"),
  repairArena: document.getElementById("repairArena"),
  repairBtn: document.getElementById("repairBtn"),
  codeDisplay: document.getElementById("codeDisplay"),
  copyCodeBtn: document.getElementById("copyCodeBtn"),
  copyMessage: document.getElementById("copyMessage"),
  finalMessageText: document.getElementById("finalMessageText"),
  forgeRow: document.getElementById("forgeRow"),
  quizCounter: document.getElementById("quizCounter"),
  quizQuestion: document.getElementById("quizQuestion"),
  quizAnswers: Array.from(document.querySelectorAll(".quiz-answer")),
  quizMessage: document.getElementById("quizMessage"),
  lifeProgressFill: document.getElementById("lifeProgressFill"),
  lifeProgressText: document.getElementById("lifeProgressText"),
  matchCounter: document.getElementById("matchCounter"),
  matchGrid: document.getElementById("matchGrid"),
  matchMessage: document.getElementById("matchMessage"),
  menuMessage: document.getElementById("menuMessage"),
  menuStartQuickMatchBtn: document.getElementById("menuStartQuickMatchBtn"),
  menuStartGame2Btn: document.getElementById("menuStartGame2Btn"),
  menuStartGame3Btn: document.getElementById("menuStartGame3Btn"),
  menuStartQuizBtn: document.getElementById("menuStartQuizBtn"),
  menuStatusQuickMatch: document.getElementById("menuStatusQuickMatch"),
  menuStatusGame2: document.getElementById("menuStatusGame2"),
  menuStatusGame3: document.getElementById("menuStatusGame3"),
  menuStatusQuiz: document.getElementById("menuStatusQuiz"),
  game2Counter: document.getElementById("game2Counter"),
  game2SignalBtn: document.getElementById("game2SignalBtn"),
  game2Message: document.getElementById("game2Message"),
  game2StartBtn: document.getElementById("game2StartBtn"),
  game3RoundCounter: document.getElementById("game3RoundCounter"),
  game3StartBtn: document.getElementById("game3StartBtn"),
  game3Message: document.getElementById("game3Message"),
  game3Pads: [
    document.getElementById("g3pad0"),
    document.getElementById("g3pad1"),
    document.getElementById("g3pad2"),
    document.getElementById("g3pad3"),
  ],
  matrixCanvas: document.getElementById("matrixCanvas"),
};

function clearMessage(node) {
  node.textContent = "";
  node.classList.remove("success", "error");
}

function setMessage(node, text, type) {
  node.textContent = text;
  node.classList.remove("success", "error");
  if (type) {
    node.classList.add(type);
  }
}

function showScreen(id) {
  const screenIds = [
    "lockScreen",
    "downloadScreen",
    "gameScreen",
    "rewardScreen",
    "minigameMenuScreen",
    "quizScreen",
    "lifeDownloadScreen",
    "memoryGameScreen",
    "game2Screen",
    "game3Screen",
    "finalScreen",
    "yesSiteScreen",
    "noChoiceScreen",
  ];
  for (const screenId of screenIds) {
    els[screenId].classList.toggle("hidden", screenId !== id);
  }
  els.globalHeartsLayer.classList.toggle("hidden", id !== "finalScreen");
}

function resetDownloadUi() {
  state.downloadProgress = 0;
  els.progressFill.style.width = "0%";
  els.progressText.textContent = "0%";
  clearMessage(els.downloadStatus);
  els.fixDownloadBtn.classList.add("hidden");
}

function startDownloadSequence() {
  stopDownloadTimer();
  resetDownloadUi();
  showScreen("downloadScreen");
  startMatrixRain();

  state.downloadTimer = setInterval(() => {
    if (state.downloadProgress >= 99) {
      stopDownloadTimer();
      setMessage(els.downloadStatus, "Download failed at 99%. Connection unstable.", "error");
      els.fixDownloadBtn.classList.remove("hidden");
      return;
    }

    const step = Math.ceil(Math.random() * 4);
    state.downloadProgress = Math.min(99, state.downloadProgress + step);
    els.progressFill.style.width = `${state.downloadProgress}%`;
    els.progressText.textContent = `${state.downloadProgress}%`;
  }, 180);
}

function stopDownloadTimer() {
  if (state.downloadTimer) {
    clearInterval(state.downloadTimer);
    state.downloadTimer = null;
  }
}

function openMinigame() {
  stopDownloadTimer();
  showScreen("gameScreen");
  state.clickCount = 0;
  els.clickCounter.textContent = `0 / ${TARGET_CLICKS}`;
  requestAnimationFrame(moveRepairButton);
}

function moveRepairButton() {
  const arenaRect = els.repairArena.getBoundingClientRect();
  const buttonRect = els.repairBtn.getBoundingClientRect();
  const maxX = Math.max(0, arenaRect.width - buttonRect.width - 8);
  const maxY = Math.max(0, arenaRect.height - buttonRect.height - 8);
  const nextX = Math.floor(Math.random() * (maxX + 1));
  const nextY = Math.floor(Math.random() * (maxY + 1));
  els.repairBtn.style.left = `${nextX}px`;
  els.repairBtn.style.top = `${nextY}px`;
}

function generateCode() {
  const randomChunk = () =>
    Math.random().toString(36).slice(2, 10).toUpperCase().padEnd(8, "X");
  const longCode = Array.from({ length: 10 }, randomChunk).join("-");
  return `LOVE-${longCode}`;
}

function completeMinigame() {
  state.generatedCode = generateCode();
  state.codeDownloadUsed = true;
  els.downloadCodeBtn.disabled = true;
  els.codeDisplay.textContent = state.generatedCode;
  clearMessage(els.copyMessage);
  showScreen("rewardScreen");
}

async function copyCodeAndReturn() {
  const code = state.generatedCode;
  let copied = false;

  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(code);
      copied = true;
    }
  } catch (error) {
    copied = false;
  }

  if (copied) {
    setMessage(els.copyMessage, "Code copied. Returning to lock screen...", "success");
  } else {
    setMessage(els.copyMessage, "Copy blocked by browser. Code still returned to lock screen.", "error");
  }

  setTimeout(() => {
    showLockScreenWithCode(code);
  }, 700);
}

function showLockScreenWithCode(code) {
  stopMatrixRain();
  showScreen("lockScreen");
  els.codeInput.value = code;
  clearMessage(els.lockMessage);
  els.codeInput.focus();
}

function validateCode() {
  const value = els.codeInput.value.trim();

  if (!state.generatedCode) {
    setMessage(els.lockMessage, "No generated code yet. Use Download Code first.", "error");
    return;
  }

  if (value === state.generatedCode) {
    setMessage(els.lockMessage, "Access granted. Opening minigame menu...", "success");
    setTimeout(() => {
      openMinigameMenu();
    }, 500);
    return;
  }

  setMessage(els.lockMessage, "Invalid code. Try downloading and fixing again.", "error");
}

function buildFinalHearts() {
  if (!els.globalHeartsLayer || els.globalHeartsLayer.childElementCount > 0) return;
  const rainbow = ["#ff3b3b", "#ff8a00", "#ffd400", "#39d353", "#26b7ff", "#5f6fff", "#b84dff"];
  const heartCount = 72;
  for (let i = 0; i < heartCount; i += 1) {
    const heart = document.createElement("span");
    heart.className = "falling-heart";
    if (i % 3 === 0) heart.classList.add("fast");
    if (i % 4 === 0) heart.classList.add("slow");
    heart.textContent = "♥";
    heart.style.color = rainbow[i % rainbow.length];
    heart.style.left = `${Math.floor(Math.random() * 100)}%`;
    heart.style.animationDelay = `${(i * 0.22).toFixed(2)}s`;
    els.globalHeartsLayer.appendChild(heart);
  }
}

function cleanupFinalFx() {
  if (!els.finalScreen) return;
  els.finalScreen.querySelectorAll(".final-spirit-icon").forEach((n) => n.remove());
  els.finalScreen.querySelectorAll(".final-confetti-canvas").forEach((n) => n.remove());
}

function updateFinalChoiceUi() {
  if (!els.finalYesBtn || !els.finalNoBtn) return;
  els.finalNoBtn.disabled = state.noChoiceCompleted;
}

function openFinalScreen(animate = true) {
  buildFinalHearts();
  cleanupFinalFx();
  els.finalMessageText.textContent = FINAL_MESSAGE;
  updateFinalChoiceUi();
  showScreen("finalScreen");
  if (animate) {
    // Kick off FX after the screen is visible so measurements are correct.
    requestAnimationFrame(() => animateForgeIntoFinalMessage());
  }
}

function openYesSiteScreen() {
  if (!els.yesSiteMessageBox) return;
  els.yesSiteMessageBox.textContent = YES_SITE_MESSAGE;
  showScreen("yesSiteScreen");
}

function moveNoPleaseButton() {
  const arenaRect = els.noPleaseArena.getBoundingClientRect();
  const buttonRect = els.noPleaseBtn.getBoundingClientRect();
  const maxX = Math.max(0, arenaRect.width - buttonRect.width - 8);
  const maxY = Math.max(0, arenaRect.height - buttonRect.height - 8);
  const nextX = Math.floor(Math.random() * (maxX + 1));
  const nextY = Math.floor(Math.random() * (maxY + 1));
  els.noPleaseBtn.style.left = `${nextX}px`;
  els.noPleaseBtn.style.top = `${nextY}px`;
}

// ================= IF NO (unlock → 50-click game) =================
function openNoChoiceScreen() {
  if (!els.noChoiceMessageBox) return;
  state.noChoiceClickCount = 0;
  state.noChoiceActive = false;
  state.noChoiceCompleted = false;
  els.noChoiceMessageBox.textContent = NO_CHALLENGE_MESSAGE;
  els.noPleaseCounter.textContent = `0 / ${TARGET_CLICKS}`;
  els.noPleaseBtn.disabled = true;
  els.noPleaseBtn.textContent = "I'm sorry";
  if (els.noApologiseBtn) els.noApologiseBtn.disabled = false;
  if (els.noPleaseGameArea) els.noPleaseGameArea.classList.add("hidden");
  showScreen("noChoiceScreen");
}

function handleNoApologiseClick() {
  if (!els.noPleaseGameArea || !els.noApologiseBtn) return;
  if (state.noChoiceCompleted) return;

  state.noChoiceClickCount = 0;
  state.noChoiceActive = true;
  els.noPleaseCounter.textContent = `0 / ${TARGET_CLICKS}`;
  els.noPleaseBtn.disabled = false;
  els.noPleaseBtn.textContent = "I'm sorry";

  els.noApologiseBtn.disabled = true;
  els.noPleaseGameArea.classList.remove("hidden");
  requestAnimationFrame(moveNoPleaseButton);
}

function handleNoPleaseClick() {
  if (!state.noChoiceActive) return;
  if (state.noChoiceCompleted) return;

  state.noChoiceClickCount += 1;
  els.noPleaseCounter.textContent = `${state.noChoiceClickCount} / ${TARGET_CLICKS}`;

  if (state.noChoiceClickCount >= TARGET_CLICKS) {
    state.noChoiceActive = false;
    state.noChoiceCompleted = true;
    els.noPleaseBtn.disabled = true;
    if (els.noApologiseBtn) els.noApologiseBtn.disabled = true;
    if (els.noPleaseGameArea) els.noPleaseGameArea.classList.add("hidden");
    openFinalScreen(false);
    return;
  }

  moveNoPleaseButton();
}

function openMinigameMenu() {
  // Reset overall progress when entering the menu for the first time
  state.completedMinigames.quickMatch = false;
  state.completedMinigames.game2 = false;
  state.completedMinigames.game3 = false;
  state.completedMinigames.quiz = false;
  state.quizIndex = 0;
  updateMinigameMenuUi();
  showScreen("minigameMenuScreen");
}

function updateMinigameMenuUi() {
  const { quickMatch, game2, game3, quiz } = state.completedMinigames;

  const quickAvailable = !quickMatch;
  const game2Available = quickMatch && !game2;
  const game3Available = quickMatch && game2 && !game3;
  const quizAvailable = quickMatch && game2 && game3 && !quiz;

  els.menuStatusQuickMatch.textContent = quickMatch ? "Completed" : quickAvailable ? "Ready" : "Locked";
  els.menuStatusGame2.textContent = game2 ? "Completed" : game2Available ? "Ready" : "Locked";
  els.menuStatusGame3.textContent = game3 ? "Completed" : game3Available ? "Ready" : "Locked";
  els.menuStatusQuiz.textContent = quiz ? "Completed" : quizAvailable ? "Ready" : "Locked";

  els.menuStartQuickMatchBtn.disabled = !quickAvailable;
  els.menuStartGame2Btn.disabled = !game2Available;
  els.menuStartGame3Btn.disabled = !game3Available;
  els.menuStartQuizBtn.disabled = !quizAvailable;

  clearMessage(els.menuMessage);
}

function returnToMinigameMenu() {
  updateMinigameMenuUi();
  showScreen("minigameMenuScreen");
}

function animateForgeIntoFinalMessage() {
  if (!els.finalScreen) return;

  // Hide the old “forge row” UI; icons now animate into the center.
  if (els.forgeRow) {
    els.forgeRow.innerHTML = "";
    els.forgeRow.classList.add("hidden");
  }

  // Icons spiral in a fixed order after the minigames are complete.
  const ordered = [
    { key: "quickMatch", icon: MINIGAME_ICONS.quickMatch },
    { key: "game2", icon: MINIGAME_ICONS.game2 },
    { key: "game3", icon: MINIGAME_ICONS.game3 },
    { key: "quiz", icon: MINIGAME_ICONS.quiz },
  ];
  const completedOnly = ordered.filter((x) => state.completedMinigames[x.key]);
  const icons = completedOnly.length ? completedOnly : ordered;

  els.finalMessageText.classList.remove("forge-complete");

  // Clean up any previous FX (in case of quick replay).
  els.finalScreen.querySelectorAll(".final-spirit-icon").forEach((n) => n.remove());
  els.finalScreen.querySelectorAll(".final-confetti-canvas").forEach((n) => n.remove());

  const rect = els.finalScreen.getBoundingClientRect();
  const centerX = rect.width / 2;
  const centerY = rect.height / 2;

  const baseRadius = Math.min(rect.width, rect.height) * 0.44;
  const iconDurationMs = 950;
  const iconStaggerMs = 110;

  const spans = [];
  const params = [];
  for (let i = 0; i < icons.length; i += 1) {
    const span = document.createElement("span");
    span.className = "final-spirit-icon";
    span.textContent = icons[i].icon;
    span.style.opacity = "1";
    span.style.left = `${centerX}px`;
    span.style.top = `${centerY}px`;
    span.style.fontSize = `${34 + Math.floor(Math.random() * 10)}px`;
    els.finalScreen.appendChild(span);
    spans.push(span);

    params.push({
      startRadius: baseRadius * (0.75 + Math.random() * 0.35),
      startAngle: Math.random() * Math.PI * 2,
      turns: 2.4 + Math.random() * 2.2,
      baseRot: -90 + Math.random() * 360,
      rotWobble: -60 + Math.random() * 120,
      scaleAtEnd: 0.85 + Math.random() * 0.25,
    });
  }

  const startTime = performance.now();
  const lastFinishTime = startTime + iconStaggerMs * (spans.length - 1) + iconDurationMs;
  let confettiTriggered = false;

  function triggerConfetti() {
    if (confettiTriggered) return;
    confettiTriggered = true;
    els.finalMessageText.classList.add("forge-complete");

    const canvas = document.createElement("canvas");
    canvas.className = "final-confetti-canvas";
    els.finalScreen.appendChild(canvas);

    const dpr = Math.max(1, window.devicePixelRatio || 1);
    canvas.width = Math.floor(rect.width * dpr);
    canvas.height = Math.floor(rect.height * dpr);
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    const colors = ["#7a3cff", "#4f76ff", "#ff5573", "#39d353", "#26b7ff", "#ffd400", "#b84dff", "#ff8a00"];
    const count = 220;
    const speedBase = Math.min(rect.width, rect.height) * 0.004;
    const gravity = Math.min(rect.width, rect.height) * 0.001;
    const drag = 0.992;

    const particles = Array.from({ length: count }, () => {
      const a = Math.random() * Math.PI * 2;
      const speed = speedBase * (0.55 + Math.random() * 1.6);
      const w = 4 + Math.random() * 7;
      const h = 3 + Math.random() * 8;
      return {
        x: centerX,
        y: centerY,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed - speed * 0.15,
        rot: Math.random() * Math.PI * 2,
        vr: (-1 + Math.random() * 2) * 0.22,
        w,
        h,
        color: colors[Math.floor(Math.random() * colors.length)],
        lifeMs: 900 + Math.random() * 650,
        born: performance.now(),
      };
    });

    let rafId = 0;
    const tick = () => {
      const now = performance.now();
      ctx.clearRect(0, 0, rect.width, rect.height);

      let alive = 0;
      for (const p of particles) {
        const age = now - p.born;
        if (age > p.lifeMs) continue;
        alive += 1;

        // dt normalization: assume ~60fps
        const dt = 16.67;
        p.x += p.vx * (dt / 16.67);
        p.y += p.vy * (dt / 16.67);
        p.vx *= drag;
        p.vy += gravity * (dt / 16.67);
        p.rot += p.vr * (dt / 16.67);

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, 1 - age / p.lifeMs);
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }

      if (alive > 0) {
        rafId = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(rafId);
        canvas.remove();
      }
    };

    // Slight delay makes the “spiral into center” read better.
    setTimeout(() => {
      rafId = requestAnimationFrame(tick);
    }, 120);
  }

  function animate(now) {
    const t = now - startTime;

    spans.forEach((span, i) => {
      const localT = t - iconStaggerMs * i;
      if (localT < 0) return;
      const p = Math.min(1, localT / iconDurationMs);

      const prms = params[i];
      const angle = prms.startAngle + prms.turns * Math.PI * 2 * p;
      const radius = prms.startRadius * (1 - p);
      const dx = radius * Math.cos(angle);
      const dy = radius * Math.sin(angle) * 0.9;
      const scale = 1 - (1 - prms.scaleAtEnd) * p;
      const rot = prms.baseRot + (angle * 180) / Math.PI + prms.rotWobble * p * (1 - p);

      span.style.transform = `translate(-50%, -50%) translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(${scale})`;
      span.style.opacity = String(1 - 0.1 * p);

      if (p >= 1) {
        span.remove();
      }
    });

    if (now >= lastFinishTime) triggerConfetti();
    else requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);
}

function randomGame3PadIndex() {
  return Math.floor(Math.random() * els.game3Pads.length);
}

function setGame3PadsEnabled(enabled) {
  for (const pad of els.game3Pads) {
    pad.disabled = !enabled;
    if (!enabled) pad.classList.remove("on");
  }
}

function startGame2() {
  state.game2Hits = 0;
  state.game2Active = false;
  clearMessage(els.game2Message);
  els.game2Counter.textContent = `0 / ${GAME2_TARGET_HITS} hits`;
  els.game2SignalBtn.disabled = true;
  els.game2SignalBtn.textContent = "OFF";
  els.game2SignalBtn.classList.remove("on");
  els.game2StartBtn.disabled = true;

  if (state.game2Timers.activationTimer) clearTimeout(state.game2Timers.activationTimer);
  if (state.game2Timers.missTimer) clearTimeout(state.game2Timers.missTimer);

  showScreen("game2Screen");
  scheduleGame2Activation();
}

function scheduleGame2Activation() {
  state.game2Active = false;
  els.game2SignalBtn.disabled = true;
  els.game2SignalBtn.textContent = "OFF";
  els.game2SignalBtn.classList.remove("on");

  const delay = 750 + Math.floor(Math.random() * 900); // 0.75s - 1.65s
  state.game2Timers.activationTimer = setTimeout(() => {
    state.game2Active = true;
    els.game2SignalBtn.disabled = false;
    els.game2SignalBtn.textContent = "ON";
    els.game2SignalBtn.classList.add("on");

    state.game2Timers.missTimer = setTimeout(() => {
      if (!state.game2Active) return;
      state.game2Active = false;
      els.game2SignalBtn.disabled = true;
      els.game2SignalBtn.textContent = "OFF";
      els.game2SignalBtn.classList.remove("on");
      setMessage(els.game2Message, "Missed! Restarting...", "error");
      els.game2StartBtn.disabled = false;
      setTimeout(startGame2, 900);
    }, 950);
  }, delay);
}

function handleGame2SignalClick() {
  if (!state.game2Active) return;

  state.game2Active = false;
  if (state.game2Timers.missTimer) clearTimeout(state.game2Timers.missTimer);

  state.game2Hits += 1;
  els.game2Counter.textContent = `${state.game2Hits} / ${GAME2_TARGET_HITS} hits`;

  els.game2SignalBtn.disabled = true;
  els.game2SignalBtn.textContent = "OFF";
  els.game2SignalBtn.classList.remove("on");

  if (state.game2Hits >= GAME2_TARGET_HITS) {
    state.completedMinigames.game2 = true;
    setMessage(els.game2Message, "Signal Tap complete. Next minigame unlocked.", "success");
    els.game2StartBtn.disabled = false;
    setTimeout(() => {
      returnToMinigameMenu();
    }, 850);
    return;
  }

  setMessage(els.game2Message, "Nice. Get ready for the next signal.", "success");
  setTimeout(scheduleGame2Activation, 500);
}

function flashGame3Pad(padIndex) {
  const pad = els.game3Pads[padIndex];
  pad.classList.add("on");
  setTimeout(() => pad.classList.remove("on"), 240);
}

function playGame3Pattern() {
  state.game3Playing = true;
  state.game3InputIndex = 0;
  setGame3PadsEnabled(false);
  setMessage(els.game3Message, "Watch the pattern...", "");

  const pattern = state.game3Pattern;
  pattern.forEach((padIndex, idx) => {
    setTimeout(() => {
      flashGame3Pad(padIndex);
    }, 520 * idx + 260);
  });

  const endDelay = 520 * pattern.length + 420;
  setTimeout(() => {
    state.game3Playing = false;
    setGame3PadsEnabled(true);
    clearMessage(els.game3Message);
    setMessage(els.game3Message, "Your turn.", "success");
  }, endDelay);
}

function startGame3() {
  state.game3Round = 1;
  state.game3Pattern = Array.from({ length: GAME3_START_LENGTH }, () => randomGame3PadIndex());
  state.game3InputIndex = 0;
  els.game3StartBtn.disabled = true;
  els.game3RoundCounter.textContent = `Round ${state.game3Round} / ${GAME3_ROUNDS}`;
  clearMessage(els.game3Message);

  showScreen("game3Screen");
  playGame3Pattern();
}

function handleGame3PadPress(padIndex) {
  if (state.game3Playing) return;
  if (state.game3Pattern.length === 0) return;

  flashGame3Pad(padIndex);

  if (padIndex !== state.game3Pattern[state.game3InputIndex]) {
    setMessage(els.game3Message, "Wrong pad. Restarting...", "error");
    setGame3PadsEnabled(false);
    els.game3StartBtn.disabled = false;
    setTimeout(() => {
      startGame3();
    }, 900);
    return;
  }

  state.game3InputIndex += 1;
  if (state.game3InputIndex < state.game3Pattern.length) return;

  // Round complete
  if (state.game3Round >= GAME3_ROUNDS) {
    state.completedMinigames.game3 = true;
    setMessage(els.game3Message, "Micro Sequence complete. Quiz unlocked.", "success");
    els.game3StartBtn.disabled = false;
    setTimeout(() => {
      returnToMinigameMenu();
    }, 850);
    return;
  }

  state.game3Round += 1;
  els.game3RoundCounter.textContent = `Round ${state.game3Round} / ${GAME3_ROUNDS}`;
  state.game3Pattern.push(randomGame3PadIndex());
  els.game3StartBtn.disabled = false;
  setTimeout(playGame3Pattern, 650);
}

function showQuizQuestion() {
  const current = QUIZ_QUESTIONS[state.quizIndex];
  els.quizCounter.textContent = `Question ${state.quizIndex + 1} / ${QUIZ_QUESTIONS.length}`;
  els.quizQuestion.textContent = current.question;
  els.quizAnswers.forEach((btn, index) => {
    btn.textContent = current.answers[index];
  });
  clearMessage(els.quizMessage);
}

function openQuiz() {
  // Starting quiz always begins at question 1
  state.quizIndex = 0;
  showQuizQuestion();
  showScreen("quizScreen");
}

function handleQuizAnswer(answerIndex) {
  const current = QUIZ_QUESTIONS[state.quizIndex];
  if (answerIndex === current.correctIndex) {
    if (state.quizIndex === QUIZ_QUESTIONS.length - 1) {
      state.completedMinigames.quiz = true;
      state.quizIndex = QUIZ_QUESTIONS.length - 1;
      setTimeout(openFinalScreen, 250);
      return;
    }
    state.quizIndex += 1;
    showQuizQuestion();
    return;
  }
  startLifeDownload();
}

function resetLifeDownloadUi() {
  state.lifeProgress = 0;
  els.lifeProgressFill.style.width = "0%";
  els.lifeProgressText.textContent = "0%";
}

function stopLifeTimer() {
  if (state.lifeTimer) {
    clearInterval(state.lifeTimer);
    state.lifeTimer = null;
  }
}

function startLifeDownload() {
  stopLifeTimer();
  resetLifeDownloadUi();
  showScreen("lifeDownloadScreen");

  state.lifeTimer = setInterval(() => {
    state.lifeProgress += 2;
    if (state.lifeProgress >= 100) {
      state.lifeProgress = 100;
      stopLifeTimer();
      showQuizQuestion();
      showScreen("quizScreen");
    }
    els.lifeProgressFill.style.width = `${state.lifeProgress}%`;
    els.lifeProgressText.textContent = `${state.lifeProgress}%`;
  }, 100);
}

function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function renderMatchGrid() {
  els.matchGrid.innerHTML = "";
  state.matchCards.forEach((card, index) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "match-card";
    btn.dataset.index = String(index);
    btn.textContent = card.revealed || card.matched ? card.value : "?";
    if (card.revealed) btn.classList.add("open");
    if (card.matched) btn.classList.add("done");
    if (card.matched || state.matchLocked) btn.disabled = true;
    btn.addEventListener("click", () => onMatchCardClick(index));
    els.matchGrid.appendChild(btn);
  });
}

function updateMatchCounter() {
  els.matchCounter.textContent = `${state.matchPairsFound} / ${MATCH_EMOJIS.length} sets`;
}

function startQuickMatch() {
  state.matchPairsFound = 0;
  state.matchOpenCards = [];
  state.matchLocked = false;
  const tripleSet = [...MATCH_EMOJIS, ...MATCH_EMOJIS, ...MATCH_EMOJIS];
  state.matchCards = shuffleArray(tripleSet).map((value) => ({
    value,
    revealed: false,
    matched: false,
  }));
  updateMatchCounter();
  clearMessage(els.matchMessage);
  renderMatchGrid();
  showScreen("memoryGameScreen");
}

function onMatchCardClick(index) {
  if (state.matchLocked) return;
  const card = state.matchCards[index];
  if (!card || card.revealed || card.matched) return;

  card.revealed = true;
  state.matchOpenCards.push(index);
  renderMatchGrid();

  if (state.matchOpenCards.length < 3) return;

  const [firstIndex, secondIndex, thirdIndex] = state.matchOpenCards;
  const firstCard = state.matchCards[firstIndex];
  const secondCard = state.matchCards[secondIndex];
  const thirdCard = state.matchCards[thirdIndex];

  if (firstCard.value === secondCard.value && secondCard.value === thirdCard.value) {
    firstCard.matched = true;
    secondCard.matched = true;
    thirdCard.matched = true;
    firstCard.revealed = false;
    secondCard.revealed = false;
    thirdCard.revealed = false;
    state.matchOpenCards = [];
    state.matchPairsFound += 1;
    updateMatchCounter();
    renderMatchGrid();
    if (state.matchPairsFound === MATCH_EMOJIS.length) {
      state.completedMinigames.quickMatch = true;
      setMessage(els.matchMessage, "Perfect match. Next minigame unlocked.", "success");
      setTimeout(() => {
        updateMinigameMenuUi();
        showScreen("minigameMenuScreen");
      }, 750);
    }
    return;
  }

  state.matchLocked = true;
  setTimeout(() => {
    firstCard.revealed = false;
    secondCard.revealed = false;
    thirdCard.revealed = false;
    state.matchOpenCards = [];
    state.matchLocked = false;
    renderMatchGrid();
  }, 650);
}

function resizeMatrixCanvas() {
  els.matrixCanvas.width = window.innerWidth;
  els.matrixCanvas.height = window.innerHeight;
}

function startMatrixRain() {
  els.matrixCanvas.classList.remove("hidden");
  resizeMatrixCanvas();

  const ctx = els.matrixCanvas.getContext("2d");
  const fontSize = 16;
  const columns = Math.floor(els.matrixCanvas.width / fontSize);
  const drops = Array.from({ length: columns }, () => Math.random() * -50);

  stopMatrixRain();

  state.matrixTimer = setInterval(() => {
    ctx.fillStyle = "rgba(11, 15, 25, 0.18)";
    ctx.fillRect(0, 0, els.matrixCanvas.width, els.matrixCanvas.height);

    ctx.fillStyle = "#66ff8d";
    ctx.font = `${fontSize}px monospace`;

    for (let i = 0; i < drops.length; i += 1) {
      const char = Math.random() > 0.5 ? "1" : "0";
      const x = i * fontSize;
      const y = drops[i] * fontSize;
      ctx.fillText(char, x, y);

      if (y > els.matrixCanvas.height && Math.random() > 0.975) {
        drops[i] = 0;
      }
      drops[i] += 1;
    }
  }, 52);
}

function stopMatrixRain() {
  if (state.matrixTimer) {
    clearInterval(state.matrixTimer);
    state.matrixTimer = null;
  }
  els.matrixCanvas.classList.add("hidden");
}

function bindEvents() {
  els.downloadCodeBtn.addEventListener("click", startDownloadSequence);
  els.fixDownloadBtn.addEventListener("click", openMinigame);
  els.repairBtn.addEventListener("click", () => {
    state.clickCount += 1;
    els.clickCounter.textContent = `${state.clickCount} / ${TARGET_CLICKS}`;
    if (state.clickCount >= TARGET_CLICKS) {
      completeMinigame();
      return;
    }
    moveRepairButton();
  });
  els.copyCodeBtn.addEventListener("click", copyCodeAndReturn);
  els.enterCodeBtn.addEventListener("click", validateCode);
  els.quizAnswers.forEach((btn, index) => {
    btn.addEventListener("click", () => handleQuizAnswer(index));
  });

  // Minigame menu buttons
  els.menuStartQuickMatchBtn.addEventListener("click", () => {
    startQuickMatch();
  });
  els.menuStartGame2Btn.addEventListener("click", () => {
    startGame2();
  });
  els.menuStartGame3Btn.addEventListener("click", () => {
    startGame3();
  });
  els.menuStartQuizBtn.addEventListener("click", () => {
    openQuiz();
  });

  // Game 2: Signal Tap
  els.game2StartBtn.addEventListener("click", () => {
    startGame2();
  });
  els.game2SignalBtn.addEventListener("click", () => {
    handleGame2SignalClick();
  });

  // Game 3: Micro Sequence
  els.game3StartBtn.addEventListener("click", () => {
    startGame3();
  });
  els.game3Pads.forEach((pad, idx) => {
    pad.addEventListener("click", () => handleGame3PadPress(idx));
  });

  // Final-screen choices
  els.finalYesBtn.addEventListener("click", openYesSiteScreen);
  els.finalNoBtn.addEventListener("click", openNoChoiceScreen);
  els.noApologiseBtn.addEventListener("click", handleNoApologiseClick);
  els.noPleaseBtn.addEventListener("click", handleNoPleaseClick);

  window.addEventListener("resize", resizeMatrixCanvas);
}

bindEvents();
