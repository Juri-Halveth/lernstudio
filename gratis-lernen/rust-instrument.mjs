import { rustCase } from "./rust-cases.mjs";

const svgNS = "http://www.w3.org/2000/svg";
const names = ["museum", "visitors", "samples"];
let nextDrawing = 0;

// Draw a recessed display on the object's face. Only the text node receives program output.
function display(x, y, width, height) {
  const center = width / 2;
  return `<g transform="translate(${x} ${y})">
    <rect x="-2" y="-2" width="${width + 4}" height="${height + 4}" rx="3" fill="#192c30" stroke="#bccbc1" stroke-width="1.5"/>
    <rect class="rust-display-glass" width="${width}" height="${height}" rx="2" fill="#122629"/>
    <path d="M3 3h${width - 6}" stroke="#88a59c" stroke-opacity=".48"/>
    <text class="rust-instrument-readout" x="${center}" y="${height * .73}" text-anchor="middle" font-family="Consolas,monospace" font-size="${height * .8}" font-weight="700" fill="#b5ffda"></text>
  </g>`;
}

function museum(id) {
  return `<g stroke-linejoin="round">
    <path d="m27 188 63-39 223 33 12 12-61 36-223-29z" fill="#08191c" opacity=".5"/>
    <path d="m34 183 49-31 216 31-49 32z" fill="#b5b4a1"/>
    <path d="m34 183 216 32v7L34 190z" fill="#7d9189"/><path d="m250 215 49-32v7l-49 32z" fill="#596c67"/>
    <path d="m43 179 40-24 212 30-42 25z" fill="#e1d6b7"/>
    <path d="m43 179 210 31v5L43 185z" fill="#a2a796"/>
    <path d="m59 72 188 28 44-28-188-28z" fill="#eadfc1"/>
    <path d="m247 100 44-28v102l-44 29z" fill="url(#${id}-side)"/>
    <path d="m256 109 26-17v62l-26 16z" fill="#314c4e" stroke="#929b88" stroke-width="2"/>
    <path d="m260 110 18-11v20l-18 17z" fill="#6c9695" opacity=".67"/>
    <path d="m269 101 0 62m-13-25 26-17" stroke="#a7b3a5" stroke-width="2"/>
    <g transform="matrix(1 .145 0 1 59 72)">
      <path d="M0 0h188v103H0z" fill="url(#${id}-stone)"/>
      <path d="M10 28h168v75H10z" fill="#7b8072"/>
      <path d="M35 32h117v70H35z" fill="#354d50"/>
      <path d="M40 36h48v64H40zm55 0h51v64H95z" fill="url(#${id}-glass)"/>
      <path d="m44 39 36 0-36 37zm56 0h22l-22 26z" fill="#d2e6df" opacity=".22"/>
      <path d="M90 36v65M41 59h105" stroke="#b0b7a5" stroke-width="2.1"/>
      <path d="M84 67v13m14-13v13" stroke="#e0c895" stroke-width="3" stroke-linecap="round"/>
      <path d="M1 22h21v81H1zm166 0h21v81h-21z" fill="#c6c2a8"/>
      <path d="M7 27v69m7-69v69m160-69v69m7-69v69" stroke="#a09e87" stroke-width="2"/>
      <path d="M0 0h188v20H0z" fill="#d6cbb0"/>
      ${display(39, -5, 107, 30)}
    </g>
    <path d="m51 65 45-29 204 29-46 30z" fill="#e6d9ba"/><path d="m51 65 203 30v5L51 70z" fill="#b9ad90"/>
    <path d="m254 95 46-30v5l-46 30z" fill="#889483"/>
    <path d="m65 62 32-19 179 25" fill="none" stroke="#fff1d2" stroke-width="2"/>
  </g>`;
}

function visitors(id) {
  return `<g stroke-linejoin="round">
    <ellipse cx="176" cy="199" rx="113" ry="15" fill="#08191c" opacity=".5"/>
    <path d="M112 98C92 85 81 53 89 38c6-11 20-10 30 3 12 15 15 36 12 48" fill="none" stroke="#5b7878" stroke-width="9"/>
    <path d="M110 91C92 76 86 53 92 40c5-9 16-6 24 4 9 11 13 27 12 40" fill="none" stroke="#cdd8c8" stroke-width="3"/>
    <path d="M74 105q-1-18 15-27l39-20q7-4 22-2l80 13q24 5 24 26v46q0 17-11 25l-36 24-20-7z" fill="url(#${id}-metal)"/>
    <path d="m87 87 36-21q7-4 22-2l77 12" fill="none" stroke="#e7e5cd" stroke-width="3"/>
    <path d="M77 106q0-18 18-16l97 16q19 3 19 24v47q0 23-22 22l-90-15q-22-4-22-26z" fill="url(#${id}-metal)" stroke="#758f8d" stroke-width="2"/>
    <path d="M85 113q0-16 13-14l89 15q16 3 16 18v41q0 18-14 17l-90-15q-14-2-14-19z" fill="#486663" stroke="#dae1cb" stroke-width="1.4"/>
    <g transform="matrix(1 .165 0 1 88 102)">
      ${display(6, 12, 100, 34)}
      <circle cx="8" cy="60" r="3" fill="#a6b5a5"/><circle cx="101" cy="60" r="3" fill="#a6b5a5"/>
      <path d="m7 61 2-2m91 2 2-2" stroke="#425854" stroke-width="1.2"/>
    </g>
    <path d="m224 116 21-12q5-2 9 2l9 8-7 32-17 9-14-6z" fill="#829a93"/>
    <ellipse cx="254" cy="130" rx="16" ry="24" transform="rotate(18 254 130)" fill="url(#${id}-knob)" stroke="#91aaa0" stroke-width="2"/>
    <ellipse cx="254" cy="130" rx="7" ry="12" transform="rotate(18 254 130)" fill="#354d50" stroke="#c0cbba"/>
    <path d="m143 75 37 6 9-5-36-6z" fill="#40595a"/>
    <g class="rust-click-plunger"><path d="m151 60 17 2v14l-17-2z" fill="#abbcb3"/>
      <path d="m135 57 16-10 40 6-16 11z" fill="#e6c891"/>
      <path d="m135 57 40 7v7l-40-7z" fill="#c39b60"/><path d="m175 64 16-11v6l-16 12z" fill="#876d50"/>
    </g>
  </g>`;
}

function samples(id) {
  const tubes = [[119,53],[144,57],[168,61],[192,65]].map(([x,y]) =>
    `<g transform="translate(${x} ${y})">
      <path d="M-7 0v67c0 11 14 12 14 0V0" fill="#a5cecc" fill-opacity=".29" stroke="#bce0d4" stroke-width="1.4"/>
      <path d="M-5 41q5 3 10 0v26c0 9-10 9-10 0z" fill="#71adab"/>
      <path d="M-3 6v32" stroke="#d7f0e2" stroke-width="1.5"/><ellipse rx="7.5" ry="2.8" fill="#2f5658" stroke="#b9dacf" stroke-width="1.3"/>
    </g>`).join("");
  return `<g stroke-linejoin="round">
    <path d="m51 180 65-42 186 31-59 42z" fill="#08191c" opacity=".5"/>
    <path d="m64 142 44-28 160 25-43 30z" fill="#bca87c"/>
    <path d="m64 142 161 27v26L64 169z" fill="url(#${id}-stone)"/><path d="m225 169 43-30v25l-43 31z" fill="#8d8a70"/>
    <path d="m74 123 31-20v17l-31 20z" fill="#819690"/>
    <path d="m79 121 8 1v25l-8-1zm147 14 8 1v22l-8-1z" fill="#9cae9e"/>
    <path d="m244 119 7-5v31l-7 4z" fill="#7d8f83"/>
    <path d="m71 108 37-24 149 23-37 25z" fill="#d4c49c"/>
    <path d="m71 108 149 24v6L71 115z" fill="#afa17f"/><path d="m220 132 37-25v6l-37 25z" fill="#8f8e71"/>
    ${tubes}
    <path d="m70 113 150 24 37-25" fill="none" stroke="#e1cd9b" stroke-width="3"/>
    <g transform="matrix(1 .162 0 1 79 143)">${display(19, -6, 92, 26)}</g>
    <path d="m75 163 8 1m111 17 10 2" stroke="#8a927c" stroke-width="2.5"/>
  </g>`;
}

function drawing(doc, lesson) {
  const id = "rust-drawing-" + ++nextDrawing;
  const svg = doc.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", "18 24 304 204");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.dataset.instrument = names[lesson - 1];
  // All drawing markup and gradient stops are authored here. The runtime value uses textContent.
  svg.innerHTML = `<defs>
    <linearGradient id="${id}-stone" x2=".2" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#dfd5b5"/><stop offset="1" stop-color="#a1ab99"/></linearGradient>
    <linearGradient id="${id}-metal" x2=".65" y2="1"><stop stop-color="#e1dec6"/><stop offset=".34" stop-color="#acbeb2"/><stop offset=".65" stop-color="#809c96"/><stop offset="1" stop-color="#547271"/></linearGradient>
    <linearGradient id="${id}-knob"><stop stop-color="#304a4c"/><stop offset=".5" stop-color="#83a196"/><stop offset="1" stop-color="#314849"/></linearGradient>
    <linearGradient id="${id}-glass" x2="1" y2="1"><stop stop-color="#709798"/><stop offset="1" stop-color="#2a464c"/></linearGradient>
    <linearGradient id="${id}-side" x2=".7" y2="1"><stop stop-color="#adb39b"/><stop offset="1" stop-color="#798c80"/></linearGradient>
  </defs>` + [museum, visitors, samples][lesson - 1](id);
  return svg;
}

export function mountRustInstrument(host) {
  let currentLesson = 0;
  let svg;
  host.setAttribute("aria-hidden", "true");
  return {
    update({ lesson, variant, command, phase }) {
      host.hidden = phase === "complete" || phase === "transfer";
      if (host.hidden) return;
      const example = rustCase(lesson, variant);
      if (currentLesson !== lesson) {
        svg = drawing(host.ownerDocument, lesson);
        host.replaceChildren(svg);
        currentLesson = lesson;
      }
      const finished = phase === "result" || phase === "demo-result";
      const value = finished && command === "run" && !example.diagnostic ? example.stdout.trimEnd() : "";
      svg.dataset.powered = String(value !== "");
      svg.querySelector(".rust-instrument-readout").textContent = value;
    },
    dispose() { host.replaceChildren(); }
  };
}
