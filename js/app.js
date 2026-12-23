/* HabitQuest (Projekt J) – Oberfläche und Abläufe der iPhone-Web-App.
 *
 * Entspricht app.py + templates/ der Version 20.12.26F, läuft aber komplett im Browser:
 * drei Ansichten („Heute“, „Neue Gewohnheit“, „Shop“), umgeschaltet über die Adresse (#/heute, #/neu, #/shop).
 */
(function () {
  "use strict";
  const L = window.Logik;
  const S = Speicher;
  const VERSION = "J-23.12.26b";

  // Symbol und Farbe je Bereich (reine Optik)
  const BEREICH_STIL = {
    "Bewegung": { symbol: "🏃", farbe: "orange" }, "Trinken": { symbol: "💧", farbe: "blau" },
    "Schlaf": { symbol: "🌙", farbe: "lila" }, "Ernährung": { symbol: "🥗", farbe: "gruen" },
    "Entspannung": { symbol: "🧘", farbe: "tuerkis" }, "Medikamente einnehmen": { symbol: "💊", farbe: "rosa" },
  };
  const MEDAILLEN_SPRUCH = {
    7: "Eine ganze Woche am Stück – der Anfang ist gemacht!",
    30: "Ein Monat! Aus einem Vorsatz wird gerade eine echte Gewohnheit.",
    90: "90 Tage – das gehört jetzt fest zu deinem Alltag.",
    180: "Ein halbes Jahr drangeblieben. Ich bin schwer beeindruckt!",
    360: "Ein ganzes Jahr! Ich ziehe meinen Hut vor dir.",
    720: "Zwei Jahre Serie – du bist eine echte Legende.",
    1080: "Drei Jahre! Die höchste Medaille – unglaublich stark.",
  };
  const WOCHENTAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

  // Zustand nur bis zur nächsten Anzeige (entspricht Flask-„flash“ und „session“)
  let meldungen = [];          // [{art, text}]
  let anzeige = null;          // {punkteVorher, buchungen, feier}
  let formWerte = { name: "", bereich: "", plan: "", uhrzeit: "" };

  const jetzt = () => { const d = new Date(); d.setSeconds(0, 0); return d; };
  const $ = (sel) => document.querySelector(sel);
  const tausender = (n) => Math.round(n).toLocaleString("de-DE");
  function esc(t) {
    return String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  // ------------------------------------------------------- Berechnungen
  function gewohnheitenMitStatus(heute) {
    return S.gewohnheiten().map((g) => {
      const eintraege = S.eintraegeVon(g.id);
      const erledigt = new Set(eintraege.filter((e) => e.status === "erledigt").map((e) => e.tag));
      const istMedikament = g.bereich === L.MEDIKAMENTE;
      const serie = L.aktuelleSerie(erledigt, heute, g.angelegt_am, !istMedikament);
      const letzte7 = [];
      for (let i = 6; i >= 0; i--) { const t = L.plusTage(heute, -i); letzte7.push({ tag: t, erledigt: erledigt.has(t) }); }
      return { ...g, serie, heute: eintraege.find((e) => e.tag === heute) || null,
               abzeichen: S.abzeichenVon(g.id), istMedikament, letzte7 };
    });
  }

  /** Vergibt neue Medaillen (A-07), erhöht ggf. das Level (A-05) und bucht die Punkte (A-08). */
  function fortschrittAktualisieren(now) {
    const heute = L.isoTag(now), zeit = L.isoMinute(now);
    const ergebnis = { level: null, medaillen: [], buchungen: [] };
    const liste = gewohnheitenMitStatus(heute);
    for (const g of liste) {
      for (const schwelle of L.verdienteAbzeichen(g.serie)) {
        if (S.abzeichenHinzufuegen(g.id, schwelle, heute)) {
          ergebnis.medaillen.push({ name: g.name, tage: schwelle, spruch: MEDAILLEN_SPRUCH[schwelle] || "" });
          ergebnis.buchungen.push(S.punkteBuchen(zeit, `Medaille ${schwelle} Tage`, L.punkteFuerAbzeichen(schwelle)));
        }
      }
    }
    const gespeichert = S.level();
    const berechnet = L.levelAusSerien(liste.map((g) => g.serie));
    if (berechnet > gespeichert) {                       // ein Level sinkt nie
      S.levelSetzen(berechnet);
      ergebnis.level = berechnet;
      ergebnis.buchungen.push(S.punkteBuchen(zeit, `Level ${berechnet} erreicht`, L.punkteFuerLevel(gespeichert, berechnet)));
    }
    return ergebnis;
  }

  function fuerAnzeigeMerken(punkteVorher, buchungen, ergebnis) {
    if (!buchungen.length) return;
    if (!anzeige) anzeige = { punkteVorher, buchungen: [], feier: null };
    anzeige.buchungen.push(...buchungen);
    if (ergebnis.level || ergebnis.medaillen.length) {
      const f = anzeige.feier || { level: null, medaillen: [] };
      f.level = ergebnis.level || f.level;
      f.medaillen = f.medaillen.concat(ergebnis.medaillen);
      anzeige.feier = f;
    }
  }

  function questcoonNachricht(liste, tageBis, level) {
    if (!liste.length) return ["froh", "Hi, ich bin Questcoon! Lass uns mit einer einzigen, kleinen Gewohnheit starten."];
    if (liste.some((g) => g.heute && g.heute.status === "verspätet"))
      return ["ruhig", "Kein Stress wegen der Uhrzeit. Bitte keine Dosis nachholen oder verdoppeln – morgen klappt es wieder pünktlich."];
    const offen = liste.filter((g) => !g.heute).length;
    if (offen === 0) {
      if (tageBis === 1) return ["jubel", `Alles erledigt! Morgen noch dranbleiben – dann wartet Level ${level + 1}!`];
      return ["jubel", "Alles erledigt für heute – ich bin stolz auf dich!"];
    }
    if (tageBis <= 1) return ["froh", `Heute abhaken und du erreichst Level ${level + 1}! 🎉`];
    if (offen === 1) return ["froh", "Nur noch eine Gewohnheit offen. Ein kleiner Schritt reicht!"];
    return ["froh", `Noch ${offen} Gewohnheiten offen. Wir schaffen das zusammen!`];
  }

  // ------------------------------------------------------------ Aktionen
  function abhaken(id) {
    const g = S.gewohnheiten().find((x) => x.id === id);
    if (!g) return;
    const now = jetzt();
    let status = "erledigt";
    if (g.bereich === L.MEDIKAMENTE) status = L.einnahmeStatus(g.uhrzeit, now);       // A-03
    const vorher = S.punktestand();
    const buchungen = [];
    const neu = S.eintragHinzufuegen(g.id, L.isoTag(now), L.isoMinute(now), status);
    if (neu && L.punkteFuerHaken(status))
      buchungen.push(S.punkteBuchen(L.isoMinute(now), `Haken: ${g.name}`, L.punkteFuerHaken(status)));
    if (status === "verspätet")
      meldungen.push({ art: "hinweis", text: "Außerhalb des Zeitfensters (±60 Min.) – als „verspätet“ vermerkt. " +
        "Bitte keine Dosis nachholen oder verdoppeln, sondern im Zweifel Arzt oder Apotheke fragen." });
    const ergebnis = fortschrittAktualisieren(now);                                  // A-09
    fuerAnzeigeMerken(vorher, buchungen.concat(ergebnis.buchungen), ergebnis);
    zeigeHeute();
  }

  function loeschen(id) {
    const g = S.gewohnheiten().find((x) => x.id === id);
    if (!g || !confirm(`Gewohnheit „${g.name}“ wirklich löschen? Ihr Verlauf geht verloren.`)) return;
    S.gewohnheitLoeschen(id);
    meldungen.push({ art: "hinweis", text: "Gewohnheit gelöscht. Dein Level und deine Punkte bleiben erhalten." });
    zeigeHeute();
  }

  function speichernNeu(form) {
    const werte = { name: form.name.value.trim(), bereich: (form.querySelector("input[name=bereich]:checked") || {}).value || "",
                    plan: form.plan.value.trim(), uhrzeit: form.uhrzeit.value.trim() };
    const fehler = [];
    if (!werte.name) fehler.push("Bitte einen Namen eingeben.");
    if (!L.BEREICHE.includes(werte.bereich)) fehler.push("Bitte einen Bereich auswählen.");
    if (!werte.plan) fehler.push("Bitte einen Wenn-dann-Plan eingeben.");
    if (werte.bereich === L.MEDIKAMENTE) {
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(werte.uhrzeit)) fehler.push("Bitte eine Einnahme-Uhrzeit angeben.");
    } else werte.uhrzeit = "";
    if (fehler.length) {
      formWerte = werte;
      meldungen.push(...fehler.map((text) => ({ art: "fehler", text })));
      zeigeNeu();
      return;
    }
    S.gewohnheitAnlegen(werte, L.isoTag(jetzt()));
    formWerte = { name: "", bereich: "", plan: "", uhrzeit: "" };
    meldungen.push({ art: "erfolg", text: `„${werte.name}“ wurde angelegt.` });
    location.hash = "#/heute";
  }

  function themaWechseln() {
    S.themaSetzen(S.thema() === "dunkel" ? "hell" : "dunkel");
    rahmenAktualisieren();
  }

  // ------------------------------------------------------------- Anzeige
  function meldungenHtml() {
    const html = meldungen.map((m) => `<div class="meldung ${m.art}">${esc(m.text)}</div>`).join("");
    meldungen = [];
    return html;
  }

  function rahmenAktualisieren(punkteVorher) {
    const thema = S.thema();
    document.documentElement.dataset.thema = thema;
    document.querySelector('meta[name="theme-color"]').setAttribute("content", thema === "dunkel" ? "#1b1e22" : "#ffffff");
    const knopf = $("#thema-knopf");
    knopf.textContent = thema === "dunkel" ? "☀️" : "🌙";
    knopf.title = knopf.ariaLabel = thema === "dunkel" ? "Hellen Modus einschalten" : "Nachtmodus einschalten";
    const stand = S.punktestand();
    const zahl = $("#punkte-zahl");
    zahl.textContent = tausender(stand);
    zahl.dataset.ziel = stand;
    const plus = $("#punkte-plus");
    if (punkteVorher != null && stand !== punkteVorher) {
      zahl.dataset.von = punkteVorher;
      plus.textContent = vorzeichen(stand - punkteVorher);
      plus.classList.toggle("minus", stand < punkteVorher);
      plus.hidden = false;
      plus.style.animation = "none"; void plus.offsetWidth; plus.style.animation = "";   // Animation neu starten
    } else {
      delete zahl.dataset.von; plus.hidden = true;
    }
    document.querySelectorAll("nav a[data-ansicht]").forEach((a) =>
      a.classList.toggle("aktiv", a.dataset.ansicht === aktuelleAnsicht()));
  }

  const aktuelleAnsicht = () => ({ "#/neu": "neu", "#/shop": "shop" }[location.hash] || "heute");
  const vorzeichen = (n) => (n < 0 ? `−${-n}` : `+${n}`);

  /** Feier-Einblendung mit Konfetti – gleich aufgebaut für Level-Aufstieg, Medaille und Einlösen im Shop. */
  function feierOverlay({ titel, text, medaillen = [], buchungen, punkteVorher }) {
    const stand = S.punktestand();
    return `
      <div class="overlay" id="overlay"><canvas id="konfetti"></canvas>
        <div class="overlay-box">${questcoon("jubel", 150, "huepfen")}
          <div class="overlay-titel">${esc(titel)}</div>
          ${text ? `<p>${esc(text)}</p>` : ""}
          ${medaillen.map((m) => `<div class="feier-medaille"><div class="medaille-gross">${m.tage}</div>
            <div class="feier-text"><b>${m.tage}-Tage-Medaille</b> für „${esc(m.name)}“<span>${esc(m.spruch)}</span></div></div>`).join("")}
          <div class="punkte-update">
            ${buchungen.map(([grund, betrag]) => `<div class="buchung ${betrag < 0 ? "minus" : ""}"><span>${esc(grund)}</span><b>${vorzeichen(betrag)}</b></div>`).join("")}
            <div class="buchung summe"><span>Neuer Punktestand</span>
              <b><span class="muenze klein" aria-hidden="true"></span> <span class="zaehler" data-von="${punkteVorher || 0}" data-ziel="${stand}">${tausender(stand)}</span></b></div>
          </div>
          <button class="knopf gross" id="weiter">Weiter</button>
        </div></div>`;
  }
  function feierStarten() {
    Animation.konfetti(document.getElementById("konfetti"));
    $("#weiter").addEventListener("click", () => $("#overlay").remove());
  }

  function zeigeHeute() {
    const now = jetzt();
    const heute = L.isoTag(now);
    const vorher = S.punktestand();
    const ergebnis = fortschrittAktualisieren(now);
    fuerAnzeigeMerken(vorher, ergebnis.buchungen, ergebnis);
    const level = S.level();
    const liste = gewohnheitenMitStatus(heute);
    const a = anzeige; anzeige = null;

    const serien = liste.map((g) => g.serie);
    const ziel = L.anforderungFuerLevel(level + 1);
    const sortiert = [...serien].sort((x, y) => y - x).slice(0, ziel.length);
    while (sortiert.length < ziel.length) sortiert.push(0);
    const fortschritt = sortiert.map((s, i) => ({ ist: s, ziel: ziel[i], prozent: Math.min(100, Math.round(100 * s / ziel[i])) }));
    const tageBis = L.tageBisNaechstesLevel(serien, level);
    const [stimmung, nachricht] = questcoonNachricht(liste, tageBis, level);
    const heuteErledigt = liste.filter((g) => g.heute && g.heute.status === "erledigt").length;
    const gesamt = liste.length, anteil = gesamt ? heuteErledigt / gesamt : 0;
    const besteSerie = Math.max(0, ...serien);
    const abzeichenGesamt = liste.reduce((s, g) => s + g.abzeichen.length, 0);
    const freiePlaetze = Math.max(0, level - liste.length);

    const karten = liste.map((g) => {
      const st = BEREICH_STIL[g.bereich];
      let aktion;
      if (g.heute) aktion = g.heute.status === "erledigt"
        ? `<div class="status erledigt">✓ Heute erledigt</div>`
        : `<div class="status verspaetet">Heute verspätet (${esc(g.heute.abgehakt_um.slice(11, 16))} Uhr)</div>`;
      else aktion = `<button class="knopf gross voll-breit" data-abhaken="${g.id}">Erledigt</button>`;
      return `
      <article class="karte gewohnheit farbe-${st.farbe} ${g.heute && g.heute.status === "erledigt" ? "fertig" : ""}">
        <div class="karte-kopf">
          <div class="symbol">${st.symbol}</div>
          <div class="karte-titel"><h2>${esc(g.name)}</h2>
            <span class="bereich">${esc(g.bereich)}${g.istMedikament ? ` · ${esc(g.uhrzeit)} Uhr (±60 Min.)` : ""}</span></div>
          <div class="serie" title="Aktuelle Serie">🔥 <span class="serie-zahl">${g.serie}</span></div>
        </div>
        <p class="plan">„${esc(g.plan)}“</p>
        <div class="woche" title="Letzte 7 Tage">${g.letzte7.map((t) => `
          <div class="tag ${t.erledigt ? "voll" : ""}"><span class="tag-name">${WOCHENTAGE[L.wochentag(t.tag)]}</span>
            <span class="tag-punkt">${t.erledigt ? "✓" : ""}</span></div>`).join("")}
        </div>
        <div class="aktion">${aktion}</div>
        <div class="abzeichen">${L.ABZEICHEN_TAGE.map((stufe) =>
          `<span class="medaille-klein ${g.abzeichen.includes(stufe) ? "erhalten" : ""}" data-abzeichen="${stufe}" title="${stufe} Tage Serie">${stufe}</span>`).join("")}
          <button class="knopf-text loeschen" data-loeschen="${g.id}" title="Gewohnheit löschen">Löschen</button>
        </div>
      </article>`;
    }).join("");

    let feierHtml = "";
    if (a && a.feier) {
      const f = a.feier;
      feierHtml = feierOverlay({
        titel: f.level ? `Level ${f.level} erreicht!` : "Neue Medaille!",
        text: f.level ? `Neue Gewohnheit freigeschaltet – du kannst jetzt ${f.level} Gewohnheiten gleichzeitig pflegen.` : "",
        medaillen: f.medaillen, buchungen: a.buchungen, punkteVorher: a.punkteVorher });
    }

    $("#inhalt").innerHTML = `
      ${meldungenHtml()}
      ${S.istDauerhaft() ? "" : `<div class="meldung fehler">Dieser Browser erlaubt kein Speichern (z. B. privater Modus). Eingaben gehen beim Schließen verloren.</div>`}
      <section class="kennzahlen">
        <div class="kennzahl flamme" title="Längste aktuelle Serie"><span>🔥</span> ${besteSerie}</div>
        <div class="kennzahl stern" title="Level"><span>⭐</span> Level ${level}</div>
        <div class="kennzahl medaille" title="Medaillen"><span>🏅</span> ${abzeichenGesamt}</div>
      </section>
      <section class="held">
        <div class="held-figur">${questcoon(stimmung, 130, "wippen")}</div>
        <div class="sprechblase">${esc(nachricht)}</div>
        <div class="tagesring" title="Heute erledigt"><svg viewBox="0 0 120 120">
            <circle class="ring-hinten" cx="60" cy="60" r="50"/>
            <circle class="ring-vorne" cx="60" cy="60" r="50" pathLength="100" stroke-dasharray="${(anteil * 100).toFixed(1)} 100"/></svg>
          <div class="ring-text"><b>${heuteErledigt}/${gesamt}</b><span>heute</span></div></div>
      </section>
      <section class="levelkarte">
        <div class="level-abzeichen"><span class="level-klein">Level</span><span class="level-zahl">${level}</span></div>
        <div class="level-info">
          <div class="level-titel">Auf dem Weg zu Level ${level + 1}
            <span class="level-rest">${tageBis > 0 ? `noch ${tageBis} ${tageBis === 1 ? "Tag" : "Tage"}` : "geschafft!"}</span></div>
          ${fortschritt.map((f) => `<div class="balken-zeile"><div class="balken"><div class="balken-fuellung" style="width:${f.prozent}%"></div></div>
            <span class="balken-text">${f.ist}/${f.ziel} Tage</span></div>`).join("")}
          <div class="level-hinweis">Für Level ${level + 1} brauchst du Serien von ${ziel.join(" + ")} Tagen.</div>
        </div>
      </section>
      <section class="liste">
        ${karten}
        ${freiePlaetze > 0 ? `<a class="karte frei" href="#/neu"><span class="plus">+</span> Neue Gewohnheit anlegen
          <span class="leise">(${freiePlaetze} ${freiePlaetze === 1 ? "Platz" : "Plätze"} frei)</span></a>` : ""}
        <div class="karte gesperrt"><span class="schloss">🔒</span>
          <div><b>Gewohnheit ${level + 1}</b><br><span class="leise">wird ab Level ${level + 1} freigeschaltet</span></div></div>
      </section>
      ${feierHtml}`;

    rahmenAktualisieren(a ? a.punkteVorher : null);
    Animation.punkteHochzaehlen();
    if (a && a.feier) feierStarten();
    window.scrollTo(0, 0);
  }

  // ---------------------------------------------------------------- Shop
  function einloesen(betrag) {
    const stand = S.punktestand();
    if (!L.darfEinloesen(stand, betrag)) {
      meldungen.push({ art: "fehler", text: `Nicht genug Punkte: Für ${betrag} Punkte fehlen dir noch ${betrag - stand}. ` +
        "Hake deine Gewohnheiten ab, dann klappt es bald!" });
      zeigeShop();
      return;
    }
    const buchung = S.punkteBuchen(L.isoMinute(jetzt()), `Eingelöst: ${betrag} Punkte`, -betrag);
    anzeige = { punkteVorher: stand, buchungen: [buchung], einloesung: betrag };
    zeigeShop();
  }

  function zeigeShop() {
    const a = anzeige; anzeige = null;
    const stand = S.punktestand();
    const kacheln = L.EINLOESE_STUFEN.map((b) => {
      const moeglich = L.darfEinloesen(stand, b);
      return `
        <div class="karte shop-kachel ${moeglich ? "" : "zu-teuer"}">
          <span class="muenze gross" aria-hidden="true"></span>
          <div class="shop-betrag">${b}</div><div class="leise">Punkte</div>
          <button class="knopf voll-breit ${moeglich ? "" : "knopf-grau"}" data-einloesen="${b}">Einlösen</button>
          ${moeglich ? "" : `<div class="leise shop-fehlt">noch ${b - stand}</div>`}
        </div>`;
    }).join("");
    $("#inhalt").innerHTML = `
      ${meldungenHtml()}
      <section class="held klein">
        <div class="held-figur">${questcoon("froh", 100, "wippen")}</div>
        <div class="sprechblase">Willkommen im Shop! Du hast <b>${tausender(stand)}</b> Punkte. Tippe auf einen Betrag, um ihn einzulösen.</div>
      </section>
      <h1 class="shop-titel">Punkte einlösen</h1>
      <section class="shop-raster">${kacheln}</section>
      ${a && a.einloesung ? feierOverlay({ titel: "Glückwunsch!", text: `Du hast ${a.einloesung} Punkte eingelöst.`,
                                            buchungen: a.buchungen, punkteVorher: a.punkteVorher }) : ""}`;
    rahmenAktualisieren(a ? a.punkteVorher : null);
    Animation.punkteHochzaehlen();
    if (a && a.einloesung) feierStarten();
    window.scrollTo(0, 0);
  }

  function zeigeNeu() {
    const anzahl = S.gewohnheiten().length, level = S.level();
    if (!L.darfNeueGewohnheitAnlegen(anzahl, level)) {                       // A-06
      meldungen.push({ art: "hinweis", text: `Wird ab Level ${anzahl + 1} freigeschaltet.` });
      if (location.hash === "#/neu") { history.replaceState(null, "", "#/heute"); }
      zeigeHeute();
      return;
    }
    const w = formWerte;
    $("#inhalt").innerHTML = `
      ${meldungenHtml()}
      <section class="held klein">
        <div class="held-figur">${questcoon("froh", 100, "wippen")}</div>
        <div class="sprechblase">Starte klein! Eine konkrete Handlung, gekoppelt an einen festen Moment in deinem Alltag.</div>
      </section>
      <form class="formular" id="neu-form" novalidate>
        <h1>Neue Gewohnheit</h1>
        <div class="feld"><span class="feld-titel">1. Bereich wählen</span>
          <div class="bereich-wahl">${L.BEREICHE.map((b) => `
            <label class="bereich-kachel farbe-${BEREICH_STIL[b].farbe}">
              <input type="radio" name="bereich" value="${esc(b)}" ${w.bereich === b ? "checked" : ""}>
              <span class="kachel-symbol">${BEREICH_STIL[b].symbol}</span><span class="kachel-name">${esc(b)}</span></label>`).join("")}
          </div></div>
        <label class="feld"><span class="feld-titel">2. Name</span>
          <input name="name" value="${esc(w.name)}" maxlength="60" placeholder="z. B. Wasser trinken" autocomplete="off"></label>
        <label class="feld"><span class="feld-titel">3. Wenn-dann-Plan</span>
          <input name="plan" value="${esc(w.plan)}" maxlength="160" autocomplete="off"
                 placeholder="Wenn ich aufgestanden bin, dann trinke ich ein Glas Wasser"></label>
        <div class="feld" id="uhrzeit-feld"><label><span class="feld-titel">4. Einnahme-Uhrzeit</span>
            <input type="time" name="uhrzeit" value="${esc(w.uhrzeit)}"></label>
          <p class="leise">Abhaken zählt nur im Zeitfenster ±60 Minuten. Tipp: einen neutralen Namen wählen
            (z. B. „Morgentablette“). Die App speichert keine Wirkstoffe oder Dosierungen.</p></div>
        <button class="knopf gross" type="submit">Gewohnheit starten</button>
      </form>`;
    const form = $("#neu-form");
    const feld = $("#uhrzeit-feld");
    const umschalten = () => {
      const gewaehlt = form.querySelector("input[name=bereich]:checked");
      feld.style.display = gewaehlt && gewaehlt.value === L.MEDIKAMENTE ? "block" : "none";
    };
    form.querySelectorAll("input[name=bereich]").forEach((r) => r.addEventListener("change", umschalten));
    umschalten();
    form.addEventListener("submit", (e) => { e.preventDefault(); speichernNeu(form); });
    rahmenAktualisieren();
    window.scrollTo(0, 0);
  }

  function anzeigen() { ({ neu: zeigeNeu, shop: zeigeShop, heute: zeigeHeute })[aktuelleAnsicht()](); }

  // ---------------------------------------------------------------- Start
  function start() {
    S.laden();
    S.dauerhaftAnfragen();
    $("#version").textContent = VERSION;
    $("#logo-figur").innerHTML = questcoon("froh", 40);
    $("#thema-knopf").addEventListener("click", themaWechseln);
    $("#inhalt").addEventListener("click", (e) => {
      const ab = e.target.closest("[data-abhaken]");
      if (ab) { ab.disabled = true; abhaken(Number(ab.dataset.abhaken)); return; }
      const lo = e.target.closest("[data-loeschen]");
      if (lo) { loeschen(Number(lo.dataset.loeschen)); return; }
      const ein = e.target.closest("[data-einloesen]");
      if (ein) einloesen(Number(ein.dataset.einloesen));
    });
    window.addEventListener("hashchange", anzeigen);
    // Kommt die App nach Stunden aus dem Hintergrund zurück (neuer Tag), Ansicht neu berechnen
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible" && !document.getElementById("overlay") && aktuelleAnsicht() === "heute") zeigeHeute();
    });
    anzeigen();
    if ("serviceWorker" in navigator && window.isSecureContext) {
      navigator.serviceWorker.register("sw.js").catch(() => { /* offline-Funktion dann nicht verfügbar */ });
    }
  }
  document.addEventListener("DOMContentLoaded", start);
})();
