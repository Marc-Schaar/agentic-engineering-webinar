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

  let currentStage = null;
  let justCompleted = false;
  let saving = false;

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
    if (!currentStage || saving) return;
    saving = true;
    try {
      await GameState.markSolved(currentStage.stage);
    } catch (error) {
      setFeedback(
        "Fortschritt konnte nicht gespeichert werden — läuft der Datenserver?",
        "error"
      );
      saving = false;
      return;
    }

    justCompleted = GameState.isComplete();
    lockControls();
    setFeedback("Richtig!", "success");
    rewardText.textContent = currentStage.reward;
    reward.hidden = false;
    continueButton.textContent = continueLabel();
    continueButton.focus();
    saving = false;
  }

  function handleWrong(message) {
    setFeedback(message, "error");
  }

  function renderMc(stage) {
    stage.options.forEach((option, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "option";
      button.textContent = option;
      button.addEventListener("click", () => {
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

    stageLabel.textContent = stage.fuseLabel;
    title.textContent = stage.question;
    resetFeedback();
    reward.hidden = true;
    continueButton.textContent = continueLabel();
    body.innerHTML = "";

    if (stage.type === "text" || stage.type === "speedclick") {
      Minigames.render(body, stage, {
        onCorrect: handleCorrect,
        onWrong: handleWrong,
        onRetry: resetFeedback,
      });
    } else {
      renderMc(stage);
    }

    dialog.showModal();
    const firstControl = body.querySelector("button, input");
    if (firstControl) firstControl.focus();
  }

  function openSolved(stage) {
    currentStage = stage;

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

  return { open, openSolved, close, handleClose, consumeJustCompleted };
})();
