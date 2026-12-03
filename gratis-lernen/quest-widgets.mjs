export function laptopView(el, powered = false) {
  const image = name => el("img",{src:new URL(name,import.meta.url).href,width:"1040",height:"500",alt:"",draggable:"false"});
  const desktop = el("span",{class:"quest-laptop-desktop"},el("i",{class:"quest-desktop-folder"}));
  return el("div",{class:"quest-laptop-view" + (powered ? " quest-boot-result has-charge is-powered" : ""),"aria-hidden":"true"},
    image("./quest-laptop.webp"),image("./quest-laptop-charging.webp"),desktop);
}

function tile(el, item, bench) {
  if (bench === "power") {
    return el("button",{type:"button",class:"quest-tile quest-laptop-control","data-item":item.id,"aria-label":item.label},
      el("span",{class:"quest-device-pin","aria-hidden":"true"}),
      el("span",{class:"quest-control-name",dir:"auto"},item.label));
  }
  if (bench === "potting") {
    const sign = item.id === "sign";
    const art = el("span",{class:"quest-piece", "aria-hidden":"true"});
    if (sign) art.append(el("span",{class:"quest-table-sign"},item.label));
    else art.append(el("i",{class:"quest-pot-wall"}),el("i",{class:"quest-pot-mouth"}),
        el("span",{class:"quest-pot-letter"},item.label));
    art.append(el("span",{class:"quest-marker"},"✓"));
    return el("button",{type:"button",class:"quest-tile quest-piece-button","data-item":item.id,"aria-label":item.label},
      art);
  }
  return el("button", {type:"button", class:"quest-tile", "data-item":item.id},
    el("span", {class:"quest-tile-glyph", "aria-hidden":"true"}, item.glyph),
    el("span", {class:"quest-tile-label"}, item.label));
}

function itemBench(step, draft, {el, button, t, format, onChange, onComplete}) {
  const sequence = step.kind === "sequence";
  const limit = step.required ?? step.items.length;
  const picked = [...draft];
  const bench = step.id === "fusion-label" ? "potting" : step.id === "computer-boot" ? "power" : null;
  const rack = el("div", {class:"quest-tile-rack" + (bench ? " quest-" + bench + "-bench" : "")});
  if (bench === "power") {
    rack.dir = "ltr";
    rack.append(laptopView(el));
  }
  const tray = el("div", {class:"quest-tray", role:"status", "aria-live":"polite"});
  const reset = button(t("undo"), () => { picked.pop(); update(); }, "quest-button quest-undo");
  const controls = [];
  function update() {
    if (bench === "power") {
      rack.classList.toggle("has-charge", picked.includes("charger"));
      rack.classList.toggle("is-powered", picked[0] === "charger" && picked[1] === "power");
    }
    for (const [index, control] of controls.entries()) {
      const selected = picked.includes(step.items[index].id);
      control.classList.toggle("is-picked", selected);
      if (!sequence) control.setAttribute("aria-pressed", String(selected));
      control.disabled = picked.length >= limit && (sequence || !selected);
    }
    reset.disabled = !picked.length;
    const names = picked.map(id => step.items.find(item => item.id === id).label);
    tray.replaceChildren(el("strong", {}, format(picked.length) + " / " + format(limit)),
      names.length ? el("span", {}, names.join(sequence ? " › " : " · ")) : el("span", {}, t("emptyTray")));
    onChange([...picked]);
  }
  function applySelection() {
    update();
    if (picked.length === limit) onComplete?.();
  }
  function pick(id) {
    const position = picked.indexOf(id);
    if (!sequence && position >= 0) picked.splice(position, 1);
    else if (picked.length < limit) picked.push(id);
    else return;
    applySelection();
  }
  for (const item of step.items) {
    const control = tile(el, item, bench);
    control.addEventListener("click", () => pick(item.id));
    controls.push(control);
    rack.append(control);
  }
  if (bench === "power") {
    rack.append(...["charger","sound","power"].map(id => controls[step.items.findIndex(item => item.id === id)]));
  }

  update();
  return el("div", {class:"quest-items", "data-kind":step.kind}, rack, tray, reset);
}

function instrumentView(step, panel, {el,t,format}) {
  if (step.instrument === "seeds") {
    const stock = el("output", {class:"quest-seed-stock"});
    const pots = step.dials.map(dial => {
      const soil = el("span", {class:"quest-soil", "aria-hidden":"true"});
      const label = el("span", {class:"quest-pot-label"});
      return {id:dial.id, soil, label, element:el("div",{class:"quest-pot"},soil,label)};
    });
    panel.append(el("div",{class:"quest-seed-tray"},stock, el("div",{class:"quest-pots"},pots.map(pot=>pot.element))));
    return values => {
      const rest = step.capacity - Object.values(values).reduce((sum,n) => sum + n, 0);
      stock.value = t("stock") + " · " + format(rest) + " / " + format(step.capacity);
      for (const pot of pots) {
        const quantity = values[pot.id];
        while (pot.soil.childElementCount > quantity) pot.soil.lastElementChild.remove();
        while (pot.soil.childElementCount < quantity) pot.soil.append(el("i"));
        pot.label.textContent = pot.id + " · " + format(values[pot.id]);
      }
    };
  }
  if (step.instrument === "ruler") {
    const [left,right] = step.dials;
    const points = Array.from({length:left.max - left.min + 1}, (_,i) =>
      el("span",{class:"quest-ruler-tick"},format(left.min + i)));
    const ruler = el("div",{class:"quest-ruler",dir:"ltr","aria-hidden":"true"},points);
    const length = el("output",{class:"quest-measurement"});
    panel.append(el("div",{class:"quest-rule-bench"},ruler,length));
    return values => {
      const a = values[left.id], b = values[right.id];
      for (const [i,point] of points.entries()) {
        const n = left.min + i;
        point.classList.toggle("is-left",n === a);
        point.classList.toggle("is-right",n === b);
        point.classList.toggle("in-span",n >= Math.min(a,b) && n <= Math.max(a,b));
      }
      length.value = t("span") + " · " + format(Math.abs(b - a)) + " " + left.unit;
    };
  }

  return () => {};
}

function dialBench(step, draft, context) {
  const {el, button, t, format, onChange} = context;
  const values = {...draft};
  const panel = el("div", {class:"quest-dials"});
  const instruments = instrumentView(step, panel,context);
  const controls = [];
  function update() {
    for (const {dial,input,value,less,more,unit} of controls) {
      const n = values[dial.id];
      const supply = step.capacity === undefined ? dial.max :
        step.capacity - Object.values(values).reduce((sum,count) => sum + count, 0) + n;
      input.max = Math.min(dial.max,supply);
      value.value = format(n) + unit;
      input.setAttribute("aria-valuetext", value.value);
      less.disabled = n <= dial.min;
      more.disabled = n >= Number(input.max);
    }
    instruments(values);
    onChange({...values});
  }
  for (const dial of step.dials) {
    const unit = dial.unit ? " " + dial.unit : "";
    const input = el("input", {type:"range", min:dial.min, max:dial.max, step:dial.step,
      value:values[dial.id], "aria-label":dial.label});
    const value = el("output", {class:"quest-dial-value"});
    const changed = () => { values[dial.id] = input.valueAsNumber; update(); };
    const less = button("−", () => { input.stepDown(); changed(); }, "quest-adjust");
    const more = button("+", () => { input.stepUp(); changed(); }, "quest-adjust");
    less.setAttribute("aria-label", dial.label + " · " + t("decrease"));
    more.setAttribute("aria-label", dial.label + " · " + t("increase"));
    input.addEventListener("input", changed);
    controls.push({dial,input,value,less,more,unit});
    panel.append(el("div", {class:"quest-dial"}, el("strong",{},dial.label), value,
      el("div", {class:"quest-slider"}, less, input, more)));
  }
  update();
  return panel;
}

export function defaultAnswer(step) {
  if (step.kind === "objects" || step.kind === "sequence") return [];
  if (step.kind === "dials") return Object.fromEntries(step.dials.map(dial => [dial.id, dial.initial]));
  return step.initial ?? "";
}

export function makeQuestWidget(step, draft, context) {
  if (step.kind === "objects" || step.kind === "sequence") return itemBench(step, draft, context);
  if (step.kind === "dials") return dialBench(step, draft, context);
  const {el, t, onChange} = context;
  const terminal = step.kind === "terminal";
  const sceneIsPrompt = terminal && step.scene.endsWith("$ _");
  const field = el(terminal ? "input" : "textarea", {class:"quest-editor", "data-kind":step.kind,
    dir:terminal || /\.(?:json|py|mjs)$/.test(step.fileName ?? "") ? "ltr" : "auto", spellcheck:"false", autocomplete:"off",
    autocapitalize:"off", maxlength:terminal ? 512 : 4096, ...(terminal ? {type:"text"} : {rows:5})});
  field.value = draft;
  field.addEventListener("input", () => onChange(field.value));
  return el("div", {class:"quest-writing" + (terminal ? " quest-terminal" : "")},
    terminal && !sceneIsPrompt ? el("pre",{class:"quest-terminal-context",dir:"ltr"},step.scene) : null,
    step.sample ? el("pre", {class:"quest-sample",dir:"auto"},step.sample) : null,
    el("label", {}, el("span", {class:"quest-editor-label"}, step.fileName ?? t(terminal ? "command" : "text")),
      terminal ? el("span",{class:"quest-command-line",dir:"ltr"},
        el("span",{"aria-hidden":"true"},sceneIsPrompt ? step.scene.slice(0,-2) : "$"),field) : field));
}
