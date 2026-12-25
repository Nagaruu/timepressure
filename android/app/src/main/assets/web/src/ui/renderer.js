/**
 * UI Renderer — Warm, Approachable Edition ("Time Pressure")
 * - Warm Daylight (default) & Cozy Dusk (dark) themes with phase-based ambient moods
 * - Crisp SVG vector icons for Bomb, Star, Diamond, Fire, and Checkmark
 * - Optimized photographic avatars for Dog, Cat, Lion, Mouse
 * - Scrollable Help Modal, Pause Overlay, and Skip-after-1.5s Rule Intro
 * - Zero heavy overhead during gameplay for instant touch response
 */
(function (global) {
  const { t } = global.PressGame;

  const VECTOR_ICONS = {
    bomb: `
      <svg class="stim-svg stim-bomb-svg" viewBox="0 0 64 64" fill="none" aria-label="Bomb">
        <path d="M37 18C39 12 45 10 50 13" stroke="#78716c" stroke-width="3" stroke-linecap="round"/>
        <path d="M52 6L53.5 11L58.5 12.5L53.5 14L52 19L50.5 14L45.5 12.5L50.5 11L52 6Z" fill="#f59e0b"/>
        <rect x="27" y="16" width="10" height="6" rx="1.5" fill="#71717a" stroke="#f8fafc" stroke-width="2"/>
        <circle cx="32" cy="38" r="18" fill="#18181b" stroke="#ef4444" stroke-width="3"/>
        <path d="M22 31A12 12 0 0 1 30 25" stroke="#f8fafc" stroke-width="2.8" stroke-linecap="round"/>
        <circle cx="32" cy="38" r="5" fill="#ef4444"/>
      </svg>
    `,
    star: `
      <svg class="stim-svg stim-unit-svg" viewBox="0 0 48 48" fill="none" aria-label="Star">
        <polygon points="24,4 29.8,16.6 43.6,18.3 33.4,27.8 36.1,41.4 24,34.7 11.9,41.4 14.6,27.8 4.4,18.3 18.2,16.6" fill="#f59e0b" stroke="#fde047" stroke-width="2.2" stroke-linejoin="round"/>
        <polygon points="24,11 27.4,18.6 35.5,19.6 29.5,25.2 31.1,33.2 24,29.2 16.9,33.2 18.5,25.2 12.5,19.6 20.6,18.6" fill="#fef08a" opacity="0.5"/>
      </svg>
    `,
    gem: `
      <svg class="stim-svg stim-unit-svg" viewBox="0 0 48 48" fill="none" aria-label="Diamond">
        <polygon points="14,8 34,8 44,20 24,42 4,20" fill="#0284c7" stroke="#7dd3fc" stroke-width="2.4" stroke-linejoin="round"/>
        <polygon points="14,8 34,8 30,20 18,20" fill="#7dd3fc" opacity="0.65"/>
        <polygon points="18,20 30,20 24,42" fill="#38bdf8" opacity="0.75"/>
        <line x1="4" y1="20" x2="44" y2="20" stroke="#bae6fd" stroke-width="2"/>
      </svg>
    `,
    fire: `
      <svg class="stim-svg stim-unit-svg" viewBox="0 0 48 48" fill="none" aria-label="Fire">
        <path d="M25 4C25 4 39 14 39 27C39 36.4 32.3 43 24 43C15.7 43 9 36.4 9 27C9 20.5 13.2 14.8 16.5 12C16.5 12 15.8 17.5 19.5 19C18 12.5 25 4 25 4Z" fill="#ef4444" stroke="#fca5a5" stroke-width="2" stroke-linejoin="round"/>
        <path d="M24 21C24 21 31 26 31 32.5C31 37.2 27.9 40.5 24 40.5C20.1 40.5 17 37.2 17 32.5C17 28.8 20.2 24.5 24 21Z" fill="#facc15"/>
      </svg>
    `,
    check: `
      <svg class="btn-check-svg" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="M7 16.5L13.2 22.5L25 10.5" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    `
  };

  const REAL_ANIMAL_IMAGES = {
    dog: "assets/dog.jpg",
    cat: "assets/cat.jpg",
    lion: "assets/lion.jpg",
    mouse: "assets/mouse.jpg"
  };

  const THEME_STORAGE_KEY = "time-pressure-theme";

  const HOME_ICON = `
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5.5 9.5V21h13V9.5" />
      <path d="M9.5 21v-6h5v6" />
    </svg>
  `;

  const UPDATE_ICON = `
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 3v12" />
      <path d="m7 10 5 5 5-5" />
      <path d="M3 21h18" />
    </svg>
  `;

  const PAUSE_ICON = `
    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
      <rect x="6" y="5" width="4" height="14" rx="1.5" />
      <rect x="14" y="5" width="4" height="14" rx="1.5" />
    </svg>
  `;

  const CLOSE_ICON = `
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  `;

  function getSoundIcon(enabled) {
    return enabled
      ? `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5zm4.5 7c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>`
      : `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73 4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg>`;
  }

  function getThemeIcon(theme) {
    return theme === "light"
      ? `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>`
      : `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.66 6.34l1.41-1.41"/></svg>`;
  }

  function renderAmbientBackground() {
    return `
      <div class="ambient-bg-layer" aria-hidden="true">
        <div class="ambient-orb orb-1"></div>
        <div class="ambient-orb orb-2"></div>
        <div class="ambient-orb orb-3"></div>
        <div class="ambient-dots"></div>
      </div>
    `;
  }

  function renderStimulusVisual(stimKey) {
    if (REAL_ANIMAL_IMAGES[stimKey]) {
      return `
        <div class="stim-photo-frame">
          <img class="stim-photo-img" src="${REAL_ANIMAL_IMAGES[stimKey]}" alt="${stimKey}" decoding="async" />
        </div>
      `;
    }
    if (stimKey === "bomb") return VECTOR_ICONS.bomb;

    const match = stimKey.match(/^(stars|gems|fire)(\d+)$/);
    if (match) {
      const family = match[1];
      const count = parseInt(match[2], 10);
      const unitSvg =
        family === "stars"
          ? VECTOR_ICONS.star
          : family === "gems"
            ? VECTOR_ICONS.gem
            : VECTOR_ICONS.fire;
      return `<div class="stim-multi-group">${unitSvg.repeat(count)}</div>`;
    }

    return "";
  }

  class UIRenderer {
    constructor(rootElement, controller) {
      this.root = rootElement;
      this.controller = controller;
      this.lastScreen = null;
      this.lastRoundIndex = null;
      this.renderedPressCount = 0;
      this.perimeterStrokeEl = null;
      this.trayEl = null;
      this.screenEl = null;
      this.buttonGridEl = null;
      this.buttonArenaEl = null;
      this.promptTextEl = null;
      this.roundPillTextEl = null;
      this.roundPillBestEl = null;
      this.progressFillEl = null;
      this.stimuliRowEl = null;
      this.ruleCountdownEl = null;
      this.ruleSkipBtnEl = null;
      this._currentUrgency = null;

      if (typeof Image !== "undefined") {
        Object.values(REAL_ANIMAL_IMAGES).forEach((src) => {
          const img = new Image();
          img.src = src;
        });
      }

      this.helpOpen = false;
      this.theme = this._getInitialTheme();
      this._applyTheme(this.theme);

      this._bindGlobalEvents();
    }

    _getInitialTheme() {
      const current = document.documentElement.getAttribute("data-theme");
      if (current === "light" || current === "dark") return current;
      try {
        const saved = localStorage.getItem(THEME_STORAGE_KEY);
        if (saved === "light" || saved === "dark") return saved;
      } catch (_error) {}
      return "light";
    }

    _applyTheme(theme) {
      this.theme = theme;
      document.documentElement.setAttribute("data-theme", theme);
      document.documentElement.style.colorScheme = theme;

      const metaTheme = document.querySelector?.('meta[name="theme-color"]');
      if (metaTheme) {
        metaTheme.setAttribute("content", theme === "dark" ? "#171a26" : "#fff8f0");
      }

      if (global.AndroidBridge && typeof global.AndroidBridge.setTheme === "function") {
        try {
          global.AndroidBridge.setTheme(theme);
        } catch (_error) {}
      }
    }

    _toggleTheme() {
      const nextTheme = this.theme === "light" ? "dark" : "light";
      this._applyTheme(nextTheme);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
      } catch (_error) {}

      const lang = this.controller.config.lang;
      const themeBtn = this.root.querySelector('[data-action="toggle-theme"]');
      if (themeBtn) {
        const label = t(lang, nextTheme === "light" ? "themeToggleToDark" : "themeToggleToLight");
        themeBtn.setAttribute("aria-label", label);
        themeBtn.setAttribute("title", label);
        themeBtn.innerHTML = getThemeIcon(nextTheme);
      }
    }

    _toggleSound() {
      if (!this.controller.sound) return;
      const enabled = this.controller.sound.toggle();
      const lang = this.controller.config.lang;
      this.root.querySelectorAll('[data-action="toggle-sound"]').forEach((btn) => {
        btn.classList.toggle("muted", !enabled);
        const label = t(lang, enabled ? "soundOnLabel" : "soundOffLabel");
        btn.setAttribute("aria-label", label);
        btn.setAttribute("title", label);
        btn.innerHTML = getSoundIcon(enabled);
      });
    }

    _bindGlobalEvents() {
      window.addEventListener("keydown", (e) => {
        if (e.repeat) return;
        const { state } = this.controller;

        if (e.key === "Escape") {
          if (this.helpOpen) {
            e.preventDefault();
            this._closeHelpModal();
            return;
          }
          const confirmOverlay = this.root.querySelector(".home-confirm-overlay");
          if (confirmOverlay) {
            e.preventDefault();
            confirmOverlay.remove();
            this.controller.resumeRound();
            return;
          }
          if (state.isPaused && state.pauseReason === "background") {
            e.preventDefault();
            this.controller.resumeRound();
            return;
          }
          if (state.screen === "playing" || state.screen === "rule_intro") {
            e.preventDefault();
            this._showHomeConfirm();
            return;
          }
        }

        if (
          state.screen === "rule_intro" &&
          !state.isPaused &&
          (e.key === "Enter" || e.key === " ")
        ) {
          if (this.controller.skipRuleIntro()) {
            e.preventDefault();
          }
          return;
        }

        if (
          state.screen === "playing" &&
          state.currentRound &&
          !state.roundClearedWait &&
          !state.isPaused
        ) {
          const buttons = state.currentRound.buttons || [];
          const num = parseInt(e.key, 10);
          if (num >= 1 && num <= buttons.length) {
            e.preventDefault();
            const color = buttons[num - 1];
            const btn = this.root.querySelector(`.game-btn[data-color="${color}"]`);
            this._showPressedButtonImage(btn);
            this.controller.handleButtonPress(color);
          }
        }
      });

      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          this.controller.handleAppPause();
        }
      });

      this.root.addEventListener("click", (event) => {
        const homeBtn = event.target.closest?.('[data-action="return-home"]');
        if (homeBtn) {
          event.preventDefault();
          event.stopPropagation();
          this._requestHome();
          return;
        }

        const soundBtn = event.target.closest?.('[data-action="toggle-sound"]');
        if (soundBtn) {
          event.preventDefault();
          event.stopPropagation();
          this._toggleSound();
        }
      });
    }

    handleAndroidBack() {
      if (this.helpOpen) {
        this._closeHelpModal();
        return "handled";
      }
      const confirmOverlay = this.root.querySelector(".home-confirm-overlay");
      if (confirmOverlay) {
        confirmOverlay.remove();
        this.controller.resumeRound();
        return "handled";
      }
      const { state } = this.controller;
      if (state.isPaused && state.pauseReason === "background") {
        this.controller.resumeRound();
        return "handled";
      }
      if (state.screen === "playing" || state.screen === "rule_intro") {
        this._showHomeConfirm();
        return "handled";
      }
      if (state.screen === "summary") {
        this.controller.returnToStart();
        return "handled";
      }
      return "exit";
    }

    _showPressedButtonImage(btn) {
      if (!btn) return;
      btn.classList.add("is-pressed-img");
      if (btn._pressTimer) clearTimeout(btn._pressTimer);
      btn._pressTimer = setTimeout(() => {
        btn.classList.remove("is-pressed-img");
      }, 120);
    }

    updateTimer({ remainingSec, progressRatio, canSkipRule }) {
      if (this.perimeterStrokeEl) {
        const clamped = Math.max(0, Math.min(1, progressRatio));
        const offset = 1000 * (1 - clamped);
        this.perimeterStrokeEl.style.strokeDashoffset = `${offset}`;

        if (this.controller.state.screen !== "rule_intro") {
          let nextUrgency = "normal";
          if (clamped <= 0.28) nextUrgency = "critical";
          else if (clamped <= 0.55) nextUrgency = "warning";

          if (nextUrgency !== this._currentUrgency) {
            this._currentUrgency = nextUrgency;
            this.perimeterStrokeEl.setAttribute("data-urgency", nextUrgency);
          }
        }
      }

      if (this.controller.state.screen === "rule_intro") {
        if (this.ruleCountdownEl && typeof remainingSec === "number") {
          const sec = Math.max(0, Math.ceil(remainingSec));
          this.ruleCountdownEl.textContent = `${sec}s`;
        }
        if (this.ruleSkipBtnEl && canSkipRule) {
          this.ruleSkipBtnEl.classList.add("is-ready");
        }
      }
    }

    render(state, config) {
      const lang = config.lang;

      if (state.screen === "start") {
        this._renderStartScreen(lang);
      } else if (state.screen === "rule_intro") {
        this._renderRuleIntroScreen(state, lang);
      } else if (state.screen === "playing") {
        this._renderPlayingScreen(state, lang);
      } else if (state.screen === "summary") {
        this._renderSummaryScreen(state, lang);
      }

      this._syncPauseOverlay(state, lang);

      this.lastScreen = state.screen;
      this.lastRoundIndex = state.roundIndex;
    }

    _syncPauseOverlay(state, lang) {
      const existing = this.root.querySelector(".pause-overlay");
      const shouldShow =
        state.isPaused &&
        state.pauseReason === "background" &&
        (state.screen === "playing" || state.screen === "rule_intro");

      if (!shouldShow) {
        if (existing) existing.remove();
        return;
      }

      if (existing) return;

      const overlay = document.createElement("div");
      overlay.className = "pause-overlay";
      overlay.innerHTML = `
        <div class="pause-card" role="dialog" aria-modal="true" aria-labelledby="pause-title">
          <div class="pause-icon">${PAUSE_ICON}</div>
          <h2 class="home-confirm-title" id="pause-title">${t(lang, "pausedTitle")}</h2>
          <p class="home-confirm-message">${t(lang, "pausedMessage")}</p>
          <div class="home-confirm-actions">
            <button type="button" class="home-confirm-btn stay" data-action="pause-home">${t(lang, "homeBtn")}</button>
            <button type="button" class="home-confirm-btn leave" data-action="pause-resume">${t(lang, "resumeBtn")}</button>
          </div>
        </div>
      `;

      overlay.querySelector('[data-action="pause-resume"]').addEventListener("click", () => {
        this.controller.resumeRound();
      });
      overlay.querySelector('[data-action="pause-home"]').addEventListener("click", () => {
        overlay.remove();
        this.controller.returnToStart();
      });

      this.root.appendChild(overlay);
    }

    _requestHome() {
      const screen = this.controller.state.screen;
      if (screen === "playing" || screen === "rule_intro") {
        this._showHomeConfirm();
        return;
      }
      this.controller.returnToStart();
    }

    _showHomeConfirm() {
      if (this.root.querySelector(".home-confirm-overlay")) return;

      const existingPause = this.root.querySelector(".pause-overlay");
      if (existingPause) existingPause.remove();

      const lang = this.controller.config.lang;
      this.controller.pauseRound("home_confirm");

      const overlay = document.createElement("div");
      overlay.className = "home-confirm-overlay";
      overlay.innerHTML = `
        <div class="home-confirm-card" role="dialog" aria-modal="true" aria-labelledby="home-confirm-title">
          <div class="home-confirm-icon">${HOME_ICON}</div>
          <h2 class="home-confirm-title" id="home-confirm-title">${t(lang, "homeConfirmTitle")}</h2>
          <p class="home-confirm-message">${t(lang, "homeConfirmMessage")}</p>
          <div class="home-confirm-actions">
            <button type="button" class="home-confirm-btn stay" data-action="cancel-home">
              ${t(lang, "homeConfirmStay")}
            </button>
            <button type="button" class="home-confirm-btn leave" data-action="confirm-home">
              ${t(lang, "homeConfirmLeave")}
            </button>
          </div>
        </div>
      `;

      const close = (leave) => {
        overlay.remove();
        if (leave) {
          this.controller.returnToStart();
        } else {
          this.controller.resumeRound();
        }
      };

      overlay.querySelector('[data-action="cancel-home"]').addEventListener("click", () => {
        close(false);
      });
      overlay.querySelector('[data-action="confirm-home"]').addEventListener("click", () => {
        close(true);
      });
      overlay.addEventListener("click", (event) => {
        if (event.target === overlay) close(false);
      });

      this.root.appendChild(overlay);
    }

    _openHelpModal(lang) {
      if (this.root.querySelector(".help-modal-overlay")) return;
      this.helpOpen = true;

      const groups = t(lang, "helpGroups");
      let bodyHtml = "";
      if (Array.isArray(groups) && groups.length > 0) {
        bodyHtml = groups
          .map(
            (group) => `
              <section class="help-group-block">
                <h3 class="help-group-title">${group.title}</h3>
                <ul class="help-tooltip-list">
                  ${group.items.map((item) => `<li>${item}</li>`).join("")}
                </ul>
              </section>
            `
          )
          .join("");
      } else {
        const items = t(lang, "helpTooltipItems")
          .map((item) => `<li>${item}</li>`)
          .join("");
        bodyHtml = `<ul class="help-tooltip-list">${items}</ul>`;
      }

      const overlay = document.createElement("div");
      overlay.className = "help-modal-overlay";
      overlay.innerHTML = `
        <div class="help-modal-card" role="dialog" aria-modal="true" aria-labelledby="help-modal-title">
          <div class="help-modal-header">
            <h2 class="help-modal-title" id="help-modal-title">${t(lang, "helpTooltipTitle")}</h2>
            <button type="button" class="circle-icon-btn" data-action="close-help" aria-label="${t(lang, "closeBtn")}">${CLOSE_ICON}</button>
          </div>
          <div class="help-modal-body">${bodyHtml}</div>
          <div class="help-modal-footer">
            <button type="button" class="primary-cta-btn" data-action="close-help">${t(lang, "closeBtn")}</button>
          </div>
        </div>
      `;

      overlay.querySelectorAll('[data-action="close-help"]').forEach((btn) => {
        btn.addEventListener("click", () => this._closeHelpModal());
      });
      overlay.addEventListener("click", (event) => {
        if (event.target === overlay) this._closeHelpModal();
      });

      this.root.appendChild(overlay);
    }

    _closeHelpModal() {
      this.helpOpen = false;
      const overlay = this.root.querySelector(".help-modal-overlay");
      if (overlay) overlay.remove();
    }

    _renderStartScreen(lang) {
      const soundEnabled = this.controller.sound ? this.controller.sound.enabled : true;
      const bestCleared = this.controller.state.bestClearedRounds || 0;
      const themeLabel = t(lang, this.theme === "light" ? "themeToggleToDark" : "themeToggleToLight");
      const soundLabel = t(lang, soundEnabled ? "soundOnLabel" : "soundOffLabel");

      this.root.innerHTML = `
        <div class="screen start-screen">
          ${renderAmbientBackground()}
          <svg class="perimeter-timer-svg start-perimeter-svg" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
            <rect class="perimeter-track" x="8" y="8" width="984" height="984" rx="18" ry="18" pathLength="1000" />
            <rect class="perimeter-fill start-perimeter-loop" x="8" y="8" width="984" height="984" rx="18" ry="18" pathLength="1000" />
          </svg>
          <svg class="start-hills-svg" viewBox="0 0 1440 220" preserveAspectRatio="none" aria-hidden="true">
            <path class="start-wave-back" d="M0,128 C240,68 480,178 760,126 C1040,74 1260,162 1440,108 L1440,220 L0,220 Z" />
            <path class="start-wave-mid" d="M0,156 C280,108 560,204 860,148 C1120,100 1300,176 1440,142 L1440,220 L0,220 Z" />
            <path class="start-wave-front" d="M0,186 C320,158 640,218 980,178 C1200,152 1340,192 1440,178 L1440,220 L0,220 Z" />
          </svg>

          <div class="top-minimal-bar">
            <div class="lang-switch">
              <button type="button" class="lang-pill ${lang === "vi" ? "active" : ""}" data-action="set-lang" data-lang="vi">VI</button>
              <button type="button" class="lang-pill ${lang === "en" ? "active" : ""}" data-action="set-lang" data-lang="en">EN</button>
            </div>

            <div class="top-right-actions">
              <button type="button" class="circle-icon-btn" data-action="toggle-theme" aria-label="${themeLabel}" title="${themeLabel}">
                ${getThemeIcon(this.theme)}
              </button>

              <button type="button" class="circle-icon-btn ${soundEnabled ? "" : "muted"}" data-action="toggle-sound" aria-label="${soundLabel}" title="${soundLabel}">
                ${getSoundIcon(soundEnabled)}
              </button>

              <button type="button" class="circle-icon-btn update-icon-btn" data-action="check-update" aria-label="${t(lang, "updateBtn")}" title="${t(lang, "updateBtn")}">
                ${UPDATE_ICON}
              </button>

              <button type="button" class="circle-icon-btn" data-action="open-help" aria-label="${t(lang, "helpTooltipTitle")}" title="${t(lang, "helpTooltipTitle")}">?</button>
            </div>
          </div>

          <div class="start-center-stage">
            <div class="title-block">
              <div class="start-meta-row">
                <span class="start-meta-chip">${t(lang, "campaignBadge")}</span>
                ${
                  bestCleared > 0
                    ? `<span class="start-meta-chip best">★ ${t(lang, "bestRecordStart", { rounds: bestCleared })}</span>`
                    : ""
                }
              </div>
              <h1 class="pressure-logo-title" aria-label="TIME PRESSURE">
                <span class="title-word"><span>T</span><span>I</span><span>M</span><span>E</span></span>
                <span class="title-word-gap" aria-hidden="true"></span>
                <span class="title-word"><span>P</span><span>R</span><span>E</span><span>S</span><span>S</span><span class="red-u-glyph"><svg viewBox="0 0 46 54" class="red-u-svg" aria-hidden="true"><path d="M8 10v22c0 8.5 6.2 14.5 14.5 14.5S37 40.5 37 32V12" fill="none" stroke="var(--accent-coral)" stroke-width="8.5" stroke-linecap="round"/><polygon points="37,2 27,15 45,15" fill="var(--accent-coral)"/></svg></span><span>R</span><span>E</span></span>
              </h1>
              <p class="pressure-logo-subtitle">${t(lang, "appSubtitle")}</p>
            </div>

            <div class="start-hero-row">
              <div class="start-side-callout left-callout">
                <span class="callout-vert-bar"></span>
                <div class="callout-text-wrap">
                  <span class="callout-line-white">${t(lang, "leftHintLine1")}</span>
                  <span class="callout-line-red">${t(lang, "leftHintLine2")}</span>
                </div>
              </div>

              <div class="hero-button-rig" data-action="start-game" role="button" tabindex="0" aria-label="${t(lang, "startBtn")}">
                <svg class="hero-rings-svg" viewBox="0 0 360 360" aria-hidden="true">
                  <circle class="rig-ring rig-ring-pulse" cx="180" cy="180" r="168" fill="none" stroke="var(--accent-coral)" stroke-opacity="0.22" stroke-width="2" />
                  <g class="rig-ring rig-ring-outer">
                    <circle cx="180" cy="180" r="154" fill="none" stroke="var(--accent-coral)" stroke-opacity="0.32" stroke-width="2" stroke-dasharray="28 18" stroke-linecap="round" />
                  </g>
                  <g class="rig-ring rig-ring-mid">
                    <path d="M 60 112 A 140 140 0 0 0 60 248" fill="none" stroke="var(--accent-coral)" stroke-opacity="0.6" stroke-width="3.2" stroke-linecap="round" />
                    <path d="M 300 112 A 140 140 0 0 1 300 248" fill="none" stroke="var(--accent-coral)" stroke-opacity="0.6" stroke-width="3.2" stroke-linecap="round" />
                  </g>
                </svg>

                <div class="hero-red-socket">
                  <div class="hero-red-cap">
                    <span class="hero-dome-shine"></span>
                  </div>
                </div>
              </div>

              <div class="start-side-callout right-callout">
                <span class="callout-warn-icon" aria-hidden="true">
                  <svg viewBox="0 0 28 26" width="26" height="24" fill="none">
                    <path d="M14 2L26 23H2L14 2Z" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" />
                    <line x1="14" y1="9.5" x2="14" y2="15.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
                    <circle cx="14" cy="19.2" r="1.4" fill="currentColor" />
                  </svg>
                </span>
                <div class="callout-text-wrap">
                  <span class="callout-line-white">${t(lang, "rightHintLine1")}</span>
                  <span class="callout-line-red">${t(lang, "rightHintLine2")}</span>
                </div>
              </div>
            </div>

            <div class="start-bottom-cta">
              <button type="button" class="primary-cta-btn" data-action="start-game">
                <span class="cyber-play-icon" aria-hidden="true">▶</span>
                <span>${t(lang, "startBtn")}</span>
              </button>
            </div>
          </div>
        </div>
      `;

      this.root.querySelectorAll('[data-action="set-lang"]').forEach((btn) => {
        btn.addEventListener("click", () => {
          this.controller.setConfig({ lang: btn.getAttribute("data-lang") });
        });
      });

      const themeBtn = this.root.querySelector('[data-action="toggle-theme"]');
      if (themeBtn) {
        themeBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          this._toggleTheme();
        });
      }

      const updateBtn = this.root.querySelector('[data-action="check-update"]');
      if (updateBtn) {
        updateBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          if (global.AndroidBridge && typeof global.AndroidBridge.checkForUpdates === "function") {
            global.AndroidBridge.checkForUpdates(lang);
          } else {
            global.open("https://github.com/Nagaruu/timepressure/releases/latest", "_blank", "noopener");
          }
        });
      }

      const helpBtn = this.root.querySelector('[data-action="open-help"]');
      if (helpBtn) {
        helpBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          this._openHelpModal(lang);
        });
      }

      this.root.querySelectorAll('[data-action="start-game"]').forEach((el) => {
        el.addEventListener("click", () => {
          this._closeHelpModal();
          this.controller.startNewGame();
        });
        if (el.getAttribute("role") === "button") {
          el.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              this._closeHelpModal();
              this.controller.startNewGame();
            }
          });
        }
      });
    }

    _renderPerimeterTimerSvg(initialUrgency = "normal") {
      return `
        <svg class="perimeter-timer-svg" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
          <rect class="perimeter-track" x="8" y="8" width="984" height="984" rx="18" ry="18" pathLength="1000" />
          <rect
            class="perimeter-fill"
            id="perimeter-timer-stroke"
            x="8"
            y="8"
            width="984"
            height="984"
            rx="18"
            ry="18"
            pathLength="1000"
            data-urgency="${initialUrgency}"
          />
        </svg>
      `;
    }

    _formatRuleDescriptionHtml(text) {
      if (!text) return "";
      const inlineBomb = `<span class="inline-stimulus-icon" data-stimulus="bomb">${VECTOR_ICONS.bomb}</span>`;
      return text.replace(/💣/g, inlineBomb);
    }

    _renderRuleIntroScreen(state, lang) {
      if (
        this.lastScreen === "rule_intro" &&
        this.lastRoundIndex === state.roundIndex &&
        this.root.querySelector(".rule-intro-screen")
      ) {
        return;
      }

      const { rule, replacedRule } = state.ruleAnnouncement;
      const isFake = Boolean(rule.isFake);
      const isReplacement = !isFake && Boolean(replacedRule);
      const urgency = isFake ? "rule" : isReplacement ? "rule_replace" : "rule";
      const badgeClass = isFake ? "fake" : isReplacement ? "replacement" : "";
      const badgeText = isFake
        ? t(lang, "fakeRuleTag")
        : isReplacement
          ? t(lang, "replacedRuleTag")
          : t(lang, "newRuleTag");

      const ruleDescHtml = this._formatRuleDescriptionHtml(rule.description[lang]);

      this.root.innerHTML = `
        <div class="screen rule-intro-screen${isFake ? " fake-rule-screen" : ""}">
          ${renderAmbientBackground()}
          ${this._renderPerimeterTimerSvg(urgency)}

          <button type="button" class="circle-icon-btn home-corner-btn" data-action="return-home" aria-label="${t(lang, "homeBtn")}" title="${t(lang, "homeBtn")}">
            ${HOME_ICON}
          </button>

          <div class="rule-intro-center">
            <div class="rule-intro-top-row">
              <span class="rule-intro-badge ${badgeClass}">
                <span class="badge-dot"></span>
                ${badgeText}
              </span>
              <span class="rule-intro-timer-pill" id="rule-intro-countdown">7s</span>
            </div>
            <h2 class="rule-intro-text">${ruleDescHtml}</h2>
            <button type="button" class="rule-skip-btn ${state.ruleIntroCanSkip ? "is-ready" : ""}" data-action="skip-rule">
              ${t(lang, "ruleReadyBtn")}
            </button>
          </div>
        </div>
      `;

      this.perimeterStrokeEl = this.root.querySelector("#perimeter-timer-stroke");
      this.ruleCountdownEl = this.root.querySelector("#rule-intro-countdown");
      this.ruleSkipBtnEl = this.root.querySelector('[data-action="skip-rule"]');
      this._currentUrgency = urgency;

      if (this.ruleSkipBtnEl) {
        this.ruleSkipBtnEl.addEventListener("click", () => {
          this.controller.skipRuleIntro();
        });
      }
    }

    _buildSinglePressedIconHtml(color) {
      return `<span class="pressed-btn-graphic pressed-color-${color}" title="${color}"><span class="pressed-btn-socket"></span><span class="pressed-btn-cap"><span class="pressed-btn-shine"></span></span></span>`;
    }

    _buildStimuliHtml(roundData) {
      if (!roundData.stimuli || roundData.stimuli.length === 0) return "";
      return roundData.stimuli
        .map(
          (stimKey) =>
            `<div class="pure-stimulus-icon" data-stimulus="${stimKey}">${renderStimulusVisual(stimKey)}</div>`
        )
        .join("");
    }

    _buildButtonsHtml(buttons, litButton) {
      return buttons
        .map((color) => {
          const isLit = litButton === color;
          return `
            <button
              type="button"
              class="game-btn btn-color-${color} ${isLit ? "is-lit-btn" : ""}"
              data-color="${color}"
              aria-label="${color}"
            >
              <svg class="btn-tech-ring-svg" viewBox="0 0 200 200" aria-hidden="true">
                <circle cx="100" cy="100" r="92" class="tech-ring-base" />
                <path d="M 24 58 A 87 87 0 0 0 24 142" class="tech-ring-arc" />
                <path d="M 176 58 A 87 87 0 0 1 176 142" class="tech-ring-arc" />
              </svg>
              <span class="btn-socket"></span>
              <span class="btn-cap">
                <span class="btn-dome-shine"></span>
                <span class="btn-pressed-mark">${VECTOR_ICONS.check}</span>
              </span>
            </button>
          `;
        })
        .join("");
    }

    _bindButtonGridEvents() {
      if (!this.buttonGridEl) return;
      this.buttonGridEl.addEventListener("pointerdown", (e) => {
        const btn = e.target.closest ? e.target.closest(".game-btn") : null;
        if (!btn || !this.buttonGridEl.contains(btn)) return;
        if (e.button !== undefined && e.button !== 0) return;
        btn._lastPointerDownTs = performance.now();
        this._showPressedButtonImage(btn);
        this.controller.handleButtonPress(btn.getAttribute("data-color"));
      });

      this.buttonGridEl.addEventListener("click", (e) => {
        const btn = e.target.closest ? e.target.closest(".game-btn") : null;
        if (!btn || !this.buttonGridEl.contains(btn)) return;
        const now = performance.now();
        if (btn._lastPointerDownTs && now - btn._lastPointerDownTs < 350) {
          return;
        }
        this._showPressedButtonImage(btn);
        this.controller.handleButtonPress(btn.getAttribute("data-color"));
      });
    }

    _updatePlayingScreen(state, lang) {
      const roundData = state.currentRound;
      const buttons = roundData.buttons || ["red"];
      const pressHistory = state.pressHistory || [];
      const totalRounds = (this.controller.levels && this.controller.levels.length) || 60;
      const pct = Math.max(0, Math.min(100, (roundData.round / totalRounds) * 100));

      if (this.screenEl) {
        this.screenEl.classList.remove("round-cleared-pulse");
        this.screenEl.setAttribute("data-phase", String(roundData.phase || 1));
      }
      if (this.roundPillTextEl) {
        this.roundPillTextEl.textContent = t(lang, "roundOfTotal", {
          round: roundData.round,
          total: totalRounds
        });
      }
      if (this.roundPillBestEl) {
        this.roundPillBestEl.textContent = t(lang, "bestRoundsLabel", {
          rounds: state.bestClearedRounds || 0
        });
      }
      if (this.progressFillEl) {
        this.progressFillEl.style.width = `${pct}%`;
      }
      if (this.promptTextEl) {
        this.promptTextEl.innerHTML =
          (roundData.promptHtml && roundData.promptHtml[lang]) || roundData.prompt[lang];
      }

      const stimuliHtml = this._buildStimuliHtml(roundData);
      if (this.stimuliRowEl) {
        this.stimuliRowEl.innerHTML = stimuliHtml;
        this.stimuliRowEl.style.display = stimuliHtml ? "" : "none";
      }

      if (this.buttonArenaEl) {
        this.buttonArenaEl.setAttribute("data-btn-count", buttons.length);
      }
      if (this.buttonGridEl) {
        this.buttonGridEl.setAttribute("data-btn-count", buttons.length);
        this.buttonGridEl.innerHTML = this._buildButtonsHtml(
          buttons,
          roundData.litButton || null
        );
      }
      if (this.trayEl) {
        this.trayEl.classList.toggle("is-compact", pressHistory.length > 8);
        this.trayEl.innerHTML = pressHistory
          .map((item) => this._buildSinglePressedIconHtml(item.color))
          .join("");
      }
      this.renderedPressCount = pressHistory.length;

      if (this.perimeterStrokeEl) {
        this.perimeterStrokeEl.setAttribute("data-urgency", "normal");
        this.perimeterStrokeEl.style.strokeDashoffset = "0";
      }
      this._currentUrgency = "normal";
    }

    _renderPlayingScreen(state, lang) {
      const roundData = state.currentRound;
      const buttons = roundData.buttons || ["red"];
      const pressHistory = state.pressHistory || [];
      const totalRounds = (this.controller.levels && this.controller.levels.length) || 60;
      const pct = Math.max(0, Math.min(100, (roundData.round / totalRounds) * 100));
      const soundEnabled = this.controller.sound ? this.controller.sound.enabled : true;
      const soundLabel = t(lang, soundEnabled ? "soundOnLabel" : "soundOffLabel");

      // Fast-path O(1) incremental DOM update during the same round
      if (
        this.lastScreen === "playing" &&
        this.lastRoundIndex === state.roundIndex &&
        this.screenEl &&
        this.root.contains(this.screenEl)
      ) {
        if (this.trayEl && this.renderedPressCount < pressHistory.length) {
          let newIconsHtml = "";
          for (let i = this.renderedPressCount; i < pressHistory.length; i++) {
            newIconsHtml += this._buildSinglePressedIconHtml(pressHistory[i].color);
          }
          this.trayEl.insertAdjacentHTML("beforeend", newIconsHtml);
          this.trayEl.classList.toggle("is-compact", pressHistory.length > 8);
          this.renderedPressCount = pressHistory.length;
        }

        if (state.roundClearedWait && !this.screenEl.classList.contains("round-cleared-pulse")) {
          this.screenEl.classList.add("round-cleared-pulse");
          if (this.perimeterStrokeEl) {
            this._currentUrgency = "cleared";
            this.perimeterStrokeEl.setAttribute("data-urgency", "cleared");
            this.perimeterStrokeEl.style.strokeDashoffset = "0";
          }
        }
        return;
      }

      if (this.lastScreen === "playing" && this.screenEl && this.root.contains(this.screenEl)) {
        this._updatePlayingScreen(state, lang);
        return;
      }

      const stimuliHtml = this._buildStimuliHtml(roundData);
      const buttonsHtml = this._buildButtonsHtml(buttons, roundData.litButton || null);
      const initialTrayHtml = pressHistory
        .map((item) => this._buildSinglePressedIconHtml(item.color))
        .join("");
      this.renderedPressCount = pressHistory.length;

      this.root.innerHTML = `
        <div class="screen playing-screen ${state.roundClearedWait ? "round-cleared-pulse" : ""}" data-phase="${roundData.phase || 1}">
          ${renderAmbientBackground()}
          ${this._renderPerimeterTimerSvg("normal")}

          <div class="play-content-container">
            <header class="minimal-round-header">
              <button type="button" class="circle-icon-btn ${soundEnabled ? "" : "muted"}" data-action="toggle-sound" aria-label="${soundLabel}" title="${soundLabel}">
                ${getSoundIcon(soundEnabled)}
              </button>
              <div class="round-pill-wrap">
                <div class="round-pill">
                  <span class="round-pill-dot"></span>
                  <span class="round-pill-text">${t(lang, "roundOfTotal", { round: roundData.round, total: totalRounds })}</span>
                  <span class="round-pill-divider" aria-hidden="true"></span>
                  <span class="round-pill-best">${t(lang, "bestRoundsLabel", { rounds: state.bestClearedRounds || 0 })}</span>
                </div>
              </div>
              <button type="button" class="circle-icon-btn home-corner-btn" data-action="return-home" aria-label="${t(lang, "homeBtn")}" title="${t(lang, "homeBtn")}">${HOME_ICON}</button>
            </header>

            <main class="stage-area">
              <div class="minimal-prompt-box">
                <div class="campaign-progress-track" aria-hidden="true">
                  <div class="campaign-progress-fill" style="width: ${pct}%;"></div>
                </div>
                <span class="prompt-side-accent left"></span>
                <div class="prompt-inner-content">
                  <div class="stimuli-row" style="${stimuliHtml ? "" : "display: none;"}">${stimuliHtml}</div>
                  <p class="prompt-text">${(roundData.promptHtml && roundData.promptHtml[lang]) || roundData.prompt[lang]}</p>
                </div>
                <span class="prompt-side-accent right"></span>
              </div>
              <div class="pressed-history-tray ${pressHistory.length > 8 ? "is-compact" : ""}" id="pressed-history-tray">${initialTrayHtml}</div>
            </main>

            <section class="button-arena" data-btn-count="${buttons.length}">
              <div class="button-grid" data-btn-count="${buttons.length}">
                ${buttonsHtml}
              </div>
            </section>
          </div>
        </div>
      `;

      this.perimeterStrokeEl = this.root.querySelector("#perimeter-timer-stroke");
      this.screenEl = this.root.querySelector(".playing-screen");
      this.trayEl = this.root.querySelector("#pressed-history-tray");
      this.buttonGridEl = this.root.querySelector(".button-grid");
      this.buttonArenaEl = this.root.querySelector(".button-arena");
      this.promptTextEl = this.root.querySelector(".prompt-text");
      this.roundPillTextEl = this.root.querySelector(".round-pill-text");
      this.roundPillBestEl = this.root.querySelector(".round-pill-best");
      this.progressFillEl = this.root.querySelector(".campaign-progress-fill");
      this.stimuliRowEl = this.root.querySelector(".stimuli-row");
      this._currentUrgency = "normal";

      this._bindButtonGridEvents();
    }

    _renderSummaryScreen(state, lang) {
      const isVictory = state.victory;
      const totalRounds = (this.controller.levels && this.controller.levels.length) || 60;

      this.root.innerHTML = `
        <div class="screen summary-screen ${isVictory ? "victory-bg" : ""}">
          ${renderAmbientBackground()}
          <div class="modern-summary-card ${isVictory ? "victory" : "gameover"}">
            <div class="summary-badge-icon">${isVictory ? "★" : "✕"}</div>
            <h1 class="summary-title">
              ${isVictory ? t(lang, "victoryTitle") : t(lang, "gameOverTitle")}
            </h1>
            <p class="summary-subtitle">
              ${
                isVictory
                  ? t(lang, "victorySubtitle")
                  : t(lang, "gameOverSubtitle", { round: state.roundIndex + 1 })
              }
            </p>
            <div class="summary-stats-row">
              <span class="summary-stat-pill">★ ${t(lang, "bestRecordStart", { rounds: state.bestClearedRounds || 0 }).replace("/60", `/${totalRounds}`)}</span>
              ${
                state.isNewRecord
                  ? `<span class="summary-record-chip">${t(lang, "newRecordBadge")}</span>`
                  : ""
              }
            </div>

            <div class="summary-actions">
              <button type="button" class="secondary-cta-btn" data-action="return-home">
                <span class="cyber-home-icon" aria-hidden="true">${HOME_ICON}</span>
                <span>${t(lang, "homeBtn")}</span>
              </button>
              <button type="button" class="primary-cta-btn" data-action="play-again">
                <span class="cyber-play-icon" aria-hidden="true">▶</span>
                <span>${t(lang, "playAgainBtn")}</span>
              </button>
            </div>
          </div>
        </div>
      `;

      const playAgainBtn = this.root.querySelector('[data-action="play-again"]');
      if (playAgainBtn) {
        playAgainBtn.addEventListener("click", () => {
          this.controller.startNewGame();
        });
      }
    }
  }

  global.PressGame = global.PressGame || {};
  global.PressGame.UIRenderer = UIRenderer;
})(typeof window !== "undefined" ? window : globalThis);
