/* HabitQuest (Projekt J) – Spiellogik als reine Funktionen.
 *
 * 1:1 aus logic.py der Version 20.12.26F übertragen. Die Funktionen bekommen nur Daten
 * und geben Daten zurück – ohne Speicher und ohne Oberfläche. Daten werden als Text
 * „JJJJ-MM-TT“ übergeben, Uhrzeiten als „HH:MM“.
 */
(function (global) {
  "use strict";

  // A-01: feste Auswahlliste der Bereiche
  const BEREICHE = ["Bewegung", "Trinken", "Schlaf", "Ernährung", "Entspannung", "Medikamente einnehmen"];
  const MEDIKAMENTE = "Medikamente einnehmen";
  const ZEITFENSTER_MINUTEN = 60;                         // A-03
  const JOKER_ZEITRAUM_TAGE = 7;                          // A-04
  const ABZEICHEN_TAGE = [7, 30, 90, 180, 360, 720, 1080]; // A-07
  const PUNKTE_PRO_HAKEN = 10;                            // A-08
  const PUNKTE_PRO_LEVEL = 100;
  const EINLOESE_STUFEN = [25, 50, 100, 200, 500];        // Shop: einlösbare Punktebeträge

  // ---------------------------------------------------------- Datums-Hilfen
  // Tage werden intern als fortlaufende Tagesnummer gerechnet (ohne Sommerzeit-Probleme).
  function tagNr(iso) {
    const [j, m, t] = iso.split("-").map(Number);
    return Math.round(Date.UTC(j, m - 1, t) / 86400000);
  }
  function isoAusNr(nr) {
    return new Date(nr * 86400000).toISOString().slice(0, 10);
  }
  function plusTage(iso, n) { return isoAusNr(tagNr(iso) + n); }
  /** Lokales Datum eines Date-Objekts als „JJJJ-MM-TT“. */
  function isoTag(datum) {
    const z = (n) => String(n).padStart(2, "0");
    return `${datum.getFullYear()}-${z(datum.getMonth() + 1)}-${z(datum.getDate())}`;
  }
  /** Lokaler Zeitpunkt als „JJJJ-MM-TTTHH:MM“. */
  function isoMinute(datum) {
    const z = (n) => String(n).padStart(2, "0");
    return `${isoTag(datum)}T${z(datum.getHours())}:${z(datum.getMinutes())}`;
  }
  /** Wochentag 0 = Montag … 6 = Sonntag. */
  function wochentag(iso) { return (new Date(tagNr(iso) * 86400000).getUTCDay() + 6) % 7; }

  // ------------------------------------------------------------------ A-03
  /** 'erledigt', wenn innerhalb von ±60 Minuten um die geplante Uhrzeit abgehakt wurde, sonst 'verspätet'. */
  function einnahmeStatus(geplanteUhrzeit, abgehaktUm) {
    const [h, m] = geplanteUhrzeit.split(":").map(Number);
    const geplant = new Date(abgehaktUm.getFullYear(), abgehaktUm.getMonth(), abgehaktUm.getDate(), h, m);
    const abstand = Math.abs(abgehaktUm - geplant) / 60000;
    return abstand <= ZEITFENSTER_MINUTEN ? "erledigt" : "verspätet";
  }

  // ------------------------------------------------------------------ A-04
  /** Aktuelle Serie. erledigteTage: Set mit „JJJJ-MM-TT“ aller Tage, die als erledigt zählen.
   *  Heute noch offen zählt nicht als verpasst. Joker: ein verpasster Tag innerhalb von 7 Tagen
   *  unterbricht nicht (zählt aber nicht mit); ein zweiter innerhalb dieser 7 Tage beendet die Serie.
   *  Bei Medikamenten kein Joker. */
  function aktuelleSerie(erledigteTage, heute, angelegtAm, jokerErlaubt = true) {
    const erledigt = new Set([...erledigteTage].map(tagNr));
    const start = tagNr(angelegtAm);
    let tag = erledigt.has(tagNr(heute)) ? tagNr(heute) : tagNr(heute) - 1;
    let serie = 0, jokerTag = null, serieVorJoker = 0;
    while (tag >= start) {
      if (erledigt.has(tag)) {
        serie += 1;
      } else {
        if (!jokerErlaubt) break;
        if (jokerTag === null) {
          jokerTag = tag; serieVorJoker = serie;
        } else if (jokerTag - tag < JOKER_ZEITRAUM_TAGE) {
          return serieVorJoker;            // zweiter verpasster Tag innerhalb von 7 Tagen
        } else {
          jokerTag = tag; serieVorJoker = serie;
        }
      }
      tag -= 1;
    }
    return serie;
  }

  // ------------------------------------------------------------------ A-05
  /** Level L erfordert L−1 Gewohnheiten mit Serien (absteigend) von mindestens 7·(L−1), …, 7. */
  function levelAusSerien(serien) {
    const s = [...serien].sort((a, b) => b - a);
    let level = 1;
    for (let k = 1; k <= s.length; k++) {
      let erfuellt = true;
      for (let i = 0; i < k; i++) if (s[i] < 7 * (k - i)) { erfuellt = false; break; }
      if (!erfuellt) break;
      level = k + 1;
    }
    return level;
  }
  /** Benötigte Serien für ein Level: Level 4 → [21, 14, 7]. */
  function anforderungFuerLevel(level) {
    return Array.from({ length: level - 1 }, (_, i) => 7 * (level - 1 - i));
  }
  /** Tage bis zum nächsten Level, wenn ab jetzt täglich alles erledigt wird. */
  function tageBisNaechstesLevel(serien, level) {
    const ziel = anforderungFuerLevel(level + 1);
    const s = [...serien].sort((a, b) => b - a).slice(0, ziel.length);
    while (s.length < ziel.length) s.push(0);
    return Math.max(0, ...ziel.map((z, i) => z - s[i]));
  }

  // ------------------------------------------------------------------ A-06
  function darfNeueGewohnheitAnlegen(anzahlAktiv, level) { return anzahlAktiv < level; }

  // ------------------------------------------------------------------ A-07
  function verdienteAbzeichen(serie) { return ABZEICHEN_TAGE.filter((t) => serie >= t); }

  // ------------------------------------------------------------------ A-08
  function punkteFuerHaken(status) { return status === "erledigt" ? PUNKTE_PRO_HAKEN : 0; }
  function punkteFuerLevel(alt, neu) { return PUNKTE_PRO_LEVEL * Math.max(0, neu - alt); }
  function punkteFuerAbzeichen(tage) { return tage; }

  // ------------------------------------------------------------------ Shop
  /** Einlösen ist nur mit einer der festen Stufen möglich und nur, wenn genug Punkte da sind. */
  function darfEinloesen(punktestand, betrag) { return EINLOESE_STUFEN.includes(betrag) && punktestand >= betrag; }

  const Logik = {
    BEREICHE, MEDIKAMENTE, ZEITFENSTER_MINUTEN, JOKER_ZEITRAUM_TAGE, ABZEICHEN_TAGE,
    PUNKTE_PRO_HAKEN, PUNKTE_PRO_LEVEL, EINLOESE_STUFEN,
    tagNr, isoAusNr, plusTage, isoTag, isoMinute, wochentag,
    einnahmeStatus, aktuelleSerie, levelAusSerien, anforderungFuerLevel, tageBisNaechstesLevel,
    darfNeueGewohnheitAnlegen, verdienteAbzeichen, punkteFuerHaken, punkteFuerLevel, punkteFuerAbzeichen, darfEinloesen,
  };
  if (typeof module !== "undefined" && module.exports) module.exports = Logik;   // für die Tests mit Node
  else global.Logik = Logik;
})(this);
