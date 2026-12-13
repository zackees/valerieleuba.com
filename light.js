"use strict";

(() => {
  const day = document.querySelector(".day");
  const layer = day.querySelector(".panorama-layer");
  const canvas = layer.querySelector("canvas");
  const sky = canvas.getContext("2d");
  const playback = day.querySelector("#playback");
  const ring = playback.querySelector("circle + circle");
  const lights = [...day.querySelectorAll("[data-light]")];
  const photos = [...layer.querySelectorAll("img")];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const cycle = ["sunset", "evening", "morning"];
  const secondsPerView = 8;
  let phase = 0;
  let paused = reduceMotion.matches;
  let visible = true;
  let seconds = 0;
  let elapsed = 0;
  let frame;
  let previous;
  let width;
  let height;

  function setLight(index) {
    phase = index;
    elapsed = 0;
    ring.style.strokeDashoffset = 1;
    lights.forEach(button => {
      button.setAttribute("aria-pressed", button.dataset.light === cycle[index]);
    });
    // Keep the sunset layer opaque while the other exposures dissolve over it.
    photos[1].style.opacity = index === 1 ? 1 : 0;
    photos[2].style.opacity = index === 2 ? 1 : 0;
    if (paused) sky?.clearRect(0, 0, width, height);
  }
  lights.forEach(button => {
    button.addEventListener("click", () => setLight(cycle.indexOf(button.dataset.light)));
  });

  // Project the flight path onto the sky, even as the cover crop changes.
  function drawFlight() {
    const scale = Math.max(width / 16, height / 9);
    const narrow = width <= 740;
    const left = (width - scale * 16) * (narrow ? .55 : .46);
    const top = (height - scale * 9) * (narrow ? .5 : .62);
    sky.save();
    sky.translate(left, top);
    sky.scale(scale / 100, scale / 100);
    sky.fillStyle = "#18212b";
    for (let i = 0; i < 6; i++) {
      const distance = (seconds + 4 - i * .48) % 18 / 10;
      if (distance > 1) continue;
      const x = 805 - 660 * distance;
      const y = 496 - 15 * Math.sin(distance * Math.PI) + 13 * Math.sin(i * 2.5);
      const size = .8 + (i % 3) * .2 + distance * .55;
      const wing = 5.5 * Math.sin(12 * seconds + i * 2.2) * Math.max(Math.sin(seconds * 2 + i), .2);
      sky.save();
      sky.globalAlpha = Math.min(1, distance * 7, (1 - distance) * 7) * .77;
      sky.translate(x, y + Math.sin(seconds * 1.2 + i) * 4);
      sky.scale(size, size);
      sky.rotate(.16 * Math.sin(seconds * 2 + i));
      sky.beginPath();
      sky.moveTo(-9, wing);
      sky.quadraticCurveTo(-4, wing - 2, 0, -.5);
      sky.quadraticCurveTo(4, wing - 2, 9, wing);
      sky.quadraticCurveTo(4, wing - .55, 0, 1.8);
      sky.quadraticCurveTo(-4, wing - .55, -9, wing);
      sky.fill();
      sky.restore();
    }
    sky.restore();
  }

  // Soft particles catch light near the terrace at varying distances.
  const grains = Array.from({ length: 58 }, () => ({
    start: Math.random(),
    altitude: Math.random(),
    depth: Math.random(),
    drift: 12 + Math.random() * 16
  }));
  function drawGarden() {
    // Match the visible portion of each photo through the existing CSS fade.
    const morning = Number(getComputedStyle(photos[2]).opacity);
    const dusk = Number(getComputedStyle(photos[1]).opacity);
    const sunset = (1 - morning) * (1 - dusk);
    const strength = morning + .3 * sunset;
    if (!strength) return;
    for (const grain of grains) {
      const t = (grain.start + seconds / grain.drift) % 1;
      const x = width * (t * .87 + Math.sin(seconds * .45 + grain.start) * .018);
      const y = height * (.58 + grain.altitude * .44)
        + 14 * Math.sin(seconds * .71 + grain.altitude * 15);
      const radius = .65 + 2.25 * grain.depth;
      const glow = sky.createRadialGradient(x, y, 0, x, y, radius);
      glow.addColorStop(0, "#fff0bd");
      glow.addColorStop(1, "rgba(255, 209, 140, 0)");
      sky.fillStyle = glow;
      sky.globalAlpha = strength * Math.sin(Math.PI * t) * (.38 + .3 * Math.sin(45 * t));
      sky.beginPath();
      sky.arc(x, y, radius, 0, 2 * Math.PI);
      sky.fill();
    }
    sky.globalAlpha = 1;
  }

  function animate(now) {
    const dt = Math.min((now - previous) / 1000, .1);
    previous = now;
    seconds += dt;
    elapsed += dt;
    if (elapsed >= secondsPerView) setLight((phase + 1) % cycle.length);
    ring.style.strokeDashoffset = 1 - elapsed / secondsPerView;

    const travel = Math.min(1, Math.max(0, window.scrollY / height));
    const zoom = 1.028 + .026 * Math.sin(seconds * .28 - 1.2) + travel * .09;
    layer.style.transform = `translateY(${travel * 24}%) scale(${zoom})`;
    if (sky) {
      sky.clearRect(0, 0, width, height);
      drawFlight();
      drawGarden();
    }
    frame = requestAnimationFrame(animate);
  }

  function updatePlayback() {
    cancelAnimationFrame(frame);
    day.classList.toggle("paused", paused);
    playback.setAttribute("aria-label", paused ? "Play motion" : "Pause motion");
    if (!paused && visible && !document.hidden) {
      previous = performance.now();
      frame = requestAnimationFrame(animate);
    }
  }

  function resize() {
    width = layer.clientWidth;
    height = layer.clientHeight;
    const ratio = Math.min(2, window.devicePixelRatio);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    sky?.scale(ratio, ratio);
  }

  playback.addEventListener("click", () => {
    paused = !paused;
    updatePlayback();
  });
  reduceMotion.addEventListener("change", () => {
    paused = reduceMotion.matches;
    if (paused) {
      layer.style.transform = "";
      sky?.clearRect(0, 0, width, height);
    }
    updatePlayback();
  });
  document.addEventListener("visibilitychange", updatePlayback);
  new ResizeObserver(resize).observe(day);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updatePlayback();
  }).observe(day);
  resize();
  updatePlayback();
})();
