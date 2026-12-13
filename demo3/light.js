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
  const narrowView = matchMedia("(max-aspect-ratio: 5/4)");
  const firstAction = day.querySelector(".welcome .button");
  const cycle = ["sunset", "evening", "morning"];
  const durations = [10, 8, 12];
  const fadeSeconds = 2;
  const age = [0, 0, 0];
  const weights = [1, 0, 0];
  let fadeFrom;
  let phase = 0;
  let paused = reduceMotion.matches;
  let visible = true;
  let seconds = 0;
  let frame;
  let previous;
  let width;
  let height;
  let crops;
  let flight;

  const gulls = new Image();
  const hummingbird = new Image();
  const clamp = x => Math.min(1, Math.max(0, x));
  const smooth = x => x * x * (3 - 2 * x);

  function setLight(index) {
    fadeFrom = weights.slice();
    phase = index;
    age[index] = 0;
    lights.forEach(button => {
      button.setAttribute("aria-pressed", button.dataset.light === cycle[index]);
    });
    updateLight();
    paint();
  }
  lights.forEach(button => {
    button.addEventListener("click", () => setLight(cycle.indexOf(button.dataset.light)));
  });

  // The exposure and its wildlife share a clock, including interrupted fades.
  function updateLight() {
    ring.style.strokeDashoffset = 1 - age[phase] / durations[phase];
    if (!fadeFrom) return;
    const mix = paused ? 1 : smooth(clamp(age[phase] / fadeSeconds));
    weights.forEach((_, i) => {
      weights[i] = fadeFrom[i] * (1 - mix) + (i === phase ? mix : 0);
    });
    if (mix === 1) fadeFrom = null;
    // Morning covers dusk, which in turn covers the opaque sunset base.
    photos[1].style.opacity = weights[1] / (weights[0] + weights[1] || 1);
    photos[2].style.opacity = weights[2];
  }

  // Coordinates are in each photograph's native pixels. The canvas shares
  // the panorama's pan and zoom, so the bill stays on the blossom at any crop.
  function cover(photo) {
    const w = photo.naturalWidth || 1671;
    const h = photo.naturalHeight || 941;
    const scale = Math.max(width / w, height / h);
    const [x, y] = getComputedStyle(photo).objectPosition.split(" ").map(parseFloat);
    return { scale, left: (width - w * scale) * x / 100, top: (height - h * scale) * y / 100 };
  }

  // Plan around the buttons in landscape and below them on narrow screens.
  function flightPath({ left, scale }, sunset) {
    const narrow = narrowView.matches;
    const right = narrow ? width : firstAction.getBoundingClientRect().left;
    const start = sunset ? (narrow ? 413 : 460) : (narrow ? 664 : 438);
    const x = Math.min(start, (right - left) / scale - 154);
    const y = narrow ? 514 : 501;
    return { x, y };
  }

  // Each burst starts and ends on the spread-wing gliding pose.
  function wingFrame(t, bird) {
    for (const start of [3 + bird * .23, 7.3 + bird * .38, 11.6 + bird * .16]) {
      const beats = (t - start) * (2.55 + bird * .11);
      if (beats >= 0 && beats < 3 + bird % 2) return Math.floor(beats * 32) % 32;
    }
    return 0;
  }

  function drawGulls(t, sunset) {
    if (!gulls.naturalWidth) return;
    const start = flight[sunset ? 0 : 2];
    const dx = [0, 70, 115];
    const dy = [0, -22, 15];
    for (let i = 0; i < 3; i++) {
      const depth = 1 / (1 + t * (sunset ? .029 : .081) * [1, .84, .94][i]);
      // The morning flock recedes along a heading 10° left of the camera.
      // At sunset the birds cross the bay laterally toward the sun (257, 558).
      const x = start.x + dx[i] * depth - (sunset
        ? (start.x - 257) * t / durations[0]
        : 1120 * Math.tan(Math.PI / 18) * (1 - depth));
      const y = start.y + (sunset ? (542 - start.y) * t / durations[0] : 52 * (1 - depth)) +
        dy[i] * depth + Math.sin(.92 * t + i * 2.3) * 3;
      const size = (sunset ? 82 : 72) * [1, .74, .83][i] * depth;
      const n = wingFrame(t, i) + (sunset ? 32 : 0);
      sky.save();
      sky.translate(x, y);
      sky.rotate(.085 * Math.sin(t * .88 + i * 2.2));
      sky.drawImage(gulls, (n % 8) * 144, Math.floor(n / 8) * 144, 144, 144,
        -size / 2, -size / 2, size, size);
      sky.restore();
    }
  }

  // Time in Morning, bill tip x/y, feeding posture. Brief back-outs separate sips.
  const approach = [
    [6, 1690, 640, 0], [6.78, 898, 590, .32], [7.08, 866, 598, .55],
    [7.36, 873, 592, .55], [7.62, 838, 612, 1], [8.08, 838, 612, 1],
    [8.27, 852, 602, .72], [8.52, 838, 612, 1], [8.89, 838, 612, 1],
    [9.11, 864, 593, .55], [9.46, 834, 609, .74], [9.66, 813, 622, 1],
    [10.12, 813, 622, 1], [10.42, 858, 609, .48], [10.62, 862, 605, .29],
    [11.56, -185, 727, 0]
  ];
  function drawHummingbird(t) {
    if (!hummingbird.naturalWidth || t < 6 || t >= approach.at(-1)[0]) return;
    const j = approach.findIndex(point => point[0] > t);
    const a = approach[j - 1], b = approach[j];
    const fraction = (t - a[0]) / (b[0] - a[0]);
    const progress = j === 1 ? 1 - (1 - fraction) ** 3 :
      j === approach.length - 1 ? fraction ** 2 : smooth(fraction);
    const interpolate = k => a[k] + progress * (b[k] - a[k]);
    const pose = interpolate(3);
    const hover = 1 - pose;
    const x = interpolate(1) + hover * Math.sin(15 * t) * 2.1;
    const y = interpolate(2) + hover * Math.sin(10.8 * t) * 3.8;
    // Six head angles and 20 shutter-integrated samples of a measured wingbeat.
    const angle = Math.round(5 * pose);
    const n = angle * 20 + Math.floor(t * 44 * 20) % 20;
    const size = 156;
    sky.save();
    sky.translate(x, y);
    sky.rotate(.026 * Math.sin(t * 15) + .018 * Math.sin(t * 6) - (pose - angle / 5) * .38);
    sky.drawImage(hummingbird, n % 10 * 160, Math.floor(n / 10) * 160, 160, 160,
      -.205 * size, -.6 * size, size, size);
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
    const sunset = .3 * weights[0];
    const strength = weights[2] + sunset;
    if (!strength) return;
    // Tint only the visible sunset contribution, including mid-crossfade.
    const warmth = sunset / strength;
    const center = `rgb(255, ${240 - 60 * warmth}, ${189 - 102 * warmth})`;
    const edge = `rgba(255, ${209 - 92 * warmth}, ${140 - 110 * warmth}, 0)`;
    for (const grain of grains) {
      const t = (grain.start + seconds / grain.drift) % 1;
      const x = width * (t * .87 + Math.sin(seconds * .45 + grain.start) * .018);
      const y = height * (.58 + grain.altitude * .44)
        + 14 * Math.sin(seconds * .71 + grain.altitude * 15);
      const radius = (.65 + 2.25 * grain.depth) * (1 + .65 * warmth);
      const glow = sky.createRadialGradient(x, y, 0, x, y, radius);
      glow.addColorStop(0, center);
      glow.addColorStop(1, edge);
      sky.fillStyle = glow;
      sky.globalAlpha = strength * Math.sin(Math.PI * t) * (.38 + .3 * Math.sin(45 * t));
      sky.beginPath();
      sky.arc(x, y, radius, 0, 2 * Math.PI);
      sky.fill();
    }
    sky.globalAlpha = 1;
  }

  function paint() {
    if (!sky) return;
    sky.clearRect(0, 0, width, height);
    for (const i of [0, 2]) {
      if (!weights[i]) continue;
      const { left, top, scale } = crops[i];
      sky.save();
      sky.globalAlpha = weights[i];
      sky.translate(left, top);
      sky.scale(scale, scale);
      drawGulls(age[i], i === 0);
      if (i === 2) drawHummingbird(age[i]);
      sky.restore();
    }
    drawGarden();
  }

  function animate(now) {
    const dt = Math.max(0, Math.min((now - previous) / 1000, .1));
    previous = now;
    seconds += dt;
    for (let i = 0; i < age.length; i++) age[i] += dt;
    const t = age[phase];
    if (t >= durations[phase]) setLight((phase + 1) % cycle.length);
    else updateLight();

    const travel = clamp(window.scrollY / height);
    const zoom = 1.028 + .026 * Math.sin(seconds * .28 - 1.2) + travel * .09;
    layer.style.transform = `translateY(${travel * 24}%) scale(${zoom})`;
    paint();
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
    crops = photos.map(cover);
    flight = crops.map((crop, i) => flightPath(crop, i === 0));
    const ratio = Math.min(2, window.devicePixelRatio);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    sky?.scale(ratio, ratio);
    paint();
  }

  playback.addEventListener("click", () => {
    paused = !paused;
    updatePlayback();
  });
  reduceMotion.addEventListener("change", () => {
    paused = reduceMotion.matches;
    if (paused) layer.style.transform = "";
    updatePlayback();
  });
  document.addEventListener("visibilitychange", updatePlayback);
  const observer = new ResizeObserver(resize);
  observer.observe(day);
  observer.observe(firstAction);
  narrowView.addEventListener("change", resize);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updatePlayback();
  }).observe(day);
  photos.forEach(photo => photo.addEventListener("load", resize));
  gulls.onload = hummingbird.onload = paint;
  gulls.src = "gulls.webp";
  hummingbird.src = "hummingbird.webp";
  resize();
  updatePlayback();
})();
