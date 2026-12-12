/* Bootstraps the game and wires the global controls. */
const App = (() => {
  const loading = document.getElementById("loading");
  const error = document.getElementById("error");
  const scheduleNotice = document.getElementById("schedule-notice");
  const scheduleNoticeText = document.getElementById("schedule-notice-text");
  const batteryWrap = document.getElementById("battery-wrap");
  const resetButton = document.getElementById("reset-button");
  const retryButton = document.getElementById("retry-button");
  const finaleButton = document.getElementById("finale-button");
  const closeQuizButton = document.getElementById("close-quiz");
  const continueButton = document.getElementById("continue-button");
  const quizDialog = document.getElementById("quiz-dialog");

  function showLoading() {
    loading.hidden = false;
    error.hidden = true;
    scheduleNotice.hidden = true;
    batteryWrap.hidden = true;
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
    loading.hidden = true;
    scheduleNotice.hidden = true;
    batteryWrap.hidden = true;
    error.hidden = false;
  }

  async function start() {
    showLoading();
    try {
      const stages = await Api.fetchStages();
      GameState.setStages(stages);
      GameState.loadProgress();
      showBattery();
      Render.renderAll();
    } catch (requestError) {
      showError();
    }
  }

  function resetProgress() {
    const confirmed = window.confirm(
      "Fortschritt wirklich zurücksetzen? Alle gezündeten Stufen werden wieder verriegelt."
    );
    if (!confirmed) return;

    GameState.reset();
    Render.renderAll();
  }

  function handleQuizClose() {
    Quiz.handleClose();
    Render.renderAll();
    if (Quiz.consumeJustCompleted()) {
      Finale.open();
    }
  }

  function handleStorage(event) {
    if (event.key !== null && event.key !== CONFIG.STORAGE_KEY) return;
    GameState.loadProgress();
    Render.renderAll();
  }

  function init() {
    resetButton.addEventListener("click", resetProgress);
    retryButton.addEventListener("click", start);
    closeQuizButton.addEventListener("click", Quiz.close);
    continueButton.addEventListener("click", Quiz.close);
    finaleButton.addEventListener("click", Finale.open);
    quizDialog.addEventListener("close", handleQuizClose);
    window.addEventListener("storage", handleStorage);

    Finale.init();
    start();
  }

  return { init };
})();

App.init();
