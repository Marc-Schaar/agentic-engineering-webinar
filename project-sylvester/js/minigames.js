/* Renders the interactive part of text and speedclick stages. */
const Minigames = (() => {
  let cleanupFn = null;

  function normalize(value) {
    return String(value)
      .toLowerCase()
      .replace(/ß/g, "ss")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "");
  }

  function shuffle(items) {
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const swap = copy[i];
      copy[i] = copy[j];
      copy[j] = swap;
    }
    return copy;
  }

  function renderText(container, stage, handlers) {
    const form = document.createElement("form");
    form.className = "answer-form";
    form.noValidate = true;

    const label = document.createElement("label");
    label.className = "answer-form__label";
    label.htmlFor = "text-answer";
    label.textContent = "Deine Antwort";

    const row = document.createElement("div");
    row.className = "answer-form__row";

    const input = document.createElement("input");
    input.id = "text-answer";
    input.className = "answer-form__input";
    input.type = "text";
    input.autocomplete = "off";
    input.spellcheck = false;
    input.placeholder = stage.placeholder || "Antwort eintippen …";

    const submit = document.createElement("button");
    submit.className = "button";
    submit.type = "submit";
    submit.textContent = "Prüfen";

    row.append(input, submit);
    form.append(label, row);
    container.appendChild(form);

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const guess = normalize(input.value);
      if (!guess) {
        handlers.onWrong("Blindgänger — tippe zuerst eine Antwort ein.");
        input.focus();
        return;
      }

      const accepted = (stage.answers || []).some(
        (answer) => normalize(answer) === guess
      );

      if (accepted) {
        input.disabled = true;
        submit.disabled = true;
        // Save first; if persisting fails, let the player submit again.
        Promise.resolve(handlers.onCorrect()).then((saved) => {
          if (saved === false) {
            input.disabled = false;
            submit.disabled = false;
            input.focus();
            input.select();
          }
        });
        return;
      }

      input.setAttribute("aria-invalid", "true");
      input.classList.add("answer-form__input--wrong");
      handlers.onWrong("Blindgänger — versuch's noch mal!");
      input.select();
    });

    input.addEventListener("input", () => {
      input.removeAttribute("aria-invalid");
      input.classList.remove("answer-form__input--wrong");
    });

    input.focus();
  }

  function renderSpeedclick(container, stage, handlers) {
    const sequence = Array.isArray(stage.sequence) ? stage.sequence : [];
    const limitMs =
      Number(stage.timeLimitMs) || CONFIG.SPEEDCLICK_DEFAULT_LIMIT_MS;

    const root = document.createElement("div");
    root.className = "speedclick";

    const instruction = document.createElement("p");
    instruction.className = "speedclick__instruction";
    instruction.id = "speedclick-instruction";
    instruction.textContent = stage.instruction || "Klicke die Funken der Reihe nach an.";

    const meta = document.createElement("div");
    meta.className = "speedclick__meta";

    const timer = document.createElement("p");
    timer.className = "speedclick__timer";
    timer.id = "speedclick-timer";
    timer.textContent = "Noch keine Zeit gestartet";

    const relaxedLabel = document.createElement("label");
    relaxedLabel.className = "switch";
    const relaxed = document.createElement("input");
    relaxed.type = "checkbox";
    relaxed.className = "switch__input";
    const relaxedText = document.createElement("span");
    relaxedText.className = "switch__label";
    relaxedText.textContent = "Ohne Zeitdruck";
    relaxedLabel.append(relaxed, relaxedText);

    meta.append(timer, relaxedLabel);

    const grid = document.createElement("div");
    grid.className = "speedclick__items";
    grid.setAttribute("role", "group");
    grid.setAttribute("aria-describedby", "speedclick-instruction");

    const status = document.createElement("p");
    status.className = "speedclick__status";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");

    root.append(instruction, meta, grid, status);
    container.appendChild(root);

    const shuffled = shuffle(sequence);
    const buttons = shuffled.map((item) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "speedclick__item";
      button.innerHTML =
        '<span class="speedclick__icon" aria-hidden="true">' +
        item.icon +
        "</span>" +
        '<span class="speedclick__label">' +
        item.label +
        "</span>";
      button.setAttribute("aria-label", item.label);
      button.addEventListener("click", () => handleClick(button, item));
      grid.appendChild(button);
      return { button, item };
    });

    if (shuffled.length === 0) {
      status.textContent = "Diese Stufe hat keine Funken zum Zünden.";
    }

    let nextIndex = 0;
    let attemptStarted = false;
    let remainingMs = limitMs;
    let tickStart = 0;
    let tickHandle = null;
    let finished = false;
    let timedOut = false;

    function formatSeconds(ms) {
      return (Math.max(0, ms) / 1000).toFixed(1).replace(".", ",") + " s";
    }

    function paintTimer() {
      if (relaxed.checked) {
        timer.textContent = "Ohne Zeitdruck";
      } else if (timedOut) {
        timer.textContent = "Zeit abgelaufen";
      } else if (!attemptStarted) {
        timer.textContent = "Zeitlimit: " + formatSeconds(remainingMs);
      } else {
        timer.textContent = "Zeit: " + formatSeconds(remainingMs);
      }
    }

    function setStatus(message) {
      if (status.textContent !== message) {
        status.textContent = message;
      }
    }

    function stopTicker() {
      if (tickHandle !== null) {
        window.clearInterval(tickHandle);
        tickHandle = null;
      }
    }

    function fail(message) {
      if (finished) return;
      finished = true;
      stopTicker();
      buttons.forEach(({ button }) => {
        button.disabled = true;
      });
      handlers.onWrong(message);
      addRetry();
    }

    function addRetry() {
      const retry = document.createElement("button");
      retry.type = "button";
      retry.className = "button button--ghost speedclick__retry";
      retry.textContent = "Nochmal versuchen";
      retry.addEventListener("click", () => {
        retry.remove();
        finished = false;
        nextIndex = 0;
        attemptStarted = false;
        timedOut = false;
        remainingMs = limitMs;
        relaxed.checked = false;
        setStatus("");
        if (typeof handlers.onRetry === "function") handlers.onRetry();
        buttons.forEach(({ button }) => {
          button.disabled = false;
          button.classList.remove("speedclick__item--done", "speedclick__item--wrong");
        });
        paintTimer();
        const first = buttons.find(({ button }) => !button.disabled);
        if (first) first.button.focus();
      });
      root.appendChild(retry);
      retry.focus();
    }

    function tick() {
      if (relaxed.checked || !attemptStarted || finished) return;
      const now = window.performance.now();
      remainingMs -= now - tickStart;
      tickStart = now;

      if (remainingMs <= 5000 && remainingMs > 0) {
        setStatus("Noch " + Math.ceil(remainingMs / 1000) + " Sekunden!");
      }

      if (remainingMs <= 0) {
        remainingMs = 0;
        timedOut = true;
        paintTimer();
        fail("Blindgänger — die Zeit ist abgelaufen.");
        return;
      }

      paintTimer();
    }

    function startTimer() {
      if (relaxed.checked || finished) return;
      attemptStarted = true;
      tickStart = window.performance.now();
      stopTicker();
      tickHandle = window.setInterval(tick, 100);
    }

    function handleClick(button, item) {
      if (finished) return;
      if (!attemptStarted) startTimer();

      const expected = sequence[nextIndex];
      if (!expected || item.label !== expected.label) {
        button.classList.add("speedclick__item--wrong");
        fail("Blindgänger — falscher Funke! Versuch's noch mal.");
        return;
      }

      button.classList.add("speedclick__item--done");
      button.disabled = true;
      nextIndex += 1;
      setStatus(nextIndex + " von " + sequence.length + " Funken gezündet");

      if (nextIndex >= sequence.length) {
        finished = true;
        stopTicker();
        buttons.forEach(({ button: other }) => {
          other.disabled = true;
        });
        Promise.resolve(handlers.onCorrect()).then((saved) => {
          if (saved === false) addSaveRetry();
        });
      }
    }

    function addSaveRetry() {
      const retry = document.createElement("button");
      retry.type = "button";
      retry.className = "button button--ghost speedclick__retry";
      retry.textContent = "Erneut speichern";
      retry.addEventListener("click", () => {
        retry.disabled = true;
        Promise.resolve(handlers.onCorrect()).then((saved) => {
          if (saved === false) {
            retry.disabled = false;
            retry.focus();
          } else {
            retry.remove();
          }
        });
      });
      root.appendChild(retry);
      retry.focus();
    }

    relaxed.addEventListener("change", () => {
      if (relaxed.checked) {
        setStatus("");
        if (attemptStarted && !finished) {
          const now = window.performance.now();
          remainingMs -= now - tickStart;
          stopTicker();
        }
      } else {
        if (attemptStarted) startTimer();
      }
      paintTimer();
    });

    paintTimer();

    cleanupFn = () => {
      stopTicker();
    };

    const firstButton = buttons[0];
    if (firstButton) firstButton.button.focus();
  }

  function render(container, stage, handlers) {
    cleanup();
    if (stage.type === "text") {
      renderText(container, stage, handlers);
    } else if (stage.type === "speedclick") {
      renderSpeedclick(container, stage, handlers);
    }
  }

  function cleanup() {
    if (cleanupFn) {
      cleanupFn();
      cleanupFn = null;
    }
  }

  return { render, cleanup };
})();
