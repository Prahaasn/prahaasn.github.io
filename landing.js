"use strict";

document.addEventListener("DOMContentLoaded", setupLanding);

function setupLanding() {
  const find = selector => document.querySelector(selector);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const menu = find(".menu");
  const links = find("#main-links");
  function showMenu(open) {
    menu.setAttribute("aria-expanded", open);
    links.classList.toggle("open", open);
  }
  menu.hidden = false;
  document.addEventListener("click", event => showMenu(menu.contains(event.target) && !links.classList.contains("open")));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && links.classList.contains("open")) {
      showMenu(false);
      menu.focus();
    }
  });

  // The paths stretch with the hero. Keep the paper proportions fixed.
  new ResizeObserver(([entry]) => {
    const {width, height} = entry.contentRect;
    if (height) find(".flights").style.setProperty("--paper-scale", width * 500 / (height * 440));
  }).observe(find(".west"));

  const motion = find(".motion");
  const globe = find(".globe canvas");
  let inView = false;
  let paused = false;
  let draw;
  let angle = .55;
  let frame;
  let previous;

  function spin(time) {
    if (time - previous >= 1000 / 30) {
      angle -= (time - previous) * .00012;
      previous = time;
      draw(angle);
    }
    frame = requestAnimationFrame(spin);
  }

  function updateMotion() {
    cancelAnimationFrame(frame);
    document.body.classList.toggle("paused", paused);
    if (draw && inView && !document.hidden && !paused && !reduced.matches) {
      previous = performance.now();
      frame = requestAnimationFrame(spin);
    }
  }

  document.body.classList.add("animated");
  motion.hidden = false;
  motion.addEventListener("click", () => {
    paused = !paused;
    motion.title = paused ? "Resume animations" : "Pause animations";
    motion.setAttribute("aria-label", motion.title);
    motion.querySelector("use").setAttribute("href", paused ? "#play" : "#pause");
    updateMotion();
  });
  reduced.addEventListener("change", updateMotion);
  document.addEventListener("visibilitychange", updateMotion);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    updateMotion();
  }).observe(globe);

  const sceneObserver = new IntersectionObserver(entries => {
    for (const entry of entries) entry.target.classList.toggle("offscreen", !entry.isIntersecting);
  });
  document.querySelectorAll(".flights, .illustration").forEach(scene => sceneObserver.observe(scene));

  fetch("./land.json").then(response => response.json()).then(rows => {
    draw = makeGlobe(globe, rows);
    draw(angle);
    globe.parentElement.classList.add("ready");
    updateMotion();
  }).catch(() => { globe.hidden = true; });
}

function makeGlobe(canvas, rows) {
  // Natural Earth 1:110m land, sampled at odd latitudes from 89°S to 89°N.
  // Each row contains pairs of coastline longitudes, west to east.
  const ctx = canvas.getContext("2d");
  const unit = Math.PI / 180;
  const points = [];
  rows.forEach((edges, index) => {
    const latitude = (index * 2 - 89) * unit;
    const radius = Math.cos(latitude);
    const spacing = 2.1 / radius;
    for (let longitude = -180; longitude < 180; longitude += spacing) {
      for (let i = 0; i < edges.length; i += 2) {
        if (longitude >= edges[i] && longitude < edges[i + 1]) {
          points.push([radius * Math.sin(longitude * unit), Math.sin(latitude), radius * Math.cos(longitude * unit)]);
          break;
        }
      }
    }
  });

  ctx.setTransform(278, 0, 0, 278, 280, 280);
  ctx.strokeStyle = "#bdd2ff";
  ctx.lineWidth = .004;
  ctx.fillStyle = "#416fdb";
  return angle => {
    ctx.clearRect(-1.1, -1.1, 2.2, 2.2);
    ctx.beginPath();
    for (let lat = -75; lat <= 75; lat += 15) {
      ctx.moveTo(-Math.cos(lat * unit), Math.sin(lat * unit));
      ctx.lineTo(Math.cos(lat * unit), Math.sin(lat * unit));
    }
    const rotation = ((angle / unit) % 20 + 20) % 20;
    for (let lon = -90; lon < 90; lon += 20) {
      const x = Math.sin((lon + rotation) * unit);
      ctx.moveTo(0, -1);
      ctx.ellipse(0, 0, Math.abs(x), 1, 0, -Math.PI / 2, Math.PI / 2, x < 0);
    }
    ctx.stroke();
    const sin = Math.sin(angle);
    const cos = Math.cos(angle);
    ctx.beginPath();
    for (const [x, y, z] of points) {
      const depth = z * cos - x * sin;
      if (depth <= 0) continue;
      const left = x * cos + z * sin;
      const size = .007 + depth * .006;
      ctx.moveTo(left + size, -y);
      ctx.arc(left, -y, size, 0, Math.PI * 2);
    }
    ctx.fill();
  };
}
