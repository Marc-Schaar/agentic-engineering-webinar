/* Bootstraps the game, profile selection and global controls. */
const App = (() => {
  const loading = document.getElementById("loading");
  const error = document.getElementById("error");
  const scheduleNotice = document.getElementById("schedule-notice");
  const scheduleNoticeText = document.getElementById("schedule-notice-text");
  const batteryWrap = document.getElementById("battery-wrap");
  const gameActions = document.getElementById("game-actions");
  const profileBar = document.getElementById("profile-bar");
  const profileChipAvatar = document.getElementById("profile-chip-avatar");
  const profileChipName = document.getElementById("profile-chip-name");
  const switchProfileButton = document.getElementById("switch-profile-button");
  const saveError = document.getElementById("save-error");
  const resetButton = document.getElementById("reset-button");
  const retryButton = document.getElementById("retry-button");
  const finaleButton = document.getElementById("finale-button");
  const soundToggle = document.getElementById("sound-toggle");
  const modeStandard = document.getElementById("mode-standard");
  const modeExpert = document.getElementById("mode-expert");
  const closeQuizButton = document.getElementById("close-quiz");
  const continueButton = document.getElementById("continue-button");
  const quizDialog = document.getElementById("quiz-dialog");

  let profiles = [];
  let activeId = null;

  function readActiveId() {
    try {
      return localStorage.getItem(CONFIG.ACTIVE_PROFILE_KEY);
    } catch (error) {
      return null;
    }
  }

  function storeActiveId(id) {
    try {
      if (id) localStorage.setItem(CONFIG.ACTIVE_PROFILE_KEY, id);
      else localStorage.removeItem(CONFIG.ACTIVE_PROFILE_KEY);
    } catch (error) {
      /* Storage may be blocked; the app still works for this visit. */
    }
  }

  function showSaveError(message) {
    saveError.textContent = message;
    saveError.hidden = false;
  }

  function clearSaveError() {
    saveError.hidden = true;
    saveError.textContent = "";
  }

  function hideGameChrome() {
    gameActions.hidden = true;
    profileBar.hidden = true;
  }

  function updateProfileChip(profile) {
    profileChipAvatar.textContent = profile.avatar || "🎆";
    profileChipName.textContent = profile.name;
  }

  function paintSoundToggle() {
    const enabled = Sound.isEnabled();
    soundToggle.setAttribute("aria-pressed", enabled ? "true" : "false");
    soundToggle.textContent = enabled ? "Ton ausschalten" : "Ton einschalten";
  }

  function paintModeSwitch() {
    const mode = GameState.getMode();
    modeStandard.setAttribute(
      "aria-pressed",
      mode === GameState.STANDARD ? "true" : "false"
    );
    modeExpert.setAttribute(
      "aria-pressed",
      mode === GameState.EXPERT ? "true" : "false"
    );
  }

  function switchMode(nextMode) {
    if (nextMode === GameState.getMode()) return;
    const currentProfile = GameState.getProfile();
    if (!currentProfile) return;

    GameState.setMode(nextMode);
    Mode.set(currentProfile.id, nextMode);
    if (quizDialog.open) {
      Quiz.resetCompletion();
      Quiz.close();
    }
    clearSaveError();
    // The switch lives in the header: keep it in view instead of jumping to
    // the newly ready stage at the bottom of a fresh battery.
    window.scrollTo({ top: 0, behavior: "auto" });
    Render.renderAll({ scroll: false });
    paintModeSwitch();
  }

  function showLoading() {
    clearSaveError();
    Render.resetAtmosphere();
    loading.hidden = false;
    error.hidden = true;
    scheduleNotice.hidden = true;
    batteryWrap.hidden = true;
    Profile.hide();
    hideGameChrome();
  }

  function showBattery() {
    loading.hidden = true;
    error.hidden = true;
    const playable = Schedule.isPlayable();
    scheduleNotice.hidden = playable;
    if (!playable) {
      scheduleNoticeText.textContent = Schedule.lockMessage();
    }
    batteryWrap.hidden = false;
  }

  function showError() {
    clearSaveError();
    Render.resetAtmosphere();
    loading.hidden = true;
    scheduleNotice.hidden = true;
    batteryWrap.hidden = true;
    Profile.hide();
    hideGameChrome();
    error.hidden = false;
  }

  function showProfiles() {
    clearSaveError();
    Render.resetAtmosphere();
    loading.hidden = true;
    error.hidden = true;
    scheduleNotice.hidden = true;
    batteryWrap.hidden = true;
    hideGameChrome();
    Profile.setProfiles(profiles);
    Profile.setActive(activeId);
    Profile.show();
  }

  function enterGame(profile) {
    activeId = profile.id;
    storeActiveId(profile.id);
    GameState.setMode(Mode.get(profile.id));
    GameState.setProfile(profile);
    Profile.hide();
    loading.hidden = true;
    error.hidden = true;
    hideGameChrome();
    gameActions.hidden = false;
    profileBar.hidden = false;
    updateProfileChip(profile);
    clearSaveError();
    paintModeSwitch();
    showBattery();
    Render.renderAll();
  }

  function syncProfileList(profile) {
    if (!profiles.some((entry) => entry.id === profile.id)) {
      profiles.push(profile);
    }
  }

  async function start() {
    showLoading();
    try {
      const results = await Promise.all([
        Api.fetchStages(),
        Api.fetchProfiles(),
      ]);
      GameState.setStages(results[0]);
      profiles = results[1];
      activeId = readActiveId();
      const active = profiles.find((profile) => profile.id === activeId);
      if (active) {
        enterGame(active);
      } else {
        activeId = null;
        storeActiveId(null);
        showProfiles();
      }
    } catch (requestError) {
      showError();
    }
  }

  async function resetProgress() {
    if (!GameState.getProfile()) return;
    const confirmed = window.confirm(
      "Fortschritt im Modus „" +
        Mode.label(GameState.getMode()) +
        "“ zurücksetzen? Alle gezündeten Stufen dieses Modus werden wieder verriegelt."
    );
    if (!confirmed) return;

    try {
      await GameState.reset();
      clearSaveError();
      Render.renderAll();
    } catch (requestError) {
      showSaveError(
        "Fortschritt konnte nicht zurückgesetzt werden — läuft der Datenserver?"
      );
    }
  }

  function handleQuizClose() {
    Quiz.handleClose();
    const solvedStage = Quiz.consumeSolvedStage();
    Render.renderAll();

    if (solvedStage) {
      const button = document.querySelector(
        '[data-stage="' + solvedStage.stage + '"]'
      );
      if (button) {
        const rect = button.getBoundingClientRect();
        Effects.burst(
          rect.left + rect.width / 2,
          rect.top + rect.height / 2
        );
        button.classList.remove("stage--pulse");
        void button.offsetWidth;
        button.classList.add("stage--pulse");
      }
    }

    if (Quiz.consumeJustCompleted()) {
      Finale.open();
    }
  }

  async function handleStorage(event) {
    if (event.key !== CONFIG.ACTIVE_PROFILE_KEY) return;
    try {
      profiles = await Api.fetchProfiles();
      const active = profiles.find((profile) => profile.id === readActiveId());
      // An open quiz belongs to the profile that was active when it opened.
      // Close it before switching so answers aren't saved to another profile.
      if (quizDialog.open) {
        Quiz.resetCompletion();
        Quiz.close();
      }
      if (active) {
        enterGame(active);
      } else {
        activeId = null;
        storeActiveId(null);
        showProfiles();
      }
    } catch (requestError) {
      /* Keep the current view if the sync fails. */
    }
  }

  function init() {
    resetButton.addEventListener("click", resetProgress);
    retryButton.addEventListener("click", start);
    closeQuizButton.addEventListener("click", Quiz.close);
    continueButton.addEventListener("click", () => {
      Sound.play("ui");
      Quiz.close();
    });
    finaleButton.addEventListener("click", Finale.open);
    switchProfileButton.addEventListener("click", showProfiles);
    soundToggle.addEventListener("click", () => Sound.toggle());
    modeStandard.addEventListener("click", () =>
      switchMode(GameState.STANDARD)
    );
    modeExpert.addEventListener("click", () => switchMode(GameState.EXPERT));
    window.addEventListener("soundchange", paintSoundToggle);
    window.addEventListener("saveerror", (event) => {
      if (event.detail && event.detail.message) {
        showSaveError(event.detail.message);
      }
    });
    quizDialog.addEventListener("close", handleQuizClose);
    window.addEventListener("storage", handleStorage);

    paintSoundToggle();
    paintModeSwitch();

    Profile.init({
      onEnter(profile) {
        syncProfileList(profile);
        enterGame(profile);
      },
      onDeleted(profile) {
        profiles = profiles.filter((entry) => entry.id !== profile.id);
        if (activeId === profile.id) {
          activeId = null;
          storeActiveId(null);
          showProfiles();
        }
      },
    });

    Finale.init();
    start();
  }

  return { init };
})();

App.init();
