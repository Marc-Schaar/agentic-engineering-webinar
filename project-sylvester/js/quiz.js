/* Quiz dialog: dispatches to the task type, checks answers, shows the reward. */
const Quiz = (() => {
  const dialog = document.getElementById("quiz-dialog");
  const stageLabel = document.getElementById("quiz-stage");
  const title = document.getElementById("quiz-title");
  const body = document.getElementById("quiz-options");
  const feedback = document.getElementById("quiz-feedback");
  const reward = document.getElementById("quiz-reward");
  const rewardText = document.getElementById("quiz-reward-text");
  const continueButton = document.getElementById("continue-button");
  const SAVE_ERROR =
    "Fortschritt konnte nicht gespeichert werden — läuft der Datenserver?";

  let currentStage = null;
  let justCompleted = false;
  let saving = false;
  let solvedStage = null;

  function resetFeedback() {
    feedback.textContent = "";
    feedback.className = "quiz__feedback";
  }

  function setFeedback(message, kind) {
    feedback.textContent = message;
    feedback.className = "quiz__feedback";
    if (kind) feedback.classList.add("quiz__feedback--" + kind);
  }

  function highestStageNumber() {
    return GameState.getStages().reduce(
      (highest, stage) => Math.max(highest, stage.stage),
      0
    );
  }

  function continueLabel() {
    if (!currentStage) return "Weiter zur nächsten Stufe";
    if (currentStage.stage === highestStageNumber()) return "Zum Finale 🎆";
    return "Weiter zur nächsten Stufe";
  }

  function lockControls() {
    body.querySelectorAll("button, input").forEach((control) => {
      control.disabled = true;
    });
  }

  async function handleCorrect() {
    const stage = currentStage;
    const profile = GameState.getProfile();
    if (!stage || saving) return false;
    saving = true;
    try {
      await GameState.markSolved(stage.stage);
    } catch (error) {
      saving = false;
      if (GameState.getProfile() === profile) {
        // The stage was removed from the solved set again; repaint so the
        // battery never keeps showing unpersisted progress.
        Render.renderAll();
        if (currentStage === stage && dialog.open) {
          setFeedback(SAVE_ERROR, "error");
        } else {
          // The dialog is gone (closed or another stage opened), so the
          // in-dialog retry cannot be reached. Announce it globally instead.
          window.dispatchEvent(
            new CustomEvent("saveerror", {
              detail: { message: SAVE_ERROR },
            })
          );
        }
      }
      return false;
    }
    saving = false;

    // The player switched profiles while the save was in flight; whatever is
    // shown now belongs to someone else.
    if (GameState.getProfile() !== profile) return true;

    const completed = GameState.isComplete();

    // The dialog was closed (or another stage opened) while saving. Don't
    // touch the UI of whatever is visible now.
    if (currentStage !== stage || !dialog.open) {
      if (completed && !dialog.open && !document.querySelector("dialog[open]")) {
        // The last stage finished saving after the dialog was closed — the
        // player still earned the finale.
        Finale.open();
      }
      return true;
    }

    justCompleted = completed;
    lockControls();
    setFeedback("Richtig!", "success");
    rewardText.textContent = stage.reward;
    reward.hidden = false;
    continueButton.textContent = continueLabel();
    continueButton.focus();
    solvedStage = stage;
    Sound.play("success");
    return true;
  }

  function handleWrong(message) {
    setFeedback(message, "error");
    feedback.classList.remove("quiz__feedback--pulse");
    // Restart the pulse animation even for repeated misses.
    void feedback.offsetWidth;
    feedback.classList.add("quiz__feedback--pulse");
    Sound.play("wrong");
  }

  function renderMc(stage) {
    stage.options.forEach((option, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "option";
      button.textContent = option;
      button.addEventListener("click", () => {
        Sound.play("ui");
        if (index === stage.correctIndex) {
          body.children[index].classList.add("option--correct");
          handleCorrect();
          return;
        }

        button.classList.add("option--wrong");
        button.disabled = true;
        handleWrong("Blindgänger — versuch's noch mal!");
      });
      body.appendChild(button);
    });
  }

  function open(stage) {
    if (!Schedule.isPlayable()) {
      return;
    }

    currentStage = stage;
    solvedStage = null;

    stageLabel.textContent = stage.fuseLabel;
    title.textContent = stage.question;
    resetFeedback();
    reward.hidden = true;
    continueButton.textContent = continueLabel();
    body.innerHTML = "";

    if (
      stage.type === "text" ||
      stage.type === "speedclick" ||
      stage.type === "memory" ||
      stage.type === "sequence"
    ) {
      Minigames.render(body, stage, {
        onCorrect: handleCorrect,
        onWrong: handleWrong,
        onRetry: resetFeedback,
      });
    } else {
      renderMc(stage);
    }

    dialog.showModal();
    // Prefer the actual task control; the generic fallback can otherwise land
    // on the "Ohne Zeitdruck" switch that precedes the sparks in the DOM.
    const firstControl =
      body.querySelector(".memory__card") ||
      body.querySelector(".speedclick__item") ||
      body.querySelector(".sequence__ignite") ||
      body.querySelector(".answer-form__input") ||
      body.querySelector("button, input");
    if (firstControl) firstControl.focus();
  }

  function openSolved(stage) {
    currentStage = stage;
    solvedStage = null;

    Minigames.cleanup();
    stageLabel.textContent = stage.fuseLabel;
    title.textContent = "Diese Stufe ist bereits gezündet.";
    resetFeedback();
    body.innerHTML = "";
    rewardText.textContent = stage.reward;
    reward.hidden = false;
    continueButton.textContent = "Schließen";

    dialog.showModal();
    continueButton.focus();
  }

  function close() {
    dialog.close();
  }

  function handleClose() {
    Minigames.cleanup();
  }

  function consumeJustCompleted() {
    const value = justCompleted;
    justCompleted = false;
    return value;
  }

  // The stage solved in the dialog that just closed; used to anchor the burst.
  function consumeSolvedStage() {
    const value = solvedStage;
    solvedStage = null;
    return value;
  }

  // Drop completion bookkeeping before a forced close (profile or mode switch),
  // so the close handler cannot open a finale or burst for the new context.
  function resetCompletion() {
    justCompleted = false;
    solvedStage = null;
    currentStage = null;
  }

  return {
    open,
    openSolved,
    close,
    handleClose,
    consumeJustCompleted,
    consumeSolvedStage,
    resetCompletion,
  };
})();
