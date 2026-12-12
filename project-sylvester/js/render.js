/* Renders the battery and its stage states. */
const Render = (() => {
  const battery = document.getElementById("battery");
  const progressCount = document.getElementById("progress-count");
  const progressAnnounce = document.getElementById("progress-announce");
  const finaleButton = document.getElementById("finale-button");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let animatedCount = null;
  let lastAnnounced = null;
  let counterHandle = null;

  const STATE_LABELS = {
    locked: { icon: "🔒", text: "verriegelt" },
    ready: { icon: "✨", text: "bereit zum Zünden" },
    solved: { icon: "✓", text: "gezündet" },
  };

  function getStatus(stageNumber) {
    if (!Schedule.isPlayable()) return "locked";
    if (GameState.isSolved(stageNumber)) return "solved";
    if (GameState.isReady(stageNumber)) return "ready";
    return "locked";
  }

  function fuseSvg(status) {
    return (
      '<svg class="fuse fuse--' +
      status +
      '" viewBox="0 0 64 24" aria-hidden="true" focusable="false">' +
      '<path class="fuse__line" d="M4 18 C 16 6, 30 22, 44 12 S 58 8, 60 10" pathLength="1" />' +
      '<circle class="fuse__tip" cx="60" cy="10" r="3.2" />' +
      '<circle class="fuse__spark fuse__spark--a" cx="60" cy="10" r="1.4" />' +
      '<circle class="fuse__spark fuse__spark--b" cx="60" cy="10" r="1.1" />' +
      "</svg>"
    );
  }

  function renderStage(stage, isFinal) {
    const status = getStatus(stage.stage);
    const labels = STATE_LABELS[status];

    const button = document.createElement("button");
    button.type = "button";
    button.className =
      "stage stage--" + status + (isFinal ? " stage--final" : "");
    button.dataset.stage = stage.stage;
    button.disabled = status === "locked";
    button.setAttribute(
      "aria-label",
      stage.fuseLabel + ", " + labels.text
    );

    button.innerHTML =
      '<span class="stage__fuse" aria-hidden="true">' +
      fuseSvg(status) +
      "</span>" +
      '<span class="stage__label">' +
      '<span class="stage__title">' +
      stage.fuseLabel +
      "</span>" +
      '<span class="stage__meta">' +
      '<span class="stage__icon" aria-hidden="true">' +
      labels.icon +
      "</span>" +
      labels.text +
      "</span>" +
      "</span>" +
      '<span class="stage__badge" aria-hidden="true">' +
      (status === "solved" ? "✓" : "") +
      "</span>";

    button.addEventListener("click", () => {
      if (status === "ready") {
        Quiz.open(stage);
      } else if (status === "solved") {
        Quiz.openSolved(stage);
      }
    });

    const item = document.createElement("li");
    item.className = "battery__item";
    item.appendChild(button);
    return item;
  }

  function progressLabel(value, total) {
    return value + " von " + total + " Stufen gezündet";
  }

  function animateCounter(from, to, total) {
    if (counterHandle !== null) {
      window.cancelAnimationFrame(counterHandle);
      counterHandle = null;
    }
    const duration = 300;
    const start = window.performance.now();
    function frame(now) {
      const ratio = Math.min(1, (now - start) / duration);
      const value = Math.round(from + (to - from) * ratio);
      progressCount.textContent = progressLabel(value, total);
      animatedCount = value;
      if (ratio < 1) {
        counterHandle = window.requestAnimationFrame(frame);
      } else {
        counterHandle = null;
        animatedCount = to;
        progressCount.textContent = progressLabel(to, total);
      }
    }
    counterHandle = window.requestAnimationFrame(frame);
  }

  function paintProgress(solved, total) {
    if (reducedMotion.matches || animatedCount === null) {
      progressCount.textContent = progressLabel(solved, total);
      animatedCount = solved;
    } else if (animatedCount !== solved) {
      animateCounter(animatedCount, solved, total);
    }

    const announce = progressLabel(solved, total);
    if (lastAnnounced !== announce) {
      lastAnnounced = announce;
      progressAnnounce.textContent = announce;
    }
  }

  function paintBackground(solved, total) {
    document.body.dataset.progress = String(solved);
    document.body.style.setProperty(
      "--progress-ratio",
      total > 0 ? String(Math.min(1, solved / total)) : "0"
    );
  }

  // The progress mood belongs to the battery; other screens stay neutral.
  function resetAtmosphere() {
    if (counterHandle !== null) {
      window.cancelAnimationFrame(counterHandle);
      counterHandle = null;
    }
    animatedCount = null;
    lastAnnounced = null;
    paintBackground(0, 0);
  }

  function renderAll(options) {
    const shouldScroll = !options || options.scroll !== false;
    const stages = GameState.getStages();
    const highestStage = stages.reduce(
      (highest, stage) => Math.max(highest, stage.stage),
      0
    );

    battery.innerHTML = "";
    stages
      .slice()
      .sort((a, b) => b.stage - a.stage)
      .forEach((entry) => {
        const stage = GameState.getStage(entry.stage);
        battery.appendChild(renderStage(stage, stage.stage === highestStage));
      });

    paintProgress(GameState.solvedCount(), stages.length);
    paintBackground(GameState.solvedCount(), stages.length);

    finaleButton.hidden = !GameState.isComplete() || !Schedule.isPlayable();

    const readyStage = battery.querySelector(".stage--ready");
    if (readyStage && shouldScroll) {
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      readyStage.scrollIntoView({
        block: "center",
        behavior: reducedMotion ? "auto" : "smooth",
      });
    }
  }

  return { renderAll, resetAtmosphere };
})();
