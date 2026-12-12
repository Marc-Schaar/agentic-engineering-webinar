/* Midnight finale: three-phase canvas fireworks, optional sound, static fallback. */
const Finale = (() => {
  const dialog = document.getElementById("finale-dialog");
  const canvas = document.getElementById("finale-canvas");
  const soundButton = document.getElementById("finale-sound");
  const replayButton = document.getElementById("finale-replay");
  const closeButton = document.getElementById("finale-close");
  const greeting = document.getElementById("finale-greeting");

  const context = canvas.getContext("2d");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const PHASES = [
    { start: 0, colors: ["#ffd27a", "#f5b942", "#ff9f43"] },
    { start: 3000, colors: ["#6ee7d8", "#ff6fb5", "#8fb8ff"] },
    {
      start: 6000,
      colors: ["#ff5c8a", "#ffd166", "#6ee7b7", "#8b9dff", "#ff9f68"],
    },
  ];

  let particles = [];
  let frameHandle = null;
  let startedAt = 0;
  let lastSpawn = 0;
  let lastFrameTime = 0;
  let spawning = true;

  function paletteFor(elapsed) {
    let palette = PHASES[0].colors;
    PHASES.forEach((phase) => {
      if (elapsed >= phase.start) palette = phase.colors;
    });
    return palette;
  }

  function resizeCanvas() {
    const ratio = window.devicePixelRatio || 1;
    const width = dialog.clientWidth || window.innerWidth;
    const height = dialog.clientHeight || window.innerHeight;
    canvas.width = Math.floor(width * ratio);
    canvas.height = Math.floor(height * ratio);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function randomBetween(min, max) {
    return min + Math.random() * (max - min);
  }

  function spawnBurst(width, height, elapsed) {
    const palette = paletteFor(elapsed);
    const color = palette[Math.floor(Math.random() * palette.length)];
    const x = randomBetween(width * 0.1, width * 0.9);
    const y = randomBetween(height * 0.1, height * 0.58);
    const count = Math.floor(randomBetween(42, 74));
    const isWillow = elapsed >= PHASES[2].start && Math.random() < 0.35;

    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + randomBetween(-0.08, 0.08);
      const speed = randomBetween(1.4, isWillow ? 4.2 : 5.6);
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: randomBetween(0.85, 1.35),
        age: 0,
        color,
        size: randomBetween(1.1, 2.6),
        trail: isWillow ? 0.96 : 0.93,
      });
    }

    Sound.play("finaleBoom", { willow: isWillow });
  }

  function drawParticles(delta) {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    context.globalCompositeOperation = "source-over";
    context.fillStyle = "rgba(6, 8, 18, 0.22)";
    context.fillRect(0, 0, width, height);
    context.globalCompositeOperation = "lighter";

    particles = particles.filter((particle) => particle.age < particle.life);

    particles.forEach((particle) => {
      particle.age += delta;
      particle.vx *= particle.trail;
      particle.vy = particle.vy * particle.trail + 0.045 * delta * 60;
      particle.x += particle.vx * delta * 60;
      particle.y += particle.vy * delta * 60;

      const alpha = Math.max(0, 1 - particle.age / particle.life);
      context.globalAlpha = alpha;
      context.fillStyle = particle.color;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      context.fill();
    });

    context.globalAlpha = 1;
    context.globalCompositeOperation = "source-over";
  }
  function frame(now) {
    const elapsed = now - startedAt;
    const delta = Math.min((now - lastFrameTime) / 1000, 0.05);
    lastFrameTime = now;

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    if (spawning && elapsed < CONFIG.FINALE_DURATION_MS) {
      const interval = elapsed < 3000 ? 360 : elapsed < 6000 ? 260 : 190;
      if (now - lastSpawn > interval) {
        spawnBurst(width, height, elapsed);
        if (elapsed >= PHASES[2].start && Math.random() < 0.4) {
          spawnBurst(width, height, elapsed);
        }
        lastSpawn = now;
      }
    } else if (elapsed >= CONFIG.FINALE_DURATION_MS) {
      spawning = false;
    }

    drawParticles(delta);

    if (!spawning && particles.length === 0 && elapsed > CONFIG.FINALE_DURATION_MS) {
      frameHandle = null;
      return;
    }

    frameHandle = window.requestAnimationFrame(frame);
  }

  function startAnimation() {
    resizeCanvas();
    context.fillStyle = "rgba(6, 8, 18, 1)";
    context.fillRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    startedAt = window.performance.now();
    lastFrameTime = startedAt;
    lastSpawn = 0;
    spawning = true;
    particles = [];

    if (reducedMotion.matches) {
      dialog.classList.add("finale--reduced");
      return;
    }

    dialog.classList.remove("finale--reduced");
    frameHandle = window.requestAnimationFrame(frame);
  }

  function stopAnimation() {
    if (frameHandle !== null) {
      window.cancelAnimationFrame(frameHandle);
      frameHandle = null;
    }
    particles = [];
  }

  function paintSoundButton() {
    const enabled = Sound.isEnabled();
    soundButton.setAttribute("aria-pressed", enabled ? "true" : "false");
    soundButton.textContent = enabled ? "Ton ausschalten" : "Ton einschalten";
  }

  function open() {
    if (dialog.open) return;
    paintSoundButton();
    document.documentElement.classList.add("no-scroll");
    dialog.showModal();
    startAnimation();
    greeting.focus();

    if (reducedMotion.addEventListener) {
      reducedMotion.addEventListener("change", handleMotionChange);
    }
  }

  function handleMotionChange() {
    if (!dialog.open) return;
    stopAnimation();
    startAnimation();
  }

  function close() {
    stopAnimation();
    if (dialog.open) dialog.close();
  }

  function handleDialogClose() {
    stopAnimation();
    document.documentElement.classList.remove("no-scroll");
    if (reducedMotion.removeEventListener) {
      reducedMotion.removeEventListener("change", handleMotionChange);
    }
  }

  async function replay() {
    const confirmed = window.confirm(
      "Nochmal spielen? Der Fortschritt im Modus „" +
        Mode.label(GameState.getMode()) +
        "“ wird zurückgesetzt."
    );
    if (!confirmed) return;

    try {
      await GameState.reset();
    } catch (error) {
      window.alert(
        "Der Fortschritt konnte nicht zurückgesetzt werden — läuft der Datenserver?"
      );
      return;
    }

    Render.renderAll();
    close();
  }

  function toggleSound() {
    Sound.toggle();
  }

  function init() {
    paintSoundButton();
    soundButton.addEventListener("click", toggleSound);
    window.addEventListener("soundchange", paintSoundButton);
    replayButton.addEventListener("click", replay);
    closeButton.addEventListener("click", close);
    dialog.addEventListener("close", handleDialogClose);
    dialog.addEventListener("cancel", stopAnimation);
    window.addEventListener("resize", () => {
      if (dialog.open) resizeCanvas();
    });
  }

  return { init, open, close };
})();
