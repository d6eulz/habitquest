// Questcoon – das Maskottchen (eigene SVG-Zeichnung), übertragen aus _questcoon.html der Version 20.12.26F.
// stimmung: "froh" | "jubel" | "ruhig"
function questcoon(st = "froh", groesse = 140, klasse = "") {
  let s = '';
  s += `<!-- Schwanz mit Ringen -->
  <g class="qc-schwanz">
    <path d="M128 178 C 168 182, 192 150, 178 112 C 172 96, 158 100, 160 116 C 164 144, 150 160, 122 160 Z" fill="#8a94a6"/>
    <path d="M171 104 C 178 112, 181 122, 180 130 L 166 127 C 167 118, 165 112, 161 107 Z" fill="#3b4252"/>
    <path d="M179 143 C 175 153, 168 161, 160 166 L 152 156 C 159 152, 164 146, 166 139 Z" fill="#3b4252"/>
    <path d="M141 170 C 136 172, 130 173, 126 173 L 124 162 C 130 162, 135 161, 139 159 Z" fill="#3b4252"/>
  </g>
  <!-- Körper -->
  <ellipse cx="100" cy="168" rx="46" ry="42" fill="#8a94a6"/>
  <ellipse cx="100" cy="176" rx="30" ry="30" fill="#e9edf3"/>
  <!-- Füße -->
  <ellipse cx="78" cy="207" rx="15" ry="9" fill="#3b4252"/>
  <ellipse cx="122" cy="207" rx="15" ry="9" fill="#3b4252"/>
  <!-- Arme -->`;
  if (st !== "jubel") {
  s += `<path d="M62 152 C 54 164, 56 178, 66 186" stroke="#8a94a6" stroke-width="16" stroke-linecap="round" fill="none"/>
    <path d="M138 152 C 146 164, 144 178, 134 186" stroke="#8a94a6" stroke-width="16" stroke-linecap="round" fill="none"/>
    <circle cx="68" cy="188" r="9" fill="#3b4252"/>
    <circle cx="132" cy="188" r="9" fill="#3b4252"/>`;
  }
  s += `<!-- Halstuch (Quest-Ausrüstung) -->
  <path d="M68 134 Q 100 152 132 134 L 128 146 Q 100 162 72 146 Z" fill="#3fb950"/>
  <path d="M112 146 L 124 170 L 108 160 Z" fill="#2f9e44"/>
  <!-- Ohren -->
  <path d="M46 62 L 52 18 L 86 44 Z" fill="#8a94a6" stroke="#8a94a6" stroke-width="6" stroke-linejoin="round"/>
  <path d="M154 62 L 148 18 L 114 44 Z" fill="#8a94a6" stroke="#8a94a6" stroke-width="6" stroke-linejoin="round"/>
  <path d="M56 50 L 58 30 L 74 43 Z" fill="#3b4252"/>
  <path d="M144 50 L 142 30 L 126 43 Z" fill="#3b4252"/>
  <!-- Kopf -->
  <ellipse cx="100" cy="88" rx="62" ry="52" fill="#8a94a6"/>
  <!-- helle Stirn und Wangen -->
  <path d="M100 42 C 112 42, 118 56, 112 66 L 88 66 C 82 56, 88 42, 100 42 Z" fill="#e9edf3"/>
  <ellipse cx="100" cy="112" rx="40" ry="26" fill="#e9edf3"/>
  <!-- Banditenmaske -->
  <path d="M40 86 C 44 68, 70 62, 90 74 C 96 78, 104 78, 110 74 C 130 62, 156 68, 160 86
           C 160 100, 136 106, 116 96 C 108 92, 92 92, 84 96 C 64 106, 40 100, 40 86 Z" fill="#2e3440"/>`;
  if (st === "jubel") {
  s += `<!-- hochgerissene Arme (vor dem Kopf gezeichnet) -->
    <path d="M64 148 C 40 140, 24 116, 20 88" stroke="#8a94a6" stroke-width="16" stroke-linecap="round" fill="none"/>
    <path d="M136 148 C 160 140, 176 116, 180 88" stroke="#8a94a6" stroke-width="16" stroke-linecap="round" fill="none"/>
    <circle cx="19" cy="82" r="11" fill="#3b4252"/>
    <circle cx="181" cy="82" r="11" fill="#3b4252"/>`;
  }
  s += `<!-- Augen -->`;
  if (st === "jubel") {
  s += `<path d="M62 86 Q 72 74 82 86" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/>
    <path d="M118 86 Q 128 74 138 86" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/>`;
  } else if (st === "ruhig") {
  s += `<circle cx="72" cy="86" r="11" fill="#fff"/><circle cx="128" cy="86" r="11" fill="#fff"/>
    <circle cx="72" cy="88" r="6" fill="#1f2430"/><circle cx="128" cy="88" r="6" fill="#1f2430"/>
    <circle cx="74" cy="86" r="2" fill="#fff"/><circle cx="130" cy="86" r="2" fill="#fff"/>
    <path d="M62 70 Q 72 66 82 70" stroke="#e9edf3" stroke-width="3" stroke-linecap="round" fill="none"/>
    <path d="M118 70 Q 128 66 138 70" stroke="#e9edf3" stroke-width="3" stroke-linecap="round" fill="none"/>`;
  } else {
  s += `<circle cx="72" cy="85" r="12" fill="#fff"/><circle cx="128" cy="85" r="12" fill="#fff"/>
    <circle cx="74" cy="86" r="7" fill="#1f2430"/><circle cx="126" cy="86" r="7" fill="#1f2430"/>
    <circle cx="76" cy="83" r="2.5" fill="#fff"/><circle cx="128" cy="83" r="2.5" fill="#fff"/>`;
  }
  s += `<!-- Nase und Mund -->
  <ellipse cx="100" cy="106" rx="9" ry="6.5" fill="#1f2430"/>`;
  if (st === "jubel") {
  s += `<path d="M86 116 Q 100 136 114 116 Z" fill="#c2414b"/>
    <path d="M92 124 Q 100 130 108 124" stroke="#f28b96" stroke-width="4" stroke-linecap="round" fill="none"/>`;
  } else if (st === "ruhig") {
  s += `<path d="M90 119 Q 100 125 110 119" stroke="#1f2430" stroke-width="3.5" stroke-linecap="round" fill="none"/>`;
  } else {
  s += `<path d="M100 112 L 100 117" stroke="#1f2430" stroke-width="3" stroke-linecap="round"/>
    <path d="M88 117 Q 100 128 112 117" stroke="#1f2430" stroke-width="3.5" stroke-linecap="round" fill="none"/>`;
  }
  s += `<!-- Wangenröte -->
  <ellipse cx="62" cy="112" rx="8" ry="5" fill="#f4a3b0" opacity=".7"/>
  <ellipse cx="138" cy="112" rx="8" ry="5" fill="#f4a3b0" opacity=".7"/>`;
  if (st === "jubel") {
  s += `<!-- Funkeln -->
    <path d="M14 36 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4 z" fill="#ffc83d"/>
    <path d="M186 40 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3 z" fill="#ffc83d"/>`;
  }
  return `<svg class="questcoon ${klasse} stimmung-${st}" width="${groesse}" height="${Math.round(groesse * 1.1)}" viewBox="0 0 200 220" role="img" aria-label="Questcoon, der Waschbär">${s}</svg>`;
}
