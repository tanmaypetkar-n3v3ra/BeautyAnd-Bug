(() => {
  "use strict";

  /* =========================================================
     EXTREME RAGEBAIT UPDATE — TURBO COOKIE CHAOS & 30X DODGE
     - Preserves all existing script.js actions & structure
     - MAX_COOKIE_STRUGGLES = 15 (winnable; stops on Save)
     - MAX_DODGES = 30 (viewport-bounded roaming; settles on move 30)
     - Centered non-blocking dodging/chaos taunt banner
     - Safely null-guards removed Reject All / Clear All buttons
     ========================================================= */
  const layer = document.getElementById("chaos-popup-layer");
  const levelChip = document.getElementById("chaos-level-chip");
  const levelText = document.getElementById("chaos-level-text");
  const clearBtn = document.getElementById("chaos-clear-btn"); // removed cleanly
  const centerTaunt = document.getElementById("center-taunt");
  const victoryScreen = document.getElementById("victory-screen");
  const cookieModalBackdrop = document.getElementById("cookie-modal-backdrop");
  const alertBackdrop = document.getElementById("alert-backdrop");
  const resetChaosBtn = document.getElementById("reset-chaos-btn");
  const toastContainer = document.getElementById("toast-container");
  const cookieSwitches = Array.from(document.querySelectorAll(".cookie-switch"));
  const cookieReaction = document.getElementById("cookie-reaction");
  const cookieSaveBtn = document.getElementById("cookie-save-btn");
  const cookieLiveCounter = document.getElementById("cookie-live-counter");

  // Chaos HUD indicators
  const statPopupLevel = document.getElementById("stat-popup-level");
  const statCookieStruggles = document.getElementById("stat-cookie-struggles");
  const statPeaceRemaining = document.getElementById("stat-peace-remaining");

  if (!layer || !levelChip || !levelText) return;

  const MESSAGES = [
    "ARE YOU ABSOLUTELY SURE ABOUT THAT?",
    "YOU CLICKED AGAIN? THAT'S BRAVE.",
    "WE HAVE DETECTED AN EXCESSIVE AMOUNT OF CONFIDENCE.",
    "CLOSING THIS POPUP WILL OPEN ANOTHER POPUP.",
    "CONGRATULATIONS! YOU HAVE UNLOCKED ANOTHER PROBLEM.",
    "YOUR MOUSE IS WORKING OVERTIME.",
    "WE APPRECIATE YOUR PATIENCE. WE WILL NOW TEST IT.",
    "ERROR 404: YOUR PEACE OF MIND NOT FOUND.",
    "WHY ARE YOU STILL HERE?",
    "THE POPUP HAS POPPED ANOTHER POPUP.",
    "FINAL WARNING. JUST KIDDING.",
    "YOU ARE NOW OFFICIALLY PART OF THE POPUP ECOSYSTEM.",
    "THIS BUTTON HAS TRUST ISSUES.",
    "PLEASE WAIT WHILE WE CREATE MORE PROBLEMS.",
    "YOUR ESCAPE REQUEST HAS BEEN FORWARDED TO NOBODY.",
    "OUR SERVERS ENJOY WATCHING YOU SQUINT.",
    "BREAKING: YOUR CALM JUST LEFT THE CHAT.",
    "PLEASE CONFIRM THAT YOU REGRET OPENING THIS TAB."
  ];

  const DODGE_MESSAGES = [
    "TOO SLOW, HUMAN!",
    "YOU ALMOST CAUGHT ME!",
    "30 DODGES AND COUNTING!",
    "YOUR MOUSE NEEDS AN UPGRADE.",
    "THE BUTTON IS RUNNING FOR ITS LIFE.",
    "STOP CHASING ME!",
    "I AM NOT READY TO BE CLICKED.",
    "HAHA! MISSED AGAIN!",
    "TOO SLOW!",
    "YOU ALMOST GOT ME!",
    "NICE TRY, HUMAN.",
    "THE POPUP HAS LEARNED TO RUN.",
    "YOUR MOUSE NEEDS MORE TRAINING.",
    "ESCAPE ATTEMPT DENIED. JUST KIDDING... MAYBE.",
    "DID YOU REALLY THINK I WOULD STAY STILL?",
    "CATCH ME IF YOU CAN."
  ];

  const COOKIE_RESIST_MESSAGES = [
    "NICE TRY. THE COOKIE HAS OTHER PLANS.",
    "DID YOU REALLY THINK THAT WAS EASY?",
    "COOKIE PREFERENCES ARE HAVING AN EXISTENTIAL CRISIS.",
    "YOUR CHOICE HAS BEEN... RECONSIDERED.",
    "THE COOKIE IS NOT READY TO LET YOU GO.",
    "ONE MORE TRY. WE BELIEVE IN YOUR SUFFERING."
  ];

  const HYPER_COOKIE_MESSAGES = [
    "STOP TOUCHING ME!",
    "I HAVE MY OWN OPINIONS.",
    "NICE TRY! NOT TODAY.",
    "THE COOKIE HAS TAKEN CONTROL.",
    "ARE YOU TRYING TO NEGOTIATE WITH A COOKIE?",
    "YOUR MOUSE IS NOT THE BOSS HERE.",
    "TOGGLE.exe HAS STOPPED COOPERATING.",
    "STOP TOUCHING MY COOKIES!",
    "THE COOKIE HAS REJECTED YOUR AUTHORITY.",
    "COOKIE CHAOS ACTIVATED!"
  ];

  const BOT_EXTRA_NOTIFS = [
    "HELPBOT HAS LOST CONFIDENCE IN HUMANITY.",
    "YOUR REQUEST HAS BEEN RECEIVED AND IGNORED.",
    "HAVE YOU TRIED NOT CLICKING?",
    "HUMAN SUPPORT IS CURRENTLY HIDING.",
    "THE BOT IS NOW QUESTIONING ITS EXISTENCE."
  ];

  const BUTTON_QUIPS = {
    "start-chaos-btn": "You asked for chaos. We delivered extra paperwork.",
    "keep-emails-btn": "Bold strategy! Our email cannon just smiled.",
    "unsubscribe-btn": "Nice click. Alerting 4 unnecessary departments.",
    "banner-open-cookies-btn": "Cookie inspector summoned. Good luck with 15 struggles.",
    "banner-accept-btn": "That click echoed through three servers.",
    "cookie-accept-all-btn": "All 5 fake trackers are throwing a tiny party.",
    "cookie-save-btn": "Preferences locked! Chaos terminated.",
    "talk-human-btn": "Human escalation requested. Robots are mildly offended.",
    "nav-bell-btn": "You rang the chaos bell. Chaos answered.",
    "nav-cookie-btn": "Entering the Turbo Cookie Zone.",
    "nav-bot-btn": "Summoning HelpBot from its useless nap."
  };

  const LEVEL_META = [
    { min: 0, maxCap: 0, spawnCount: 0, label: "LVL 00 // CALM" },
    { min: 1, maxCap: 1, spawnCount: 1, label: "LVL 01 // HARMLESS POPUP" },
    { min: 3, maxCap: 2, spawnCount: 1, label: "LVL 02 // TWO OVERLAPPING" },
    { min: 5, maxCap: 3, spawnCount: 2, label: "LVL 03 // CONFUSING DIALOGUES" },
    { min: 7, maxCap: 4, spawnCount: 2, label: "LVL 04 // 30X DODGING MODE" },
    { min: 10, maxCap: 5, spawnCount: 2, label: "LVL 05 // ARCADE WARNINGS" },
    { min: 13, maxCap: 6, spawnCount: 3, label: "LVL 06 // POPUP APOCALYPSE" }
  ];

  const THEMES = ["", "theme-cyan", "theme-purple", "theme-green", "theme-yellow"];

  // Interfering slots right across main interaction zones (below active primary modals)
  const SLOTS = [
    { leftPct: 36, topPct: 48, tilt: -2.0 },
    { leftPct: 24, topPct: 28, tilt: 1.7 },
    { leftPct: 48, topPct: 36, tilt: -1.5 },
    { leftPct: 16, topPct: 60, tilt: 2.2 },
    { leftPct: 54, topPct: 58, tilt: -1.8 },
    { leftPct: 30, topPct: 22, tilt: 1.2 }
  ];

  const MAX_COOKIE_STRUGGLES = 15;
  const MAX_DODGES = 30;

  let clicks = 0;
  let popupCounter = 0;
  let slotCursor = 0;
  let msgCursor = 0;
  let dodgeCursor = 0;
  let cookieStruggles = 0;
  let cookieHoverCount = 0;
  let cookiesLockedStable = false;
  let currentLevel = 0;
  let revengeUsed = false;
  let hyperCursor = 0;
  let tauntTimer = null;
  let tauntHideTimer = null;
  const activeHyperTimers = new Map();
  const activeFlipTimers = new Map();
  const activeRoamingButtons = new Set();

  function computeLevel(count) {
    let lvl = 0;
    for (let i = 1; i < LEVEL_META.length; i += 1) {
      if (count >= LEVEL_META[i].min) lvl = i;
    }
    return lvl;
  }

  function computePeaceRemaining() {
    const drain = currentLevel * 13 + Math.min(22, Math.round(cookieStruggles * 1.5));
    return Math.max(0, 100 - drain);
  }

  function updateLevelUI() {
    currentLevel = computeLevel(clicks);
    document.body.dataset.chaosLevel = String(currentLevel);
    levelChip.dataset.level = String(currentLevel);

    if (statPopupLevel) {
      statPopupLevel.textContent = String(currentLevel).padStart(2, "0");
    }
    if (statCookieStruggles) {
      statCookieStruggles.textContent = `${cookieStruggles}/${MAX_COOKIE_STRUGGLES}`;
    }
    if (statPeaceRemaining) {
      statPeaceRemaining.textContent = `${computePeaceRemaining()}%`;
    }

    if (currentLevel === 0) {
      levelChip.hidden = true;
      return;
    }

    levelText.textContent = `${LEVEL_META[currentLevel].label} (${layer.children.length}/${LEVEL_META[currentLevel].maxCap})`;
    levelChip.hidden = false;
  }

  function nextMessage() {
    const offset = currentLevel >= 4 ? Math.floor(Math.random() * 5) : 0;
    const msg = MESSAGES[(msgCursor + offset) % MESSAGES.length];
    msgCursor += 1;
    return msg;
  }

  function nextDodgeMessage() {
    const msg = DODGE_MESSAGES[dodgeCursor % DODGE_MESSAGES.length];
    dodgeCursor += 1;
    return msg;
  }

  function applyGlitch(el) {
    if (!el || !el.classList) return;
    el.classList.remove("btn-rage-glitch");
    void el.offsetWidth;
    el.classList.add("btn-rage-glitch");
    setTimeout(() => el.classList.remove("btn-rage-glitch"), 260);
  }

  /* Centered non-blocking arcade taunt banner (replaces side dodging comments!) */
  function showCenterTaunt(text, variant = "warn") {
    if (!centerTaunt || (victoryScreen && !victoryScreen.hidden)) return;
    if (tauntTimer) clearTimeout(tauntTimer);
    if (tauntHideTimer) clearTimeout(tauntHideTimer);

    centerTaunt.textContent = text;
    centerTaunt.classList.toggle("taunt-good", variant === "good");
    centerTaunt.classList.remove("leaving", "glitch-pop");
    centerTaunt.hidden = false;
    void centerTaunt.offsetWidth;
    centerTaunt.classList.add("glitch-pop");

    tauntTimer = setTimeout(() => {
      centerTaunt.classList.add("leaving");
      tauntHideTimer = setTimeout(() => {
        centerTaunt.hidden = true;
        centerTaunt.classList.remove("leaving", "glitch-pop");
      }, 200);
    }, 1350);
  }

  function spawnMicroToast(text, variant = "warn") {
    if (!toastContainer) return;
    const toast = document.createElement("div");
    toast.className = `arcade-toast ${variant === "good" ? "toast-good" : "toast-warn"}`;
    const icon = document.createElement("span");
    icon.className = "toast-icon";
    icon.textContent = variant === "good" ? "[✓]" : "[!!]";
    const body = document.createElement("span");
    body.textContent = text;
    toast.appendChild(icon);
    toast.appendChild(body);
    toastContainer.appendChild(toast);
    while (toastContainer.children.length > 5) {
      toastContainer.firstElementChild.remove();
    }
    setTimeout(() => {
      toast.classList.add("leaving");
      setTimeout(() => toast.remove(), 240);
    }, 2800);
  }

  function placePopup(el, slot) {
    const jitterX = Math.random() * 44 - 22;
    const jitterY = Math.random() * 34 - 17;
    const w = Math.min(300, window.innerWidth - 32);

    if (window.innerWidth <= 900) {
      const top = Math.min(window.innerHeight - 210, Math.max(82, 92 + (popupCounter % 4) * 44));
      el.style.left = "12px";
      el.style.top = `${top}px`;
      el.style.setProperty("--tilt", "0deg");
      return;
    }

    const left = Math.max(16, Math.min(window.innerWidth - w - 16, (window.innerWidth * slot.leftPct) / 100 + jitterX));
    const top = Math.max(82, Math.min(window.innerHeight - 205, (window.innerHeight * slot.topPct) / 100 + jitterY));
    el.style.left = `${Math.round(left)}px`;
    el.style.top = `${Math.round(top)}px`;
    el.style.setProperty("--tilt", `${slot.tilt}deg`);
  }

  function shiftPopupOnce(el) {
    if (el.dataset.shifted === "1" || window.innerWidth <= 900) return;
    el.dataset.shifted = "1";
    const dx = Math.random() > 0.5 ? 110 : -110;
    const dy = Math.random() > 0.5 ? 64 : -64;
    const curL = parseFloat(el.style.left) || 120;
    const curT = parseFloat(el.style.top) || 140;
    el.style.left = `${Math.max(16, Math.min(window.innerWidth - 316, curL + dx))}px`;
    el.style.top = `${Math.max(82, Math.min(window.innerHeight - 205, curT + dy))}px`;
    showCenterTaunt(nextDodgeMessage());
  }

  function cleanupRoamingButton(btn) {
    if (!btn) return;
    activeRoamingButtons.delete(btn);
    if (btn.parentNode === document.body) {
      btn.remove();
    }
  }

  function cleanupAllRoamingButtons() {
    activeRoamingButtons.forEach((btn) => {
      if (btn.parentNode === document.body) btn.remove();
    });
    activeRoamingButtons.clear();
  }

  function removePopup(el, fromUserClose = false) {
    if (!el || !el.parentNode) return;
    if (el._roamBtn) {
      cleanupRoamingButton(el._roamBtn);
      el._roamBtn = null;
    }
    el.classList.add("leaving");
    setTimeout(() => {
      el.remove();
      updateLevelUI();
    }, 180);

    // One-time cheeky revenge popup at Level 3+ (never infinite!)
    if (fromUserClose && currentLevel >= 3 && !revengeUsed && (!victoryScreen || victoryScreen.hidden)) {
      revengeUsed = true;
      setTimeout(() => {
        if (!victoryScreen || victoryScreen.hidden) {
          spawnChaosPopup(
            "THE POPUP HAS POPPED ANOTHER POPUP.",
            "One free revenge popup! Close it cleanly — we won't loop forever."
          );
        }
      }, 220);
    }
  }

  function enforceCap() {
    const cap = Math.max(1, LEVEL_META[currentLevel].maxCap || 1);
    while (layer.children.length >= cap) {
      const oldest = layer.firstElementChild;
      if (oldest && oldest._roamBtn) {
        cleanupRoamingButton(oldest._roamBtn);
        oldest._roamBtn = null;
      }
      if (oldest) oldest.remove();
    }
  }

  function spawnChaosPopup(customMsg, customSub) {
    if (victoryScreen && !victoryScreen.hidden) return;
    if ((cookieModalBackdrop && !cookieModalBackdrop.hidden) || (alertBackdrop && !alertBackdrop.hidden)) {
      if (customMsg) spawnMicroToast(customMsg);
      return;
    }

    enforceCap();
    popupCounter += 1;

    const popup = document.createElement("div");
    const theme = THEMES[popupCounter % THEMES.length];
    popup.className = `chaos-popup ${theme}`.trim();
    popup.setAttribute("role", "dialog");
    popup.setAttribute("aria-label", `Arcade warning popup ${popupCounter}`);

    const bar = document.createElement("div");
    bar.className = "chaos-popup-bar";

    const title = document.createElement("span");
    title.textContent = currentLevel >= 6
      ? `LVL 06 // APOCALYPSE #${popupCounter}`
      : `LVL ${String(currentLevel).padStart(2, "0")} // WARN #${popupCounter}`;

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "stealth-close-btn";
    closeBtn.setAttribute("aria-label", "Close popup");
    closeBtn.title = "Close popup";
    const glyph = document.createElement("span");
    glyph.className = "stealth-close-glyph";
    glyph.setAttribute("aria-hidden", "true");
    glyph.textContent = "×";
    closeBtn.appendChild(glyph);
    closeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      removePopup(popup, true);
    });

    bar.appendChild(title);
    bar.appendChild(closeBtn);

    const body = document.createElement("div");
    body.className = "chaos-popup-body";

    const msg = document.createElement("p");
    msg.className = "chaos-popup-msg";
    msg.textContent = customMsg || nextMessage();

    const sub = document.createElement("p");
    sub.className = "chaos-popup-sub";
    sub.textContent = customSub || `Click #${clicks} • Tiny × is hiding in the top-right corner.`;

    const footer = document.createElement("div");
    footer.className = "chaos-popup-footer";

    const okBtn = document.createElement("button");
    okBtn.type = "button";
    okBtn.className = "chaos-popup-ok";
    const baseOkLabel = currentLevel >= 5 ? "I REGRET EVERYTHING" : "OK, FINE";
    okBtn.textContent = `${baseOkLabel} (0/${MAX_DODGES})`;

    // 30X MORE MOVABLE: roams freely across the visible viewport up to 30 moves!
    let btnDodges = 0;
    const dockBackInPopup = () => {
      okBtn.classList.remove("roaming");
      okBtn.style.left = "";
      okBtn.style.top = "";
      okBtn.style.transform = "";
      okBtn.style.removeProperty("--dodge-dur");
      if (footer && okBtn.parentNode !== footer) {
        footer.insertBefore(okBtn, footer.firstChild);
      }
      activeRoamingButtons.delete(okBtn);
      popup._roamBtn = null;
    };

    okBtn.addEventListener("mouseenter", () => {
      if (btnDodges >= MAX_DODGES || window.innerWidth <= 900) return;
      btnDodges += 1;

      if (btnDodges === MAX_DODGES) {
        dockBackInPopup();
        okBtn.classList.add("settled");
        okBtn.textContent = `${baseOkLabel} ✓`;
        const finalMsg = "30 MOVES COMPLETE. YOU HAVE EARNED THIS CLICK.";
        sub.textContent = finalMsg;
        showCenterTaunt(finalMsg, "good");
        return;
      }

      // First dodge promotes button to viewport-bounded fixed roaming so it can leap wildly!
      if (!okBtn.classList.contains("roaming")) {
        const rect = okBtn.getBoundingClientRect();
        document.body.appendChild(okBtn);
        okBtn.classList.add("roaming");
        okBtn.style.left = `${Math.round(rect.left)}px`;
        okBtn.style.top = `${Math.round(rect.top)}px`;
        activeRoamingButtons.add(okBtn);
        popup._roamBtn = okBtn;
      }

      // Escalating speed: 1-10 fast, 11-20 wild cross-screen, 21-29 turbo chaos
      let dur = "160ms";
      if (btnDodges >= 21) dur = "68ms";
      else if (btnDodges >= 11) dur = "105ms";
      okBtn.style.setProperty("--dodge-dur", dur);

      const bw = Math.max(150, okBtn.offsetWidth || 180);
      const bh = Math.max(38, okBtn.offsetHeight || 40);
      const pad = 20;
      const maxX = Math.max(pad, window.innerWidth - bw - pad);
      const maxY = Math.max(82, window.innerHeight - bh - pad);

      // Jump far away from current spot on every move (never offscreen!)
      const curX = parseFloat(okBtn.style.left) || window.innerWidth / 2;
      const curY = parseFloat(okBtn.style.top) || window.innerHeight / 2;
      let nx = pad + Math.random() * (maxX - pad);
      let ny = 82 + Math.random() * (maxY - 82);
      if (Math.hypot(nx - curX, ny - curY) < Math.min(240, window.innerWidth * 0.28)) {
        nx = curX < window.innerWidth / 2 ? maxX - Math.random() * 140 : pad + Math.random() * 140;
        ny = curY < window.innerHeight / 2 ? maxY - Math.random() * 120 : 90 + Math.random() * 120;
      }

      okBtn.style.left = `${Math.round(Math.max(pad, Math.min(maxX, nx)))}px`;
      okBtn.style.top = `${Math.round(Math.max(82, Math.min(maxY, ny)))}px`;
      okBtn.textContent = `${baseOkLabel} (${btnDodges}/${MAX_DODGES})`;

      const taunt = nextDodgeMessage();
      sub.textContent = `Move ${btnDodges}/${MAX_DODGES} — catch it if you can!`;
      showCenterTaunt(`${taunt} (${btnDodges}/${MAX_DODGES})`);
    });

    okBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      cleanupRoamingButton(okBtn);
      removePopup(popup, true);
    });

    // At Level 4+, alternating popups also shift position once when approached
    if (currentLevel >= 4 && popupCounter % 2 === 0) {
      popup.addEventListener("mouseenter", () => shiftPopupOnce(popup), { once: true });
    }

    const tag = document.createElement("span");
    tag.className = "chaos-popup-tag";
    tag.textContent = "ESC or ×";

    footer.appendChild(okBtn);
    footer.appendChild(tag);

    body.appendChild(msg);
    body.appendChild(sub);
    body.appendChild(footer);

    popup.appendChild(bar);
    popup.appendChild(body);
    placePopup(popup, SLOTS[slotCursor % SLOTS.length]);
    slotCursor += 1;

    layer.appendChild(popup);
    updateLevelUI();
  }

  /* =========================================================
     TURBO Cookie Toggle Chaos (15 struggles max — winnable!)
     ========================================================= */
  function stopHyperRow(row) {
    if (!row) return;
    row.classList.remove("hyperactive", "flip-rev");
    const timer = activeHyperTimers.get(row);
    if (timer) {
      clearTimeout(timer);
      activeHyperTimers.delete(row);
    }
    const flipTimer = activeFlipTimers.get(row);
    if (flipTimer) {
      clearInterval(flipTimer);
      activeFlipTimers.delete(row);
    }
  }

  function stopAllHyperRows() {
    activeHyperTimers.forEach((timer, row) => {
      clearTimeout(timer);
      row.classList.remove("hyperactive", "flip-rev");
    });
    activeHyperTimers.clear();
    activeFlipTimers.forEach((timer) => clearInterval(timer));
    activeFlipTimers.clear();
  }

  function attachCookieChaos() {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    cookieSwitches.forEach((sw) => {
      const row = sw.closest(".cookie-toggle-row");

      // Trigger turbo oscillation + random visual reversal strictly on hover
      if (row) {
        row.addEventListener("mouseenter", () => {
          if (cookiesLockedStable || prefersReduced || cookieStruggles >= MAX_COOKIE_STRUGGLES) return;
          cookieHoverCount += 1;
          const speedMs = Math.max(46, 220 - Math.min(174, cookieHoverCount * 22));
          row.style.setProperty("--hyper-dur", `${speedMs}ms`);
          stopHyperRow(row);
          row.classList.add("hyperactive");

          const msg = HYPER_COOKIE_MESSAGES[hyperCursor % HYPER_COOKIE_MESSAGES.length];
          hyperCursor += 1;
          if (cookieReaction) {
            cookieReaction.hidden = false;
            cookieReaction.textContent = `${msg} (${cookieStruggles}/${MAX_COOKIE_STRUGGLES} struggles • ${speedMs}ms)`;
          }
          showCenterTaunt(msg);

          // Randomly flip the visual switch direction while hovering
          const flipInterval = setInterval(() => {
            if (cookiesLockedStable) {
              stopHyperRow(row);
              return;
            }
            if (Math.random() > 0.35) row.classList.toggle("flip-rev");
          }, Math.max(110, speedMs * 2));
          activeFlipTimers.set(row, flipInterval);

          const stopTimer = setTimeout(() => stopHyperRow(row), 1500);
          activeHyperTimers.set(row, stopTimer);
        });

        row.addEventListener("mouseleave", () => stopHyperRow(row));
      }

      sw.addEventListener("change", (e) => {
        stopHyperRow(row);
        if (cookiesLockedStable) return;

        if (!sw.checked && cookieStruggles < MAX_COOKIE_STRUGGLES) {
          e.stopImmediatePropagation();
          cookieStruggles += 1;
          if (row) {
            row.classList.remove("resisting");
            void row.offsetWidth;
            row.classList.add("resisting");
          }

          const roast = COOKIE_RESIST_MESSAGES[(cookieStruggles - 1) % COOKIE_RESIST_MESSAGES.length];
          if (cookieReaction) {
            cookieReaction.hidden = false;
            cookieReaction.textContent = `${roast} (Struggle ${cookieStruggles}/${MAX_COOKIE_STRUGGLES})`;
          }
          showCenterTaunt(`${roast} (${cookieStruggles}/${MAX_COOKIE_STRUGGLES})`);
          updateLevelUI();

          setTimeout(() => {
            if (cookiesLockedStable) return;
            sw.checked = true;
            if (cookieLiveCounter) {
              const active = cookieSwitches.filter((x) => x.checked).length;
              cookieLiveCounter.textContent = `${active} / ${cookieSwitches.length}`;
            }
          }, 220);
          return;
        }

        if (!sw.checked && cookieStruggles >= MAX_COOKIE_STRUGGLES) {
          stopAllHyperRows();
          cookieSwitches.forEach((item) => {
            const itemRow = item.closest(".cookie-toggle-row");
            if (itemRow) itemRow.classList.add("unlocked");
          });
          if (cookieReaction) {
            cookieReaction.hidden = false;
            cookieReaction.textContent = "15/15 STRUGGLES COMPLETE! Toggles surrendered — set your choices and hit SAVE MY CHOICES!";
          }
          showCenterTaunt("COOKIES SURRENDERED! SAVE NOW.", "good");
        }
      }, true);
    });

    if (cookieSaveBtn) {
      cookieSaveBtn.addEventListener("click", () => {
        stopAllHyperRows();
        cookiesLockedStable = true;
        showCenterTaunt("COOKIE PREFERENCES SAVED!", "good");
        updateLevelUI();
      });
    }
  }

  function clearAllChaosPopups() {
    cleanupAllRoamingButtons();
    layer.innerHTML = "";
    updateLevelUI();
  }

  function resetChaosEngine() {
    stopAllHyperRows();
    cleanupAllRoamingButtons();
    if (tauntTimer) clearTimeout(tauntTimer);
    if (tauntHideTimer) clearTimeout(tauntHideTimer);
    if (centerTaunt) centerTaunt.hidden = true;

    clicks = 0;
    popupCounter = 0;
    slotCursor = 0;
    currentLevel = 0;
    cookieStruggles = 0;
    cookieHoverCount = 0;
    cookiesLockedStable = false;
    revengeUsed = false;
    hyperCursor = 0;
    cookieSwitches.forEach((item) => {
      const row = item.closest(".cookie-toggle-row");
      if (row) row.classList.remove("resisting", "unlocked", "hyperactive", "flip-rev");
    });
    clearAllChaosPopups();
  }

  /* Passive click observer — never replaces original button handlers */
  document.addEventListener("click", (e) => {
    const target = e.target.closest("button, a.nav-link");
    if (!target) return;

    if (
      target.id === "sound-toggle-btn" ||
      target.id === "reset-chaos-btn" ||
      target.id === "chaos-clear-btn" ||
      target.id === "dash-toggle-btn" ||
      target.classList.contains("roaming") ||
      target.closest("#chaos-popup-layer") ||
      target.closest("#chaos-level-chip") ||
      target.closest("#victory-screen")
    ) {
      return;
    }

    if (victoryScreen && !victoryScreen.hidden) return;

    clicks += 1;
    updateLevelUI();
    applyGlitch(target);

    if (target.closest("#helpbot-panel") && clicks % 2 === 0) {
      showCenterTaunt(BOT_EXTRA_NOTIFS[clicks % BOT_EXTRA_NOTIFS.length]);
    }

    const quip = BUTTON_QUIPS[target.id];
    const desired = Math.min(LEVEL_META[currentLevel].spawnCount || 1, 2);

    if ((cookieModalBackdrop && !cookieModalBackdrop.hidden) || (alertBackdrop && !alertBackdrop.hidden)) {
      if (clicks % 2 === 0) showCenterTaunt(nextMessage());
      return;
    }

    spawnChaosPopup(nextMessage(), quip);

    if (desired >= 2 && layer.children.length < LEVEL_META[currentLevel].maxCap) {
      setTimeout(() => {
        if ((!victoryScreen || victoryScreen.hidden) && (!cookieModalBackdrop || cookieModalBackdrop.hidden) && (!alertBackdrop || alertBackdrop.hidden)) {
          spawnChaosPopup(nextMessage());
        }
      }, 150);
    }

    if (currentLevel >= 5 && clicks % 2 === 1) {
      showCenterTaunt(BOT_EXTRA_NOTIFS[clicks % BOT_EXTRA_NOTIFS.length]);
    }
  });

  if (clearBtn) {
    clearBtn.addEventListener("click", clearAllChaosPopups);
  }

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if ((cookieModalBackdrop && !cookieModalBackdrop.hidden) || (alertBackdrop && !alertBackdrop.hidden)) {
      return;
    }
    const last = layer.lastElementChild;
    if (last) removePopup(last, false);
  });

  if (victoryScreen && window.MutationObserver) {
    new MutationObserver(() => {
      if (!victoryScreen.hidden) {
        clearAllChaosPopups();
        if (centerTaunt) centerTaunt.hidden = true;
      }
    }).observe(victoryScreen, { attributes: true, attributeFilter: ["hidden"] });
  }

  if (resetChaosBtn) {
    resetChaosBtn.addEventListener("click", resetChaosEngine);
  }

  attachCookieChaos();
  updateLevelUI();
})();
