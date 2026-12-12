/* Decorative particle layer above the app, below the modal dialogs. */
const Effects = (() => {
  const canvas = document.getElementById("effects-canvas");
  const context = canvas ? canvas.getContext("2d") : null;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const MAX_PARTICLES = 220;
  const MAX_DPR = 2;

  let particles = [];
  let frameHandle = null;
  let lastFrame = 0;

  function resize() {
    if (!canvas || !context) return;
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function add(next) {
    if (!context || reducedMotion.matches) return;
    particles = particles.concat(next);
    if (particles.length > MAX_PARTICLES) {
      particles = particles.slice(particles.length - MAX_PARTICLES);
    }
    start();
  }

  function burst(x, y) {
    const next = [];
    for (let i = 0; i < 28; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 80 + Math.random() * 260;
      const life = 0.45 + Math.random() * 0.4;
      next.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        gravity: 320,
        life,
        maxLife: life,
        size: 1.2 + Math.random() * 1.8,
        color: Math.random() < 0.35 ? "#fff6d5" : "#f5b942",
        kind: "spark",
      });
    }
    add(next);
  }

  function smoke(x, y) {
    const next = [];
    for (let i = 0; i < 14; i += 1) {
      const life = 0.8 + Math.random() * 0.6;
      next.push({
        x: x + (Math.random() - 0.5) * 28,
        y: y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 30,
        vy: -20 - Math.random() * 45,
        gravity: -25,
        life,
        maxLife: life,
        size: 5 + Math.random() * 8,
        color: "rgba(178, 180, 194, 0.55)",
        kind: "smoke",
      });
    }
    add(next);
  }

  function draw(particle) {
    const progress = 1 - particle.life / particle.maxLife;
    const alpha = Math.max(0, Math.min(1, 1 - progress));
    context.globalAlpha = particle.kind === "smoke" ? alpha * 0.6 : alpha;
    context.fillStyle = particle.color;
    if (particle.kind === "smoke") {
      context.beginPath();
      context.arc(particle.x, particle.y, particle.size + progress * 14, 0, Math.PI * 2);
      context.fill();
    } else {
      context.fillRect(particle.x, particle.y, particle.size, particle.size);
    }
  }

  function step(timestamp) {
    frameHandle = null;
    if (!context || reducedMotion.matches || document.hidden) return;
    const delta = Math.min(0.04, Math.max(0, (timestamp - lastFrame) / 1000));
    lastFrame = timestamp;

    context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    particles.forEach((particle) => {
      particle.life -= delta;
      particle.vx *= 0.985;
      particle.vy = particle.vy * 0.985 + particle.gravity * delta;
      particle.x += particle.vx * delta;
      particle.y += particle.vy * delta;
      draw(particle);
    });
    context.globalAlpha = 1;
    particles = particles.filter((particle) => particle.life > 0);

    if (particles.length > 0) {
      frameHandle = window.requestAnimationFrame(step);
    } else {
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  function start() {
    if (!context || reducedMotion.matches || document.hidden) return;
    if (frameHandle !== null) return;
    lastFrame = window.performance.now();
    frameHandle = window.requestAnimationFrame(step);
  }

  function stopAndClear() {
    if (frameHandle !== null) {
      window.cancelAnimationFrame(frameHandle);
      frameHandle = null;
    }
    particles = [];
    if (context) context.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }

  if (canvas && context) {
    resize();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        if (frameHandle !== null) {
          window.cancelAnimationFrame(frameHandle);
          frameHandle = null;
        }
      } else if (particles.length > 0) {
        start();
      }
    });
    if (reducedMotion.addEventListener) {
      reducedMotion.addEventListener("change", (event) => {
        if (event.matches) stopAndClear();
        else if (particles.length > 0) start();
      });
    }
  }

  return { burst, smoke };
})();
