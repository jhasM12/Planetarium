/* Planetarium — starfield.js
   Middle-ground version: visible stars, not noisy.
   No mouse trail — the parallax is the only interaction.
   One slow laser sweep replaces the noisy cursor dots. */

const canvas = document.getElementById('sky-canvas');
const ctx = canvas.getContext('2d');

let width, height;
let stars = [];
let mouse = { x: -1000, y: -1000, targetX: 0, targetY: 0 };

const starColors = [
  '#ffffff',
  '#e2f1ff',
  '#c2ecff',
  '#00f0ff', // Laser Cyan
  '#00ff73', // Laser Green
  '#ffdf70'  // Warm celestial gold
];

function resize() {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
  initStars();
}

function initStars() {
  stars = [];
  // Middle-ground density: /3500 (was /5000 calmer, /2200 original)
  const totalStars = Math.floor((width * height) / 3500);

  for (let i = 0; i < totalStars; i++) {
    const isBrightCore = Math.random() < 0.05;
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: isBrightCore ? (Math.random() * 1.5 + 1.2) : (Math.random() * 0.9 + 0.3),
      color: starColors[Math.floor(Math.random() * starColors.length)],
      baseAlpha: Math.random() * 0.5 + 0.3, // brighter: 0.3–0.8
      twinkleSpeed: Math.random() * 0.02 + 0.008, // slower
      twinkleOffset: Math.random() * Math.PI * 2,
      isBrightCore: isBrightCore
    });
  }
}

window.addEventListener('resize', resize);
window.addEventListener('mousemove', (e) => {
  mouse.targetX = e.clientX;
  mouse.targetY = e.clientY;
});

let time = 0;

function render() {
  time += 0.02;

  // Smooth mouse interpolation for parallax
  mouse.x += (mouse.targetX - mouse.x) * 0.04;
  mouse.y += (mouse.targetY - mouse.y) * 0.04;
  const offsetX = (mouse.x - width / 2) * 0.015;
  const offsetY = (mouse.y - height / 2) * 0.015;

  // Deep obsidian void clear
  ctx.fillStyle = '#02050b';
  ctx.fillRect(0, 0, width, height);

  // Faint central nebula glow
  const radialGlow = ctx.createRadialGradient(
    width / 2, height / 2, 40,
    width / 2, height / 2, Math.max(width, height) * 0.65
  );
  radialGlow.addColorStop(0, 'rgba(0, 240, 255, 0.035)');
  radialGlow.addColorStop(0.4, 'rgba(0, 255, 115, 0.02)');
  radialGlow.addColorStop(1, 'rgba(2, 5, 11, 0)');
  ctx.fillStyle = radialGlow;
  ctx.fillRect(0, 0, width, height);

  // One slow laser sweep: a faint diagonal beam, rotating very slowly
  const sweepAngle = time * 0.05;
  const cx = width / 2;
  const cy = height / 2;
  const len = Math.max(width, height);
  const dx = Math.cos(sweepAngle) * len;
  const dy = Math.sin(sweepAngle) * len;
  const beam = ctx.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy);
  beam.addColorStop(0, 'rgba(0, 240, 255, 0)');
  beam.addColorStop(0.5, 'rgba(0, 240, 255, 0.12)');
  beam.addColorStop(1, 'rgba(0, 255, 115, 0)');
  ctx.strokeStyle = beam;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - dx, cy - dy);
  ctx.lineTo(cx + dx, cy + dy);
  ctx.stroke();

  // Render stars
  for (let star of stars) {
    const currentAlpha = Math.sin(time * star.twinkleSpeed * 60 + star.twinkleOffset);
    const dynamicAlpha = Math.min(1, Math.max(0.1, star.baseAlpha + currentAlpha * 0.3));

    const px = star.x + offsetX * star.radius;
    const py = star.y + offsetY * star.radius;

    ctx.beginPath();
    ctx.arc(px, py, star.radius, 0, Math.PI * 2);
    ctx.fillStyle = star.color;
    ctx.globalAlpha = dynamicAlpha;

    if (star.isBrightCore) {
      ctx.shadowBlur = 10;
      ctx.shadowColor = star.color;
    } else {
      ctx.shadowBlur = 0;
    }

    ctx.fill();
  }

  // Reset context settings
  ctx.shadowBlur = 0;
  ctx.globalAlpha = 1.0;

  requestAnimationFrame(render);
}

window.onload = function () {
  resize();
  render();
}