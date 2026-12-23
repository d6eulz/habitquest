/* HabitQuest (Projekt J) – Konfetti und hochzählender Punktestand (aus konfetti.js und punkte.js der Version 20.12.26F). */
const Animation = (function () {
  "use strict";

  /** Konfetti für Level-Aufstieg und neue Medaillen, ca. 4 Sekunden, ohne externe Bibliothek. */
  function konfetti(canvas) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const farben = ["#2563eb", "#15803d", "#f59e0b", "#db2777", "#7c3aed"];
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const teile = Array.from({ length: 140 }, () => ({
      x: Math.random() * canvas.width, y: -20 - Math.random() * canvas.height * 0.5,
      groesse: 6 + Math.random() * 6, tempo: 2 + Math.random() * 3, drift: -1 + Math.random() * 2,
      winkel: Math.random() * Math.PI, farbe: farben[Math.floor(Math.random() * farben.length)],
    }));
    const start = performance.now();
    function bild(zeit) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const t of teile) {
        t.y += t.tempo; t.x += t.drift; t.winkel += 0.1;
        ctx.save(); ctx.translate(t.x, t.y); ctx.rotate(t.winkel);
        ctx.fillStyle = t.farbe; ctx.fillRect(-t.groesse / 2, -t.groesse / 4, t.groesse, t.groesse / 2);
        ctx.restore();
      }
      if (zeit - start < 4000) requestAnimationFrame(bild);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    requestAnimationFrame(bild);
  }

  /** Lässt alle Zähler von data-von bis data-ziel laufen (Kopfzeile und Feier-Einblendung). */
  function punkteHochzaehlen() {
    const format = (n) => Math.round(n).toLocaleString("de-DE");
    document.querySelectorAll(".zaehler[data-von]").forEach((el) => {
      const von = Number(el.dataset.von), ziel = Number(el.dataset.ziel);
      if (ziel === von) return;      // zählt hoch (Gutschrift) oder runter (Einlösen)
      const dauer = 900, start = performance.now() + 250;
      el.textContent = format(von);
      function schritt(zeit) {
        const t = Math.min(1, Math.max(0, (zeit - start) / dauer));
        el.textContent = format(von + (ziel - von) * (1 - Math.pow(1 - t, 3)));
        if (t < 1) requestAnimationFrame(schritt);
        else { const p = el.closest(".punkte-anzeige"); if (p) { p.classList.remove("aufleuchten"); void p.offsetWidth; p.classList.add("aufleuchten"); } }
      }
      requestAnimationFrame(schritt);
    });
  }

  return { konfetti, punkteHochzaehlen };
})();
