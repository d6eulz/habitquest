/* HabitQuest (Projekt J) – Speicher im Browser des iPhones (localStorage).
 *
 * Alle Daten liegen als ein JSON-Objekt unter dem Schlüssel „habitquest-j“ – nur auf diesem Gerät.
 * Aufbau wie die Datenbank der Version 20.12.26F:
 *   gewohnheiten: [{id, name, bereich, plan, uhrzeit, angelegt_am}]
 *   eintraege:    [{gewohnheit_id, tag, abgehakt_um, status}]   – höchstens ein Eintrag je Gewohnheit und Tag
 *   abzeichen:    [{gewohnheit_id, tage, erhalten_am}]
 *   punkte:       [{zeit, grund, betrag}]                        – jede Gutschrift einzeln
 *   level, thema, naechste_id
 */
const Speicher = (function () {
  "use strict";
  const SCHLUESSEL = "habitquest-j";
  const leer = () => ({ gewohnheiten: [], eintraege: [], abzeichen: [], punkte: [], level: 1, thema: "dunkel", naechste_id: 1 });
  let daten = leer();
  let dauerhaft = true;     // false, wenn der Browser das Speichern verweigert (z. B. privater Modus)

  function laden() {
    try {
      const roh = localStorage.getItem(SCHLUESSEL);
      daten = roh ? Object.assign(leer(), JSON.parse(roh)) : leer();
    } catch (e) {
      daten = leer(); dauerhaft = false;
    }
    return daten;
  }
  function sichern() {
    try { localStorage.setItem(SCHLUESSEL, JSON.stringify(daten)); dauerhaft = true; }
    catch (e) { dauerhaft = false; }
  }
  /** Bittet iOS, die Daten nicht automatisch zu löschen (wirkt v. a. als Home-Bildschirm-App). */
  function dauerhaftAnfragen() {
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* egal */ }
  }

  // ------------------------------------------------------------- Zugriffe
  const gewohnheiten = () => daten.gewohnheiten;
  const eintraegeVon = (id) => daten.eintraege.filter((e) => e.gewohnheit_id === id);
  const abzeichenVon = (id) => daten.abzeichen.filter((a) => a.gewohnheit_id === id).map((a) => a.tage).sort((a, b) => a - b);
  const punktestand = () => daten.punkte.reduce((s, p) => s + p.betrag, 0);

  function gewohnheitAnlegen(werte, heute) {
    const g = { id: daten.naechste_id++, name: werte.name, bereich: werte.bereich, plan: werte.plan,
                uhrzeit: werte.uhrzeit || null, angelegt_am: heute };
    daten.gewohnheiten.push(g); sichern(); return g;
  }
  function gewohnheitLoeschen(id) {
    daten.gewohnheiten = daten.gewohnheiten.filter((g) => g.id !== id);
    daten.eintraege = daten.eintraege.filter((e) => e.gewohnheit_id !== id);
    daten.abzeichen = daten.abzeichen.filter((a) => a.gewohnheit_id !== id);
    sichern();                                    // Level und Punkte bleiben erhalten
  }
  /** Trägt einen Haken ein. Gibt false zurück, wenn für diesen Tag schon einer existiert. */
  function eintragHinzufuegen(id, tag, abgehaktUm, status) {
    if (daten.eintraege.some((e) => e.gewohnheit_id === id && e.tag === tag)) return false;
    daten.eintraege.push({ gewohnheit_id: id, tag, abgehakt_um: abgehaktUm, status }); sichern(); return true;
  }
  /** Vergibt eine Medaille. Gibt false zurück, wenn sie schon vorhanden ist. */
  function abzeichenHinzufuegen(id, tage, heute) {
    if (daten.abzeichen.some((a) => a.gewohnheit_id === id && a.tage === tage)) return false;
    daten.abzeichen.push({ gewohnheit_id: id, tage, erhalten_am: heute }); sichern(); return true;
  }
  function punkteBuchen(zeit, grund, betrag) {
    daten.punkte.push({ zeit, grund, betrag }); sichern(); return [grund, betrag];
  }
  const level = () => daten.level;
  function levelSetzen(l) { daten.level = l; sichern(); }
  const thema = () => daten.thema;
  function themaSetzen(t) { daten.thema = t; sichern(); }

  return { laden, sichern, dauerhaftAnfragen, istDauerhaft: () => dauerhaft,
           gewohnheiten, eintraegeVon, abzeichenVon, punktestand, gewohnheitAnlegen, gewohnheitLoeschen,
           eintragHinzufuegen, abzeichenHinzufuegen, punkteBuchen, level, levelSetzen, thema, themaSetzen };
})();
