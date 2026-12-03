const copy = {
  de:["Checkpoint", "Entdecken", "Ausprobieren", "Entscheiden", "Ergebnis"],
  en:["Checkpoint", "Discover", "Try it", "Decide", "Result"],
  ar:["المحطة", "اكتشف", "جرّب", "قرّر", "النتيجة"],
  ru:["Этап", "Изучить", "Попробовать", "Решить", "Результат"]
};

export function checkpointTrail(el, lang, index, labels) {
  const [name, ...defaults] = copy[lang] || copy.de;
  const steps = labels || defaults;
  const trail = el("ol", {class:"checkpoint-trail", "aria-label":name, lang},
    ...steps.map(label => el("li", {}, el("span", {class:"sr"}, label))));
  updateTrail(trail, index);
  return trail;
}

function updateTrail(trail, index) {
  Array.from(trail.children).forEach((item, i) => {
    item.classList.toggle("passed", i < index);
    if (i === index) item.setAttribute("aria-current","step");
    else item.removeAttribute("aria-current");
  });
}

// The lesson owns advancement and grading. This only displays its current position.
export function setCheckpoint(host, index) {
  if (!Number.isInteger(index) || index < 0 || index > 3) throw new RangeError("Checkpoint index must be 0..3");
  const previous = host.dataset.checkpoint;
  host.dataset.checkpoint = String(index);
  const trail = host.querySelector(".checkpoint-trail");
  if (trail) updateTrail(trail, index);
  if (previous === String(index)) return;
  const view = host.ownerDocument.defaultView;
  host.dispatchEvent(new view.CustomEvent("lesson-checkpoint", {bubbles:true,detail:{index}}));
  if (previous === undefined) return;
  const surface = host.querySelector("[data-checkpoint-surface]");
  if (!surface?.animate || view.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const toward = Number(previous) < index;
  surface.animate([
    {transform:"perspective(65rem) translate3d(0," + (toward ? "12" : "-8") + "px,-24px)",opacity:.75},
    {transform:"none",opacity:1}
  ], {duration:235,easing:"cubic-bezier(.16,.76,.22,1)"});
}

const segmenters = new Map();
export function sentences(text,lang) {
  if (!text) return [];
  let splitter=segmenters.get(lang);
  if (!splitter) {
    splitter=new Intl.Segmenter(lang,{granularity:"sentence"});
    segmenters.set(lang,splitter);
  }
  return [...splitter.segment(text)].map(part=>part.segment.trim()).filter(Boolean);
}
