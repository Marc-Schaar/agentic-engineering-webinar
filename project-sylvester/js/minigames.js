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

  // The board is already solved when this runs; only the save failed. Offer a
  // retry instead of leaving the player without a way forward.
  function offerSaveRetry(root, handlers) {
    const retry = document.createElement("button");
    retry.type = "button";
    retry.className = "button button--ghost speedclick__retry";
    retry.textContent = "Erneut speichern";
    retry.addEventListener("click", () => {
      Sound.play("ui");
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
      Sound.play("ui");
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
        Sound.play("ui");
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
      Sound.play("ui");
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
          if (saved === false) offerSaveRetry(root, handlers);
        });
      }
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

  function renderMemory(container, stage, handlers) {
    const pairs = Array.isArray(stage.pairs) ? stage.pairs : [];

    const root = document.createElement("div");
    root.className = "memory";

    const instruction = document.createElement("p");
    instruction.className = "memory__instruction";
    instruction.id = "memory-instruction";
    instruction.textContent =
      stage.instruction || "Decke zwei Karten auf — gleiche Paare bleiben offen.";

    const grid = document.createElement("div");
    grid.className = "memory__grid";
    grid.setAttribute("role", "group");
    grid.setAttribute("aria-describedby", "memory-instruction");

    const status = document.createElement("p");
    status.className = "memory__status";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");

    root.append(instruction, grid, status);
    container.appendChild(root);

    if (pairs.length === 0) {
      status.textContent = "Diese Stufe hat keine Karten.";
      return;
    }

    const deck = [];
    pairs.forEach((pair, pairId) => {
      deck.push({ ...pair, pairId }, { ...pair, pairId });
    });

    let first = null;
    let lock = false;
    let matchedPairs = 0;
    let flipTimer = null;

    function setStatus(message) {
      if (status.textContent !== message) status.textContent = message;
    }

    function reveal(entry) {
      entry.revealed = true;
      entry.button.classList.add("memory__card--revealed");
      entry.button.setAttribute("aria-pressed", "true");
      entry.button.setAttribute(
        "aria-label",
        "Karte " + entry.index + ", aufgedeckt: " + entry.card.label
      );
    }

    function conceal(entry) {
      entry.revealed = false;
      entry.button.classList.remove("memory__card--revealed");
      entry.button.setAttribute("aria-pressed", "false");
      entry.button.setAttribute(
        "aria-label",
        "Karte " + entry.index + ", verdeckt"
      );
    }

    function handleCard(entry) {
      if (lock || entry.matched || entry.revealed) return;
      reveal(entry);
      Sound.play("flip");

      if (!first) {
        first = entry;
        setStatus("Karte " + entry.index + " aufgedeckt.");
        return;
      }

      const second = entry;
      if (first.card.pairId === second.card.pairId) {
        first.matched = true;
        second.matched = true;
        [first, second].forEach((match) => {
          match.button.classList.add(
            "memory__card--matched",
            "memory__card--sparkle"
          );
          match.button.setAttribute(
            "aria-label",
            "Karte " + match.index + ", gefunden: " + match.card.label
          );
        });
        matchedPairs += 1;
        first = null;
        Sound.play("match");
        setStatus(
          "Paar gefunden: " +
            second.card.label +
            " (" +
            matchedPairs +
            " von " +
            pairs.length +
            ")."
        );

        if (matchedPairs === pairs.length) {
          lock = true;
          entries.forEach((entryItem) => {
            entryItem.button.disabled = true;
          });
          setStatus("Alle Paare gefunden!");
          Promise.resolve(handlers.onCorrect()).then((saved) => {
            if (saved === false) offerSaveRetry(root, handlers);
          });
        }
        return;
      }

      lock = true;
      Sound.play("mismatch");
      setStatus("Kein Paar — die Karten drehen sich gleich wieder um.");
      flipTimer = window.setTimeout(() => {
        flipTimer = null;
        conceal(first);
        conceal(second);
        first = null;
        lock = false;
        setStatus("Versuch's noch einmal.");
        // Only restore focus if the player has not moved on in the meantime.
        if (grid.contains(document.activeElement)) second.button.focus();
      }, 900);
    }

    const entries = shuffle(deck).map((card, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "memory__card";
      button.setAttribute("aria-pressed", "false");
      button.setAttribute("aria-label", "Karte " + (index + 1) + ", verdeckt");
      button.innerHTML =
        '<span class="memory__face memory__face--back" aria-hidden="true">✦</span>' +
        '<span class="memory__face memory__face--front" aria-hidden="true">' +
        card.icon +
        "</span>";

      const entry = {
        card,
        index: index + 1,
        button,
        revealed: false,
        matched: false,
      };
      button.addEventListener("click", () => handleCard(entry));
      grid.appendChild(button);
      return entry;
    });

    setStatus(entries.length + " Karten — finde " + pairs.length + " Paare.");

    cleanupFn = () => {
      if (flipTimer !== null) {
        window.clearTimeout(flipTimer);
        flipTimer = null;
      }
    };
  }

  function renderSequence(container, stage, handlers) {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const durationMs = Math.max(1500, Number(stage.fuseDurationMs) || 4000);
    const windowMs = Math.max(200, Number(stage.windowMs) || 800);
    const rawTarget = Number(stage.targetAtMs);
    const targetAtMs = Math.min(
      Math.max(
        Number.isFinite(rawTarget) ? rawTarget : durationMs * 0.8,
        windowMs / 2
      ),
      durationMs - windowMs / 2
    );
    const windowStartMs = targetAtMs - windowMs / 2;
    const windowEndMs = targetAtMs + windowMs / 2;
    const leadInMs = 800;
    const tickMs = 40;

    const root = document.createElement("div");
    root.className = "sequence";

    const instruction = document.createElement("p");
    instruction.className = "sequence__instruction";
    instruction.id = "sequence-instruction";
    instruction.textContent =
      stage.instruction ||
      "Drücke Zünden, sobald der Funke die goldene Marke erreicht.";

    const track = document.createElement("div");
    track.className = "sequence__track";
    track.setAttribute("aria-hidden", "true");

    const target = document.createElement("span");
    target.className = "sequence__target";
    target.style.left = (windowStartMs / durationMs) * 100 + "%";
    target.style.width = (windowMs / durationMs) * 100 + "%";

    const spark = document.createElement("span");
    spark.className = "sequence__spark";
    spark.style.left = "0%";

    track.append(target, spark);

    const status = document.createElement("p");
    status.className = "sequence__status";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");

    const ignite = document.createElement("button");
    ignite.type = "button";
    ignite.className = "button sequence__ignite";
    ignite.textContent = "Zünden";

    const actions = document.createElement("div");
    actions.className = "sequence__actions";
    actions.appendChild(ignite);

    const relaxedLabel = document.createElement("label");
    relaxedLabel.className = "switch sequence__relaxed";
    const relaxed = document.createElement("input");
    relaxed.type = "checkbox";
    relaxed.className = "switch__input";
    const relaxedText = document.createElement("span");
    relaxedText.className = "switch__label";
    relaxedText.textContent = "Ohne Zeitdruck";
    relaxedLabel.append(relaxed, relaxedText);

    root.append(instruction, track, status, actions, relaxedLabel);
    container.appendChild(root);

    let startedAt = 0;
    let tickHandle = null;
    let done = false;
    let announcedStart = false;
    let paused = reducedMotion;
    relaxed.checked = reducedMotion;

    function setStatus(message) {
      if (status.textContent !== message) status.textContent = message;
    }

    function paintSpark(positionMs) {
      const ratio = Math.min(1, Math.max(0, positionMs / durationMs));
      spark.style.left = ratio * 100 + "%";
    }

    function stopTicker() {
      if (tickHandle !== null) {
        window.clearInterval(tickHandle);
        tickHandle = null;
      }
    }

    function elapsedMs() {
      return window.performance.now() - startedAt;
    }

    function startAttempt() {
      if (done) return;
      stopTicker();
      paused = relaxed.checked;
      announcedStart = false;
      spark.classList.remove("sequence__spark--failed", "sequence__spark--lit");

      if (paused) {
        paintSpark(targetAtMs);
        setStatus("Der Funke wartet — zünde, wann du willst.");
        return;
      }

      startedAt = window.performance.now() + leadInMs;
      paintSpark(0);
      setStatus("Gleich geht's los …");
      tickHandle = window.setInterval(tick, tickMs);
    }

    function tick() {
      if (done || paused) return;
      const elapsed = elapsedMs();
      if (elapsed < 0) return;
      if (!announcedStart) {
        announcedStart = true;
        setStatus("Lunte brennt — zünde an der Marke.");
      }
      paintSpark(elapsed);
      if (elapsed > windowEndMs) {
        fail("Blindgänger — zu spät. Die Lunte ist durchgebrannt.", "burnout");
      }
    }

    function succeed(positionMs) {
      done = true;
      stopTicker();
      paintSpark(Math.min(Math.max(positionMs, 0), durationMs));
      ignite.disabled = true;
      relaxed.disabled = true;
      spark.classList.add("sequence__spark--lit");
      Sound.play("ignite");
      // The quiz feedback announces the result; keep this live region quiet.
      setStatus("");
      Promise.resolve(handlers.onCorrect()).then((saved) => {
        if (saved === false) offerSaveRetry(root, handlers);
      });
    }

    function fail(message, sound) {
      if (done) return;
      done = true;
      stopTicker();
      ignite.disabled = true;
      relaxed.disabled = true;
      spark.classList.add("sequence__spark--failed");
      Sound.play(sound || "wrong");
      // The quiz feedback announces the miss; don't repeat it in a second
      // aria-live region.
      setStatus("");
      handlers.onWrong(message);

      const retry = document.createElement("button");
      retry.type = "button";
      retry.className = "button button--ghost speedclick__retry";
      retry.textContent = "Nochmal versuchen";
      retry.addEventListener("click", () => {
        Sound.play("ui");
        retry.remove();
        done = false;
        ignite.disabled = false;
        relaxed.disabled = false;
        if (typeof handlers.onRetry === "function") handlers.onRetry();
        startAttempt();
        ignite.focus();
      });
      actions.appendChild(retry);
      retry.focus();
    }

    function fire() {
      if (done) return;
      if (relaxed.checked) {
        succeed(targetAtMs);
        return;
      }

      const elapsed = elapsedMs();
      if (elapsed < windowStartMs) {
        fail("Blindgänger — zu früh! Warte auf die goldene Marke.");
        return;
      }
      if (elapsed > windowEndMs) {
        fail("Blindgänger — zu spät. Die Lunte ist durchgebrannt.", "burnout");
        return;
      }
      succeed(elapsed);
    }

    ignite.addEventListener("click", fire);

    relaxed.addEventListener("change", () => {
      if (done) return;
      Sound.play("ui");
      done = false;
      if (typeof handlers.onRetry === "function") handlers.onRetry();
      startAttempt();
      ignite.focus();
    });

    startAttempt();
    ignite.focus();

    cleanupFn = () => {
      stopTicker();
    };
  }

  function render(container, stage, handlers) {
    cleanup();
    if (stage.type === "text") {
      renderText(container, stage, handlers);
    } else if (stage.type === "speedclick") {
      renderSpeedclick(container, stage, handlers);
    } else if (stage.type === "memory") {
      renderMemory(container, stage, handlers);
    } else if (stage.type === "sequence") {
      renderSequence(container, stage, handlers);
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
