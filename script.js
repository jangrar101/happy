// 2026 shatter -> 2027 reveal -> New Year wishes
const $ = (id) => document.getElementById(id);
const stage = $("yearStage");
const transformBtn = $("transformBtn");
let transformed = false;

function burst2026() {
  const oldYear = $("year2026");
  const stageRect = stage.getBoundingClientRect();
  const oldRect = oldYear.getBoundingClientRect();
  const pieces = 100;
  for (let i = 0; i < pieces; i++) {
    const p = document.createElement("span");
    p.className = "particle";
    const x = oldRect.left - stageRect.left + Math.random() * oldRect.width;
    const y = oldRect.top - stageRect.top + Math.random() * oldRect.height;
    p.style.left = `${x}px`;
    p.style.top = `${y}px`;
    stage.appendChild(p);
    const angle = Math.random() * Math.PI * 2;
    const distance = 100 + Math.random() * 420;
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance - (60 + Math.random() * 130);
    const spin = (Math.random() - 0.5) * 900;
    const duration = 2200 + Math.random() * 1400;
    p.animate(
      [
        { transform: "translate(0,0) rotate(0deg) scale(1)", opacity: 1 },
        {
          transform: `translate(${dx}px,${dy}px) rotate(${spin}deg) scale(.1)`,
          opacity: 0,
        },
      ],
      { duration, easing: "cubic-bezier(.12,.7,.2,1)", fill: "forwards" },
    );
    setTimeout(() => p.remove(), duration + 50);
  }
}

transformBtn.addEventListener("click", () => {
  if (transformed) return;
  transformed = true;
  transformBtn.disabled = true;
  transformBtn.textContent = "Watch the magic...";
  stage.classList.add("shattering");
  burst2026();
  $("introLine").textContent =
    "Let the old year scatter... make room for something new.";
  setTimeout(() => {
    $("year2027").classList.add("show");
    $("introLine").textContent = "2026 has fallen away. Welcome, 2027!";
    transformBtn.style.display = "none";
    $("afterTransform").classList.add("reveal");
  }, 2600);
});

$("wishBtn").addEventListener("click", () => {
  $("wishContent").classList.add("reveal");
  $("wishContent").scrollIntoView({ behavior: "smooth", block: "start" });
});

// Subtle background stars
for (let i = 0; i < 55; i++) {
  const s = document.createElement("span");
  s.className = "spark";
  s.style.left = `${Math.random() * 100}%`;
  s.style.top = `${Math.random() * 100}%`;
  s.style.animationDelay = `${Math.random() * 3}s`;
  $("stars").appendChild(s);
}

// Countdown target is local midnight at the start of 2027.
const target = new Date(2027, 0, 1, 0, 0, 0);
function updateCountdown() {
  const diff = target.getTime() - Date.now();
  if (diff <= 0) {
    ["days", "hours", "minutes", "seconds"].forEach(
      (id) => ($(id).textContent = "00"),
    );
    $("countdownNote").textContent =
      "Happy New Year 2027! The new chapter has begun.";
    return;
  }
  $("days").textContent = String(Math.floor(diff / 86400000)).padStart(3, "0");
  $("hours").textContent = String(Math.floor(diff / 3600000) % 24).padStart(
    2,
    "0",
  );
  $("minutes").textContent = String(Math.floor(diff / 60000) % 60).padStart(
    2,
    "0",
  );
  $("seconds").textContent = String(Math.floor(diff / 1000) % 60).padStart(
    2,
    "0",
  );
}
updateCountdown();
setInterval(updateCountdown, 1000);

const wish =
  "Happy New Year 2027! May this year bring you new hopes, beautiful memories, good health, success and countless reasons to smile. Wishing you a wonderful year ahead!";
$("copyBtn").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(wish);
    $("actionStatus").textContent = "Wish copied to clipboard!";
  } catch {
    $("actionStatus").textContent = "Copy is unavailable in this browser.";
  }
});
$("shareBtn").addEventListener("click", async () => {
  try {
    if (navigator.share)
      await navigator.share({ title: "Happy New Year 2027", text: wish });
    else {
      await navigator.clipboard.writeText(wish);
      $("actionStatus").textContent =
        "Wish copied; sharing is unavailable here.";
    }
  } catch (err) {
    if (err.name !== "AbortError")
      $("actionStatus").textContent = "Unable to share right now.";
  }
});

// Browser-local resolution list
const storageKey = "new-year-2027-resolutions";
let resolutions = [];
try {
  resolutions = JSON.parse(localStorage.getItem(storageKey) || "[]");
  if (!Array.isArray(resolutions)) resolutions = [];
} catch {}
function saveResolutions() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(resolutions));
  } catch {
    $("actionStatus").textContent =
      "Browser storage is unavailable; resolutions may not persist.";
  }
}
function renderResolutions() {
  const list = $("resolutionList");
  list.replaceChildren();
  resolutions.forEach((value, index) => {
    const li = document.createElement("li");
    li.className =
      "glass rounded-2xl px-4 py-3 flex items-center justify-between gap-3";
    const span = document.createElement("span");
    span.className = "text-sm text-white/80 break-words";
    span.textContent = value;
    const remove = document.createElement("button");
    remove.className = "outline-btn rounded-full px-3 py-1 text-xs shrink-0";
    remove.textContent = "Remove";
    remove.addEventListener("click", () => {
      resolutions.splice(index, 1);
      saveResolutions();
      renderResolutions();
    });
    li.append(span, remove);
    list.appendChild(li);
  });
}
$("resolutionForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const value = $("resolutionInput").value.trim();
  if (!value) return;
  resolutions.push(value);
  saveResolutions();
  renderResolutions();
  $("resolutionInput").value = "";
});
renderResolutions();

// Fireworks animation
const fx = $("fx"),
  ctx = fx.getContext("2d");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
let sparks = [],
  running = false;
function sizeFx() {
  fx.width = innerWidth;
  fx.height = innerHeight;
}
sizeFx();
addEventListener("resize", sizeFx);
function firework(
  x = Math.random() * fx.width,
  y = fx.height * (0.12 + Math.random() * 0.4),
) {
  if (calm) return;
  const hue = [42, 48, 330, 195, 270][Math.floor(Math.random() * 5)];
  for (let i = 0; i < 60; i++) {
    const a = (Math.PI * 2 * i) / 60,
      v = 1.5 + Math.random() * 3.5;
    sparks.push({
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      life: 1,
      hue,
    });
  }
  if (!running) {
    running = true;
    requestAnimationFrame(drawFx);
  }
}
function drawFx() {
  ctx.clearRect(0, 0, fx.width, fx.height);
  sparks = sparks.filter((s) => s.life > 0);
  for (const s of sparks) {
    s.x += s.vx;
    s.y += s.vy;
    s.vx *= 0.97;
    s.vy = s.vy * 0.97 + 0.045;
    s.life -= 0.014;
    ctx.fillStyle = `hsla(${s.hue},100%,72%,${Math.max(s.life, 0)})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, 2.2, 0, 7);
    ctx.fill();
  }
  if (sparks.length) requestAnimationFrame(drawFx);
  else running = false;
}
function show(count) {
  for (let i = 0; i < count; i++) setTimeout(firework, i * 350);
}
transformBtn.addEventListener("click", () => setTimeout(() => show(8), 2600), {
  once: true,
});
$("wishBtn").addEventListener("click", () => show(5));
document.addEventListener("click", (e) => {
  if (transformed && !e.target.closest("button,input"))
    firework(e.clientX, e.clientY);
});

// Photo gallery: photos/photo1.jpg ... photo6.jpg with extension fallback
function addPhoto(basePath) {
  const exts = [".jpg", ".jpeg", ".png", ".webp"];
  let idx = 0;
  const img = document.createElement("img");
  img.className = "photo";
  img.alt = "Meri yaadein";
  img.onerror = () => {
    idx += 1;
    if (idx < exts.length) img.src = `${basePath}${exts[idx]}`;
    else img.remove();
  };
  img.src = `${basePath}${exts[0]}`;
  $("gallery").appendChild(img);
}
for (let i = 1; i <= 6; i++) addPhoto(`photos/photo${i}`);
$("photoInput").addEventListener("change", (e) => {
  [...e.target.files].forEach((f) => {
    const img = document.createElement("img");
    img.className = "photo";
    img.alt = "Meri yaadein";
    img.src = URL.createObjectURL(f);
    $("gallery").appendChild(img);
  });
  e.target.value = "";
});
