(() => {
  "use strict";

  /* =========================================================
     1. In-Memory State Only (NO cookies, NO storage, NO AI APIs)
     ========================================================= */
  const createInitialState = () => ({
    soundEnabled: false,
    started: false,
    subscriptionCount: 12,
    keepClicks: 0,
    unsubscribed: false,

    cookiesSaved: false,
    cookiesRejected: 0,

    popupStage: 0,
    popupsEscaped: false,
    popupsDefeated: 0,
    escapeAttempts: 0,
    emailsAvoided: 0,

    botFrustration: 0,
    botBusy: false,
    humanRequested: false,
    botIndex: { unsub: 0, popups: 0, human: 0 },

    rage: 0,
    peakRage: 0,
    bellUnread: 3,
    bellIndex: 0,
    victoryShown: false,
  });

  let state = createInitialState();
  let audioCtx = null;
  let typingTimer = null;
  let victoryTimer = null;
  let confettiRaf = null;
  let confettiParticles = [];

  /* =========================================================
     2. Scripted Local Content (12+ HelpBot Variations & Toasts)
     ========================================================= */
  const RANDOM_TOASTS = [
    "WARNING: YOUR PATIENCE IS LOW.",
    "HELPBOT IS QUESTIONING ITS CAREER CHOICES.",
    "YOUR MOUSE IS BEING MONITORED BY ABSOLUTELY NOBODY.",
    "EXCESSIVE CLICKING DETECTED.",
    "AN INVISIBLE POPUP JUST EMOTIONALLY DAMAGED YOU."
  ];

  const HELPBOT_SCRIPTS = {
    unsub: [
      "Unsubscribe? That's a very strong word. Have you considered subscribing harder?",
      "I looked for the Unsubscribe button, got scared, and reorganized your imaginary folders instead.",
      "To unsubscribe, simply click the tiny link at the bottom — and survive 3 emotionally needy popups!",
      "Great news! Your request to unsubscribe has been forwarded to our fax machine from 1994."
    ],
    popups: [
      "Popups are just websites expressing themselves.",
      "Technically, you can close the popups. Emotionally, no.",
      "Think of popups like surprise arcade bosses — except the reward is literally just silence.",
      "We only added 3 popups because 47 crashed the intern's laptop."
    ],
    human: [
      "Humans are currently unavailable due to emotional maintenance.",
      "I asked the human if they wanted to talk to you. They hid behind the coffee machine.",
      "You're #404 in the human queue! Try hitting the giant [TALK TO A HUMAN] button right below.",
      "Why talk to a human when I can misunderstand your question twice as fast?"
    ]
  };

  const STAY_RESPONSES = {
    1: "AHA! You clicked [STAY]! The buttons swap next time — look for [CLOSE].",
    2: "Classic trap! We swapped the buttons — [LET ME GO] is on the LEFT.",
    3: "That was [OKAY, FINE]! Click [ESCAPE ANYWAY] on the RIGHT to finally break free."
  };

  /* =========================================================
     3. DOM References
     ========================================================= */
  const starfield = document.getElementById("starfield");
  const pixelWipe = document.getElementById("pixel-wipe");
  const toastContainer = document.getElementById("toast-container");
  const arcadeApp = document.getElementById("arcade-app");
  const victoryScreen = document.getElementById("victory-screen");
  const confettiCanvas = document.getElementById("confetti-canvas");

  // Navbar
  const navCookieBtn = document.getElementById("nav-cookie-btn");
  const navBotBtn = document.getElementById("nav-bot-btn");
  const navChaosLevel = document.getElementById("nav-chaos-level");
  const soundToggleBtn = document.getElementById("sound-toggle-btn");
  const soundIcon = document.getElementById("sound-icon");
  const soundLabel = document.getElementById("sound-label");
  const navBellBtn = document.getElementById("nav-bell-btn");
  const bellBadge = document.getElementById("bell-badge");

  // Hero
  const startChaosBtn = document.getElementById("start-chaos-btn");
  const heroCookieBtn = document.getElementById("hero-cookie-btn");
  const gameStatusText = document.getElementById("game-status-text");

  // Newsletter
  const keepEmailsBtn = document.getElementById("keep-emails-btn");
  const subscriptionBadge = document.getElementById("subscription-badge");
  const subStatusText = document.getElementById("sub-status-text");
  const progressHintBar = document.getElementById("progress-hint-bar");
  const unsubscribeBtn = document.getElementById("unsubscribe-btn");
  const unsubUnlockedTag = document.getElementById("unsub-unlocked-tag");
  const newsletterCheckboxes = Array.from(document.querySelectorAll(".pixel-check input[type='checkbox']"));

  // Dashboard
  const dashToggleBtn = document.getElementById("dash-toggle-btn");
  const dashBody = document.getElementById("dash-body");
  const statPopupsDefeated = document.getElementById("stat-popups-defeated");
  const statCookiesRejected = document.getElementById("stat-cookies-rejected");
  const statEscapeAttempts = document.getElementById("stat-escape-attempts");
  const statEmailsAvoided = document.getElementById("stat-emails-avoided");
  const statBotFrustration = document.getElementById("stat-bot-frustration");
  const ragePercent = document.getElementById("rage-percent");
  const rageBarFill = document.getElementById("rage-bar-fill");
  const rageProgressbar = document.getElementById("rage-progressbar");
  const rageWarning = document.getElementById("rage-warning");
  const objCookies = document.getElementById("obj-cookies");
  const objPopups = document.getElementById("obj-popups");
  const objHuman = document.getElementById("obj-human");
  const objUnsub = document.getElementById("obj-unsub");

  // Cookie Banner & Modal
  const cookieBanner = document.getElementById("cookie-banner");
  const bannerOpenCookiesBtn = document.getElementById("banner-open-cookies-btn");
  const bannerAcceptBtn = document.getElementById("banner-accept-btn");
  const bannerMinBtn = document.getElementById("banner-min-btn");
  const cookiePillBtn = document.getElementById("cookie-pill-btn");
  const cookiePillCount = document.getElementById("cookie-pill-count");

  const cookieModalBackdrop = document.getElementById("cookie-modal-backdrop");
  const closeCookieModalBtn = document.getElementById("close-cookie-modal-btn");
  const cookieSwitches = Array.from(document.querySelectorAll(".cookie-switch"));
  const cookieLiveCounter = document.getElementById("cookie-live-counter");
  const cookieReaction = document.getElementById("cookie-reaction");
  const cookieAcceptAllBtn = document.getElementById("cookie-accept-all-btn");
  const cookieSaveBtn = document.getElementById("cookie-save-btn");
  const cookieRejectAllBtn = document.getElementById("cookie-reject-all-btn");

  // 3-Stage Alert Stack
  const alertBackdrop = document.getElementById("alert-backdrop");
  const popupStages = [
    document.getElementById("popup-stage-1"),
    document.getElementById("popup-stage-2"),
    document.getElementById("popup-stage-3")
  ];
  const popupRoasts = [
    document.getElementById("popup-roast-1"),
    document.getElementById("popup-roast-2"),
    document.getElementById("popup-roast-3")
  ];

  // HelpBot
  const helpbotLauncher = document.getElementById("helpbot-launcher");
  const botLauncherBadge = document.getElementById("bot-launcher-badge");
  const helpbotPanel = document.getElementById("helpbot-panel");
  const minimizeBotBtn = document.getElementById("minimize-bot-btn");
  const helpbotMessages = document.getElementById("helpbot-messages");
  const botTyping = document.getElementById("bot-typing");
  const botStatusLine = document.getElementById("bot-status-line");
  const botQuickReplies = document.getElementById("bot-quick-replies");
  const quickReplyBtns = Array.from(document.querySelectorAll(".quick-reply-btn"));
  const talkHumanBtn = document.getElementById("talk-human-btn");

  // Victory Screen
  const finalPopups = document.getElementById("final-popups");
  const finalCookies = document.getElementById("final-cookies");
  const finalEscapes = document.getElementById("final-escapes");
  const finalEmails = document.getElementById("final-emails");
  const finalBot = document.getElementById("final-bot");
  const finalRage = document.getElementById("final-rage");
  const resetChaosBtn = document.getElementById("reset-chaos-btn");

  /* =========================================================
     4. Lightweight Web Audio API Retro SFX (OFF by default)
     ========================================================= */
  function playTone(freq, duration = 0.08, type = "square", gainVal = 0.05, delay = 0) {
    if (!state.soundEnabled) return;
    try {
      if (!audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;
        audioCtx = new AudioContextClass();
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }
      const start = audioCtx.currentTime + delay;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(gainVal, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(start);
      osc.stop(start + duration);
    } catch {
      // Audio is strictly optional
    }
  }

  function playSfx(name) {
    switch (name) {
      case "click":
        playTone(440, 0.055, "square", 0.04);
        break;
      case "toggle":
        playTone(520, 0.05, "triangle", 0.045);
        playTone(680, 0.05, "triangle", 0.035, 0.045);
        break;
      case "popup":
        playTone(260, 0.09, "square", 0.045);
        playTone(195, 0.11, "sawtooth", 0.035, 0.07);
        break;
      case "toast":
        playTone(620, 0.06, "triangle", 0.035);
        break;
      case "victory":
        playTone(523.25, 0.1, "square", 0.045, 0);
        playTone(659.25, 0.1, "square", 0.045, 0.1);
        playTone(783.99, 0.1, "square", 0.045, 0.2);
        playTone(1046.5, 0.28, "triangle", 0.055, 0.3);
        break;
      default:
        break;
    }
  }

  /* =========================================================
     5. Background Pixel Starfield
     ========================================================= */
  function buildStarfield() {
    starfield.innerHTML = "";
    const count = 42;
    for (let i = 0; i < count; i += 1) {
      const star = document.createElement("span");
      star.className = "pixel-star";
      const size = i % 5 === 0 ? 4 : 2;
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;
      star.style.left = `${(i * 23 + (i % 7) * 11) % 100}%`;
      star.style.top = `${(i * 37 + (i % 5) * 13) % 100}%`;
      star.style.setProperty("--dur", `${2.8 + (i % 5) * 0.7}s`);
      star.style.setProperty("--delay", `${-(i % 7) * 0.5}s`);
      if (i % 6 === 0) star.style.background = "#00F5FF";
      else if (i % 9 === 0) star.style.background = "#FFE66D";
      else if (i % 11 === 0) star.style.background = "#FF3CAC";
      starfield.appendChild(star);
    }
  }

  /* =========================================================
     6. Toast Notification System (auto-dismiss, non-blocking)
     ========================================================= */
  function showToast(message, variant = "pink", icon = "!") {
    const toast = document.createElement("div");
    toast.className = `arcade-toast ${variant === "good" ? "toast-good" : variant === "warn" ? "toast-warn" : ""}`;
    const iconSpan = document.createElement("span");
    iconSpan.className = "toast-icon";
    iconSpan.textContent = `[${icon}]`;
    const textSpan = document.createElement("span");
    textSpan.textContent = message;
    toast.appendChild(iconSpan);
    toast.appendChild(textSpan);

    toastContainer.appendChild(toast);
    while (toastContainer.children.length > 4) {
      toastContainer.firstElementChild.remove();
    }

    playSfx("toast");

    setTimeout(() => {
      toast.classList.add("leaving");
      setTimeout(() => toast.remove(), 240);
    }, 3200);
  }

  function nudge(el) {
    if (!el) return;
    el.classList.remove("nudge-shake");
    void el.offsetWidth;
    el.classList.add("nudge-shake");
    setTimeout(() => el.classList.remove("nudge-shake"), 240);
  }

  function formatTime() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
  }

  /* =========================================================
     7. State Updates, Chaos HUD & Victory Detection
     ========================================================= */
  function increaseRage(amount) {
    state.rage = Math.min(100, state.rage + amount);
    if (state.rage > state.peakRage) state.peakRage = state.rage;
  }

  function getChaosLabel() {
    if (state.rage >= 90) return "APOCALYPSE";
    if (state.rage >= 60) return "CRITICAL";
    if (state.rage >= 30) return "RISING";
    return "LOW";
  }

  function updateUI() {
    statPopupsDefeated.textContent = String(state.popupsDefeated);
    statCookiesRejected.textContent = String(state.cookiesRejected);
    statEscapeAttempts.textContent = String(state.escapeAttempts);
    statEmailsAvoided.textContent = String(state.emailsAvoided);
    statBotFrustration.textContent = `${state.botFrustration}%`;

    ragePercent.textContent = `${state.rage}%`;
    rageBarFill.style.width = `${state.rage}%`;
    rageProgressbar.setAttribute("aria-valuenow", String(state.rage));
    rageWarning.hidden = state.rage < 100;
    navChaosLevel.textContent = getChaosLabel();

    const setObj = (el, done, label) => {
      el.classList.toggle("done", done);
      el.textContent = `${done ? "[X]" : "[ ]"} ${label}`;
    };
    setObj(objCookies, state.cookiesSaved, "Cookies Saved");
    setObj(objPopups, state.popupsEscaped, "3 Popups Escaped");
    setObj(objHuman, state.humanRequested, "Human Requested");
    setObj(objUnsub, state.unsubscribed, "Unsubscribed");

    const allReady = state.cookiesSaved && state.popupsEscaped && state.humanRequested && state.unsubscribed;
    unsubscribeBtn.classList.toggle("ready", state.cookiesSaved && state.humanRequested && !state.unsubscribed);
    unsubUnlockedTag.hidden = !(state.cookiesSaved && state.humanRequested && !state.unsubscribed);

    if (state.unsubscribed) {
      subscriptionBadge.textContent = "UNSUBSCRIBED";
      subscriptionBadge.classList.add("cleared");
      subStatusText.textContent = "ESCAPED (0 emails/day)";
    } else {
      subscriptionBadge.textContent = "SUBSCRIBED";
      subscriptionBadge.classList.remove("cleared");
      subStatusText.textContent = `ACTIVE (${state.subscriptionCount} emails/day)`;
    }

    if (allReady && !state.victoryShown) {
      state.victoryShown = true;
      victoryTimer = setTimeout(showVictoryScreen, 450);
    }
  }

  function showProgressHint(message, btnLabel, handler) {
    progressHintBar.innerHTML = "";
    const msg = document.createElement("span");
    msg.textContent = message;
    progressHintBar.appendChild(msg);
    if (btnLabel && handler) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hint-action-btn";
      btn.textContent = btnLabel;
      btn.addEventListener("click", handler);
      progressHintBar.appendChild(btn);
    }
    progressHintBar.hidden = false;
  }

  /* =========================================================
     8. Cookie Control Panel Logic
     ========================================================= */
  function countActiveCookies() {
    return cookieSwitches.filter((sw) => sw.checked).length;
  }

  function updateCookieCounters() {
    const active = countActiveCookies();
    cookieLiveCounter.textContent = `${active} / ${cookieSwitches.length}`;
    cookiePillCount.textContent = state.cookiesSaved ? "SAVED ✓" : `${active} ON`;
  }

  function openCookieModal() {
    playSfx("popup");
    updateCookieCounters();
    cookieModalBackdrop.hidden = false;
    closeCookieModalBtn.focus();
  }

  function closeCookieModal() {
    cookieModalBackdrop.hidden = true;
  }

  function saveCookiesAndClose(note) {
    const active = countActiveCookies();
    const rejected = cookieSwitches.length - active;
    state.cookiesRejected = rejected;
    state.cookiesSaved = true;
    if (rejected > 0) state.emailsAvoided += rejected * 3;
    increaseRage(8);

    closeCookieModal();
    cookieBanner.hidden = true;
    cookiePillBtn.hidden = false;
    cookiePillBtn.classList.add("cleared");
    updateCookieCounters();
    updateUI();

    showToast(note || `SAVED! ${active}/5 FAKE COOKIES ACTIVE.`, "good", "✓");

    if (!state.humanRequested) {
      showProgressHint("Cookies saved! Next: ask HELPBOT 3000 to TALK TO A HUMAN.", "OPEN HELPBOT", openHelpBot);
    } else if (!state.unsubscribed) {
      showProgressHint("Now click Unsubscribe below to survive the 3-stage pop-up apocalypse!", "UNSUBSCRIBE", handleUnsubscribe);
    }
  }

  /* =========================================================
     9. Three-Stage Pop-Up Apocalypse Logic
     ========================================================= */
  function renderPopupStack() {
    popupStages.forEach((el, idx) => {
      const stageNum = idx + 1;
      const show = stageNum <= state.popupStage;
      el.hidden = !show;
      el.classList.toggle("dimmed", stageNum < state.popupStage);
      if (stageNum < state.popupStage) popupRoasts[idx].hidden = true;
    });
  }

  function openPopupStage(stage) {
    state.popupStage = stage;
    alertBackdrop.hidden = false;
    renderPopupStack();
    playSfx("popup");
  }

  function closePopupStack() {
    state.popupStage = 0;
    alertBackdrop.hidden = true;
    popupStages.forEach((el) => {
      el.hidden = true;
      el.classList.remove("dimmed");
    });
    popupRoasts.forEach((el) => {
      el.hidden = true;
      el.textContent = "";
    });
  }

  function handleUnsubscribe() {
    playSfx("click");
    if (!state.popupsEscaped) {
      openPopupStage(1);
      return;
    }
    state.unsubscribed = true;
    state.emailsAvoided += 47;
    updateUI();
    if (!state.cookiesSaved) {
      showProgressHint("Almost victorious! Open Cookie Center and click SAVE MY CHOICES.", "COOKIE CENTER", openCookieModal);
    } else if (!state.humanRequested) {
      showProgressHint("Almost victorious! Click [TALK TO A HUMAN] inside HELPBOT 3000.", "OPEN HELPBOT", openHelpBot);
    }
  }

  /* =========================================================
     10. HelpBot 3000 Logic (Local Scripted, 800–1300ms Typing)
     ========================================================= */
  function appendChatMessage(text, type = "bot", sender = "HELPBOT 3000") {
    const bubble = document.createElement("div");
    bubble.className = `chat-msg ${type}`;
    const body = document.createElement("span");
    body.textContent = text;
    const meta = document.createElement("span");
    meta.className = "msg-meta";
    meta.textContent = `${sender} • ${formatTime()}`;
    bubble.appendChild(body);
    bubble.appendChild(meta);
    helpbotMessages.appendChild(bubble);
    helpbotMessages.scrollTop = helpbotMessages.scrollHeight;
  }

  function seedHelpBot() {
    helpbotMessages.innerHTML = "";
    appendChatMessage(
      "Greetings, student! I am HELPBOT 3000 — polite, glowing, and mathematically incapable of helping. Pick a quick reply below!",
      "bot",
      "HELPBOT 3000"
    );
  }

  function openHelpBot() {
    playSfx("click");
    helpbotPanel.hidden = false;
    helpbotLauncher.hidden = true;
    botLauncherBadge.textContent = state.humanRequested ? "✓" : "0";
  }

  function minimizeHelpBot() {
    playSfx("click");
    helpbotPanel.hidden = true;
    helpbotLauncher.hidden = false;
    botLauncherBadge.classList.toggle("done", state.humanRequested);
    botLauncherBadge.textContent = state.humanRequested ? "✓" : "!";
  }

  function setBotBusy(busy) {
    state.botBusy = busy;
    quickReplyBtns.forEach((btn) => {
      btn.disabled = busy || state.humanRequested;
    });
    if (!state.humanRequested) talkHumanBtn.disabled = busy;
  }

  function triggerHumanSupport() {
    if (state.humanRequested) {
      minimizeHelpBot();
      return;
    }
    if (typingTimer) {
      clearTimeout(typingTimer);
      typingTimer = null;
    }

    appendChatMessage("I want to talk to a human.", "user", "PLAYER 1");
    setBotBusy(true);
    botTyping.hidden = false;
    playSfx("popup");

    typingTimer = setTimeout(() => {
      botTyping.hidden = true;
      appendChatMessage("HUMAN DETECTED! Escalating... please stop yelling at my CRT.", "bot", "HELPBOT 3000");
      showToast("HUMAN DETECTED!", "warn", "!");

      typingTimer = setTimeout(() => {
        appendChatMessage(
          "Hey! Dave from Campus IT here. I accidentally leaned on the HelpBot off-switch. You're logged as Human Support Requested — go claim victory!",
          "human",
          "DAVE (HUMAN)"
        );

        state.humanRequested = true;
        state.botFrustration = Math.min(100, state.botFrustration + 25);
        setBotBusy(false);
        botQuickReplies.hidden = true;
        botStatusLine.innerHTML = `<span class="online-dot" aria-hidden="true"></span> HUMAN: DAVE ONLINE`;
        talkHumanBtn.textContent = "[ MINIMIZE CHAT ✓ ]";
        talkHumanBtn.classList.add("requested");
        talkHumanBtn.disabled = false;
        botLauncherBadge.textContent = "✓";
        botLauncherBadge.classList.add("done");
        typingTimer = null;

        showToast("HUMAN SUPPORT UNLOCKED!", "good", "✓");
        updateUI();

        if (!state.cookiesSaved) {
          showProgressHint("Human unlocked! Open Cookie Center and save your preferences.", "COOKIE CENTER", openCookieModal);
        } else if (!state.unsubscribed) {
          showProgressHint("Human & cookies done! Click Unsubscribe to escape the 3 popups!", "UNSUBSCRIBE", handleUnsubscribe);
        }
      }, 820);
    }, 880);
  }

  /* =========================================================
     11. Victory Screen + Pixel Confetti / Fireworks Canvas
     ========================================================= */
  function spawnFireworkBurst(cx, cy, colors) {
    for (let i = 0; i < 24; i += 1) {
      const angle = (Math.PI * 2 * i) / 24 + Math.random() * 0.15;
      const speed = 2.2 + Math.random() * 4.2;
      confettiParticles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        size: Math.random() > 0.5 ? 8 : 6,
        color: colors[i % colors.length],
        life: 1,
        decay: 0.012 + Math.random() * 0.01
      });
    }
  }

  function startVictoryCanvas() {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = confettiCanvas.getContext("2d");
    const resize = () => {
      confettiCanvas.width = window.innerWidth;
      confettiCanvas.height = window.innerHeight;
    };
    resize();

    const colors = ["#FF3CAC", "#00F5FF", "#39FF14", "#FFE66D", "#A855F7", "#FFFFFF"];
    confettiParticles = [];

    // Initial confetti shower
    for (let i = 0; i < 90; i += 1) {
      confettiParticles.push({
        x: Math.random() * confettiCanvas.width,
        y: -Math.random() * confettiCanvas.height * 0.6,
        vx: (Math.random() - 0.5) * 2.2,
        vy: 1.8 + Math.random() * 2.6,
        size: Math.random() > 0.5 ? 8 : 6,
        color: colors[i % colors.length],
        life: 1,
        decay: 0.0028 + Math.random() * 0.002
      });
    }

    spawnFireworkBurst(confettiCanvas.width * 0.25, confettiCanvas.height * 0.3, colors);
    spawnFireworkBurst(confettiCanvas.width * 0.75, confettiCanvas.height * 0.28, colors);

    const tick = () => {
      ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      confettiParticles = confettiParticles.filter((p) => p.life > 0.02);

      for (const p of confettiParticles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.045;
        p.life -= p.decay;
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }

      if (confettiParticles.length < 30 && !victoryScreen.hidden) {
        spawnFireworkBurst(
          confettiCanvas.width * (0.2 + Math.random() * 0.6),
          confettiCanvas.height * (0.18 + Math.random() * 0.3),
          colors
        );
      }

      ctx.globalAlpha = 1;
      if (!victoryScreen.hidden) {
        confettiRaf = requestAnimationFrame(tick);
      }
    };

    confettiRaf = requestAnimationFrame(tick);
  }

  function stopVictoryCanvas() {
    if (confettiRaf) {
      cancelAnimationFrame(confettiRaf);
      confettiRaf = null;
    }
    const ctx = confettiCanvas.getContext("2d");
    if (ctx) ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confettiParticles = [];
  }

  function showVictoryScreen() {
    closeCookieModal();
    closePopupStack();
    if (typingTimer) {
      clearTimeout(typingTimer);
      typingTimer = null;
    }

    finalPopups.textContent = String(state.popupsDefeated);
    finalCookies.textContent = String(state.cookiesRejected);
    finalEscapes.textContent = String(state.escapeAttempts);
    finalEmails.textContent = String(state.emailsAvoided);
    finalBot.textContent = `${state.botFrustration}%`;
    finalRage.textContent = `${state.peakRage}%`;

    arcadeApp.hidden = true;
    victoryScreen.hidden = false;
    playSfx("victory");
    startVictoryCanvas();
    window.scrollTo({ top: 0, behavior: "smooth" });
    resetChaosBtn.focus();
  }

  /* =========================================================
     12. Event Wiring
     ========================================================= */
  // Sound ON/OFF (OFF by default)
  soundToggleBtn.addEventListener("click", () => {
    state.soundEnabled = !state.soundEnabled;
    soundToggleBtn.setAttribute("aria-pressed", String(state.soundEnabled));
    soundIcon.textContent = state.soundEnabled ? "🔊" : "🔇";
    soundLabel.textContent = state.soundEnabled ? "SFX: ON" : "SFX: OFF";
    if (state.soundEnabled) playSfx("toggle");
    showToast(state.soundEnabled ? "ARCADE SFX ENABLED." : "ARCADE SFX MUTED.", "warn", "♪");
  });

  // Notification Bell (random prompt toasts)
  navBellBtn.addEventListener("click", () => {
    const msg = RANDOM_TOASTS[state.bellIndex % RANDOM_TOASTS.length];
    state.bellIndex += 1;
    state.bellUnread = Math.max(0, state.bellUnread - 1);
    bellBadge.textContent = String(state.bellUnread || "!");
    increaseRage(6);
    updateUI();
    showToast(msg, "pink", "!");
  });

  // Navbar shortcuts
  navCookieBtn.addEventListener("click", openCookieModal);
  heroCookieBtn.addEventListener("click", openCookieModal);
  navBotBtn.addEventListener("click", openHelpBot);

  // Hero [ START THE CHAOS ]
  startChaosBtn.addEventListener("click", () => {
    state.started = true;
    playSfx("click");
    gameStatusText.textContent = "CHAOS ACTIVATED • GOOD LUCK!";
    pixelWipe.classList.remove("active");
    void pixelWipe.offsetWidth;
    pixelWipe.classList.add("active");
    increaseRage(5);
    updateUI();
    setTimeout(() => {
      document.getElementById("newsletter-card").scrollIntoView({ behavior: "smooth" });
      showToast("WELCOME TO THE POP-UP APOCALYPSE.", "warn", "★");
    }, 180);
  });

  // Newsletter giant button
  keepEmailsBtn.addEventListener("click", () => {
    state.keepClicks += 1;
    state.subscriptionCount += 47;
    increaseRage(14);
    nudge(keepEmailsBtn);
    playSfx("popup");
    updateUI();
    showToast("CONGRATULATIONS! YOU JUST SUBSCRIBED TO 47 MORE EMAILS.", "pink", "+47");
  });

  // 4 confusing checkboxes
  newsletterCheckboxes.forEach((box) => {
    box.addEventListener("change", () => {
      playSfx("toggle");
      increaseRage(5);
      updateUI();
      showToast(box.checked ? box.dataset.checkedMsg : box.dataset.uncheckedMsg, "warn", "?");
    });
  });

  // Tiny functional Unsubscribe link
  unsubscribeBtn.addEventListener("click", handleUnsubscribe);

  // Dashboard collapse toggle
  dashToggleBtn.addEventListener("click", () => {
    const collapsed = dashBody.hidden;
    dashBody.hidden = !collapsed;
    dashToggleBtn.textContent = collapsed ? "_" : "+";
    dashToggleBtn.setAttribute("aria-expanded", String(collapsed));
  });

  // Cookie banner & modal
  bannerOpenCookiesBtn.addEventListener("click", openCookieModal);
  cookiePillBtn.addEventListener("click", openCookieModal);
  bannerMinBtn.addEventListener("click", () => {
    cookieBanner.hidden = true;
    cookiePillBtn.hidden = false;
    updateCookieCounters();
  });
  bannerAcceptBtn.addEventListener("click", () => {
    cookieSwitches.forEach((sw) => { sw.checked = true; });
    saveCookiesAndClose("ALL 5 FAKE COOKIES ACCEPTED! (We're mildly alarmed.)");
  });
  closeCookieModalBtn.addEventListener("click", closeCookieModal);
  cookieModalBackdrop.addEventListener("click", (e) => {
    if (e.target === cookieModalBackdrop) closeCookieModal();
  });

  cookieSwitches.forEach((sw) => {
    sw.addEventListener("change", () => {
      playSfx("toggle");
      updateCookieCounters();
      cookieReaction.hidden = false;
      cookieReaction.textContent = sw.checked ? sw.dataset.onMsg : sw.dataset.offMsg;
      increaseRage(sw.checked ? 4 : 2);
      updateUI();
    });
  });

  cookieAcceptAllBtn.addEventListener("click", () => {
    cookieSwitches.forEach((sw) => { sw.checked = true; });
    cookieReaction.hidden = false;
    cookieReaction.textContent = "All 5 fake cookies enabled! Emotional support maxed out.";
    playSfx("toggle");
    updateCookieCounters();
    showToast("ALL 5 FAKE COOKIES ENABLED.", "warn", "🍪");
  });

  if (cookieRejectAllBtn) {
    cookieRejectAllBtn.addEventListener("click", () => {
      cookieSwitches.forEach((sw) => { sw.checked = false; });
      cookieReaction.hidden = false;
      cookieReaction.textContent = "WOW. TRUST ISSUES DETECTED. (All 5 turned OFF — click SAVE MY CHOICES!)";
      state.cookiesRejected = cookieSwitches.length;
      playSfx("toggle");
      increaseRage(8);
      updateCookieCounters();
      updateUI();
      showToast("WOW. TRUST ISSUES DETECTED.", "pink", "!");
    });
  }

  cookieSaveBtn.addEventListener("click", () => {
    const active = countActiveCookies();
    saveCookiesAndClose(
      active === 0
        ? "SAVED! ALL 5 FAKE COOKIES REJECTED."
        : `SAVED! ${cookieSwitches.length - active} REJECTED, ${active} KEPT.`
    );
  });

  // 3-Stage Nested Popup Events
  alertBackdrop.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const stage = Number(btn.dataset.stage);
    const action = btn.dataset.action;

    if (action === "stay") {
      state.escapeAttempts += 1;
      increaseRage(15);
      popupRoasts[stage - 1].hidden = false;
      popupRoasts[stage - 1].textContent = STAY_RESPONSES[stage];
      nudge(popupStages[stage - 1]);
      playSfx("popup");
      updateUI();
      showToast(STAY_RESPONSES[stage], "pink", "!");
      return;
    }

    if (action === "close") {
      state.escapeAttempts += 1;
      state.popupsDefeated = Math.max(state.popupsDefeated, stage);
      if (stage < 3) {
        updateUI();
        showToast(`STAGE ${stage}/3 CLEARED! WATCH FOR SWAPPED BUTTONS.`, "warn", "»");
        openPopupStage(stage + 1);
      } else {
        state.popupsEscaped = true;
        state.unsubscribed = true;
        state.emailsAvoided += 47;
        closePopupStack();
        updateUI();
        showToast("3-STAGE POP-UP APOCALYPSE DEFEATED!", "good", "✓");

        if (!state.cookiesSaved) {
          showProgressHint("Popups & Unsubscribe cleared! Now save preferences in Cookie Center.", "COOKIE CENTER", openCookieModal);
        } else if (!state.humanRequested) {
          showProgressHint("Popups & Unsubscribe cleared! Ask HELPBOT 3000 to TALK TO A HUMAN.", "OPEN HELPBOT", openHelpBot);
        }
      }
    }
  });

  // HelpBot Events
  minimizeBotBtn.addEventListener("click", minimizeHelpBot);
  helpbotLauncher.addEventListener("click", openHelpBot);

  quickReplyBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (state.botBusy || state.humanRequested) return;
      const topic = btn.dataset.topic;
      const cleanLabel = btn.textContent.replace(/^▸\s*/, "").trim();
      appendChatMessage(cleanLabel, "user", "PLAYER 1");
      playSfx("click");

      setBotBusy(true);
      botTyping.hidden = false;
      state.botFrustration = Math.min(100, state.botFrustration + 20);
      increaseRage(11);
      updateUI();

      const bank = HELPBOT_SCRIPTS[topic];
      const reply = bank[state.botIndex[topic] % bank.length];
      state.botIndex[topic] += 1;

      const delay = 820 + Math.floor(Math.random() * 480);
      typingTimer = setTimeout(() => {
        botTyping.hidden = true;
        appendChatMessage(reply, "bot", "HELPBOT 3000");
        playSfx("toast");
        setBotBusy(false);
        typingTimer = null;
      }, delay);
    });
  });

  talkHumanBtn.addEventListener("click", triggerHumanSupport);

  // Escape key safely dismisses modals (never permanently trapped)
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!cookieModalBackdrop.hidden) closeCookieModal();
    else if (!alertBackdrop.hidden) closePopupStack();
  });

  // Reset entire experience
  function resetChaos() {
    if (typingTimer) {
      clearTimeout(typingTimer);
      typingTimer = null;
    }
    if (victoryTimer) {
      clearTimeout(victoryTimer);
      victoryTimer = null;
    }
    stopVictoryCanvas();

    const keepSound = state.soundEnabled;
    state = createInitialState();
    state.soundEnabled = keepSound;

    victoryScreen.hidden = true;
    arcadeApp.hidden = false;
    gameStatusText.textContent = "WAITING FOR PLAYER 1...";
    bellBadge.textContent = "3";

    // Reset newsletter checkboxes
    const defaults = [true, true, true, false];
    newsletterCheckboxes.forEach((cb, i) => {
      cb.checked = Boolean(defaults[i]);
    });
    progressHintBar.hidden = true;

    // Reset cookies
    cookieSwitches.forEach((sw) => { sw.checked = true; });
    cookieReaction.hidden = true;
    cookieReaction.textContent = "";
    cookieBanner.hidden = false;
    cookiePillBtn.hidden = true;
    cookiePillBtn.classList.remove("cleared");
    closeCookieModal();
    updateCookieCounters();

    // Reset popups
    closePopupStack();

    // Reset HelpBot
    botTyping.hidden = true;
    botQuickReplies.hidden = false;
    quickReplyBtns.forEach((btn) => { btn.disabled = false; });
    talkHumanBtn.textContent = "[ TALK TO A HUMAN ]";
    talkHumanBtn.classList.remove("requested");
    talkHumanBtn.disabled = false;
    botStatusLine.innerHTML = `<span class="online-dot" aria-hidden="true"></span> ONLINE • USELESS`;
    botLauncherBadge.textContent = "1";
    botLauncherBadge.classList.remove("done");
    seedHelpBot();

    if (window.innerWidth <= 900) minimizeHelpBot();
    else openHelpBot();

    toastContainer.innerHTML = "";
    updateUI();
    playSfx("click");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  resetChaosBtn.addEventListener("click", resetChaos);

  /* =========================================================
     13. Initialize
     ========================================================= */
  buildStarfield();
  seedHelpBot();
  updateCookieCounters();
  updateUI();
  if (window.innerWidth <= 900) minimizeHelpBot();
})();
