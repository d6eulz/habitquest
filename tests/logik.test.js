// Tests der Spielregeln – dieselben Fälle wie tests/test_logic.py der Version 20.12.26F.
// Ausführen im Ordner „Projekt J“:  node --test
const test = require("node:test");
const assert = require("node:assert/strict");
const L = require("../js/logik.js");

const HEUTE = "2027-01-15";
const tage = (...abstaende) => new Set(abstaende.map((a) => L.plusTage(HEUTE, -a)));
const vor = (n) => L.plusTage(HEUTE, -n);

// A-03: Zeitfenster
test("A-03 innerhalb Zeitfenster", () => assert.equal(L.einnahmeStatus("08:00", new Date(2027, 0, 15, 8, 45)), "erledigt"));
test("A-03 außerhalb Zeitfenster", () => assert.equal(L.einnahmeStatus("08:00", new Date(2027, 0, 15, 9, 30)), "verspätet"));
test("A-03 genau eine Stunde früher", () => assert.equal(L.einnahmeStatus("08:00", new Date(2027, 0, 15, 7, 0)), "erledigt"));

// A-04: Serie und Joker
test("A-04 Serie fünf Tage", () => assert.equal(L.aktuelleSerie(tage(0, 1, 2, 3, 4), HEUTE, vor(30)), 5));
test("A-04 heute noch offen bricht Serie nicht", () => assert.equal(L.aktuelleSerie(tage(1, 2, 3), HEUTE, vor(30)), 3));
test("A-04 ein verpasster Tag wird überbrückt", () => assert.equal(L.aktuelleSerie(tage(0, 1, 2, 4, 5, 6), HEUTE, vor(6)), 6));
test("A-04 zwei verpasste Tage in 7 Tagen", () => assert.equal(L.aktuelleSerie(tage(0, 1, 3, 5, 6), HEUTE, vor(6)), 2));
test("A-04 kein Joker bei Medikamenten", () => assert.equal(L.aktuelleSerie(tage(0, 1, 2, 4, 5, 6), HEUTE, vor(6), false), 3));
test("A-04 Monatswechsel und Sommerzeit", () => {
  const erledigt = new Set(Array.from({ length: 40 }, (_, i) => L.plusTage("2027-04-10", -i)));  // über den 28.03.
  assert.equal(L.aktuelleSerie(erledigt, "2027-04-10", "2027-03-01"), 40);
});

// A-05: Level
test("A-05 Level drei", () => assert.equal(L.levelAusSerien([14, 7]), 3));
test("A-05 Level zwei", () => assert.equal(L.levelAusSerien([13, 7]), 2));
test("A-05 Start Level eins", () => { assert.equal(L.levelAusSerien([6]), 1); assert.equal(L.levelAusSerien([]), 1); });
test("A-05 Level vier und fünf", () => {
  assert.equal(L.levelAusSerien([21, 14, 7]), 4);
  assert.equal(L.levelAusSerien([28, 21, 14, 7]), 5);
  assert.deepEqual(L.anforderungFuerLevel(4), [21, 14, 7]);
});
test("A-05 Tage bis zum nächsten Level", () => {
  assert.equal(L.tageBisNaechstesLevel([10, 3], 2), 4);
  assert.equal(L.tageBisNaechstesLevel([6], 1), 1);
  assert.equal(L.tageBisNaechstesLevel([20], 2), 7);
});

// A-06: Freischaltung
test("A-06 Freischaltung", () => {
  assert.equal(L.darfNeueGewohnheitAnlegen(0, 1), true);
  assert.equal(L.darfNeueGewohnheitAnlegen(1, 1), false);
  assert.equal(L.darfNeueGewohnheitAnlegen(1, 2), true);
});

// A-07: Medaillen
test("A-07 Medaillen bei 90 Tagen", () => assert.deepEqual(L.verdienteAbzeichen(90), [7, 30, 90]));

// A-08: Punkte
test("A-08 Punkte Haken", () => { assert.equal(L.punkteFuerHaken("erledigt"), 10); assert.equal(L.punkteFuerHaken("verspätet"), 0); });
test("A-08 Punkte Level", () => {
  assert.equal(L.punkteFuerLevel(1, 2), 100); assert.equal(L.punkteFuerLevel(1, 3), 200); assert.equal(L.punkteFuerLevel(3, 3), 0);
});
test("A-08 Punkte Medaille = Tage", () => assert.deepEqual(L.ABZEICHEN_TAGE.map(L.punkteFuerAbzeichen), [7, 30, 90, 180, 360, 720, 1080]));

// Shop
test("Shop: Stufen 25, 50, 100, 200, 500", () => assert.deepEqual(L.EINLOESE_STUFEN, [25, 50, 100, 200, 500]));
test("Shop: Einlösen nur mit genug Punkten", () => {
  assert.equal(L.darfEinloesen(117, 100), true);
  assert.equal(L.darfEinloesen(100, 100), true);     // genau passend
  assert.equal(L.darfEinloesen(99, 100), false);
  assert.equal(L.darfEinloesen(0, 25), false);
  assert.equal(L.darfEinloesen(1000, 30), false);    // keine beliebigen Beträge
});

// Hilfen
test("Wochentag", () => { assert.equal(L.wochentag("2027-01-11"), 0); assert.equal(L.wochentag("2027-01-17"), 6); });
