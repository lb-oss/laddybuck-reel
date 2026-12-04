// Laddybuck Inc. loader, built from the LB slate: corner marks draw in, the
// L and B wipe on, the glasses draw and blink, LADDYBUCK INC. tracks in, and
// the slate's fade bar fills while the project thumbnails preload.
// Click or press any key to skip. Reduced motion gets a short fade.
(() => {
  "use strict";

  const overlay = document.getElementById("intro");
  if (!overlay) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const MIN_MS = reduce ? 500 : 2300; // let the mark finish before the bar can complete
  const MAX_MS = 6000; // never hold the site hostage to a slow thumbnail
  const OUT_MS = 550;

  const bar = overlay.querySelector(".lb-bar i");
  const start = performance.now();
  let done = false, progress = 0;

  function finish() {
    if (done) return;
    done = true;
    bar.style.transform = "scaleX(1)";
    overlay.classList.add("blink");
    setTimeout(() => {
      overlay.classList.add("out");
      document.body.classList.add("intro-done");
      setTimeout(() => overlay.remove(), OUT_MS);
    }, reduce ? 0 : 260);
  }

  overlay.addEventListener("click", finish);
  document.addEventListener("keydown", finish, { once: true });
  requestAnimationFrame(() => overlay.classList.add("go"));

  // Bar shows real preload progress, eased, but can't finish before MIN_MS.
  function frame() {
    if (done) return;
    const t = performance.now() - start;
    const shown = Math.min(progress, t / MIN_MS);
    bar.style.transform = `scaleX(${shown.toFixed(3)})`;
    if ((progress >= 1 && t >= MIN_MS) || t >= MAX_MS) return finish();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  fetch("data.json")
    .then((r) => r.json())
    .then((data) => {
      const srcs = [...new Set(data.tracks.map((t) => t.thumb).filter(Boolean))];
      if (!srcs.length) return (progress = 1);
      let n = 0;
      srcs.forEach((src) => {
        const img = new Image();
        img.onload = img.onerror = () => { n += 1; progress = n / srcs.length; };
        img.src = src;
      });
    })
    .catch(() => (progress = 1));
})();
