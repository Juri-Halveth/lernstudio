import { mountQuestFlight } from "./quest-flight.mjs";
import { lessonSound } from "./lesson-sound.mjs";

const navigationWords = {
  repeat:["Noch einmal selbst lösen","Try it again","حلّ التمرين مجددًا","Решить ещё раз"],
  returnCourse:["Zurück zum Kurs","Back to course","العودة إلى الدورة","Вернуться к курсу"],
  practised:["Du hast die Aufgabe erneut gelöst.","You solved it again.","حللت التمرين مرة أخرى.","Ты снова решил задачу."],
  unavailable:["Diese Aufgabe kannst du nach dem ersten Abschluss wiederholen.","You can practise this exercise again after you finish it once.","يمكنك إعادة هذا التمرين بعد إتمامه للمرة الأولى.","Это задание можно повторить после первого прохождения."],
  exit:["Alle Lernpfade", "All learning paths", "كل مسارات التعلّم", "Все учебные маршруты"],
  station:["Zur Lernstation","Return to station","العودة إلى محطة التعلّم","К учебной станции"],
  launch:["Flug starten", "Start flight", "ابدأ الرحلة", "Начать полёт"],
  flying:["Flug zum Unterrichtsraum", "Flying to the classroom", "في الطريق إلى قاعة الدرس", "Полёт в учебный зал"]
};

// A replay is addressed by its original step ID and is available only in the
// profile that has already solved it. The URL also works after a reload.
export function courseReplay({link,lang,track}, records, idField, requestedId) {
  const column = {de:0,en:1,ar:2,ru:3}[lang];
  const text = key => navigationWords[key][column];
  const base = "#course/"+track;
  const index = requestedId ? records.findIndex(row=>row[idField]===requestedId) : -1;
  return {
    index, active:index>=0, unavailable:!!requestedId && index<0,
    unavailableText:text("unavailable"), success:text("practised"),
    again:stepId=>link(text("repeat"),base+"/"+encodeURIComponent(stepId),"quest-text-link quest-replay"),
    back:className=>link(text("returnCourse"),base,className)
  };
}

export function mountQuestChamber(container, {el, link, lang, track, returnToStation, initialStation, onLook, onArrive, replay}) {
  const languageIndex = {de:0, en:1, ar:2, ru:3}[lang] ?? 0;
  const t = key => navigationWords[key][languageIndex];
  const doc = container.ownerDocument;
  const win = doc.defaultView;
  const reducedMotion = win.matchMedia("(prefers-reduced-motion: reduce)");
  const root = el("section", {class:"quest-room", "data-track":track, dir:lang === "ar" ? "rtl" : "ltr"});
  const canvas = el("canvas", {class:"quest-flight", "aria-hidden":"true"});
  const surface = el("div", {class:"quest-surface"});
  const consolePanel = el("section", {class:"quest-console"});
  const exit = replay?.active ? replay.back("quest-exit quest-practice-return") : returnToStation
    ? link(t("station"), "#atlas/station/"+encodeURIComponent(returnToStation), "quest-exit")
    : link(t("exit"), "#course", "quest-exit");
  const status = el("p", {class:"quest-sr-only", role:"status", tabindex:"-1"});
  root.append(canvas, status, surface);
  container.replaceChildren(root);

  let station = initialStation;
  let flight;
  let revision = 0;
  let disposed = false;
  let finishNarration;
  let panelMotion;
  let pendingSwap;
  let departureMotion;
  let endDepartureWind;
  let departureShade;
  let startNextFlight;
  const inlineSign = lang === "ar" ? -1 : 1;

  function motionAllowed() {
    return !reducedMotion.matches && !doc.hidden && typeof consolePanel.animate === "function";
  }

  function cancelPanelMotion() {
    const current = panelMotion;
    panelMotion = null;
    pendingSwap = null;
    current?.cancel();
    delete root.dataset.transition;
    consolePanel.inert = false;
  }

  function reveal(kind) {
    if (!motionAllowed()) return;
    root.dataset.transition = "entering";
    // At touchdown the camera has already settled. Keep the desktop on that plane.
    let origin = "translate3d(" + (18 * inlineSign) + "px,8px,0)";
    let duration = 1100;
    if (kind === "landed") {
      origin = "none";
      duration = 580;
    } else if (kind === "summary") {
      origin = "translate3d(0,20px,0) scale(.978)";
      duration = 1560;
    }
    const animation = consolePanel.animate([
      {opacity:0,transform:origin}, {opacity:1,transform:"none"}
    ], {duration, easing:"cubic-bezier(.16,.59,.22,1)"});
    panelMotion = animation;
    animation.onfinish = () => {
      if (panelMotion === animation) cancelPanelMotion();
    };
  }

  // Keep the learner's last action in place while the camera turns. Only the
  // midpoint changes the current task, heading and focus; the room stays mounted.
  function handover(next, focus, draw) {
    if (pendingSwap) return;
    finishNarration?.();
    cancelPanelMotion();
    flight?.shiftView(next);
    if (!motionAllowed() || consolePanel.querySelector(".linux-workstation")) {
      draw(focus);
      return;
    }
    const exitHeld = () => doc.activeElement === exit;
    pendingSwap = () => {
      const focusHeading = focus && !exitHeld();
      cancelPanelMotion();
      if (disposed || !root.isConnected) return;
      draw(focusHeading);
      reveal();
    };
    root.dataset.transition = "leaving";
    consolePanel.inert = true;
    const animation = consolePanel.animate([
      {opacity:1, transform:"none"}, {opacity:1, transform:"none", offset:.36},
      {opacity:0, transform:"translate3d(" + (-12 * inlineSign) + "px,-4px,0)"}
    ], {duration:660,easing:"ease-in-out",fill:"forwards"});
    panelMotion = animation;
    animation.onfinish = () => {
      if (panelMotion === animation) pendingSwap?.();
    };
  }

  function clearDeparture() {
    startNextFlight = null;
    endDepartureWind?.();
    endDepartureWind = null;
    departureMotion?.cancel();
    departureMotion = null;
    departureShade?.remove();
    departureShade = null;
    delete root.dataset.departure;
  }

  // Change coordinate systems only at full cover. This also covers the CPU
  // fallback canvas, the desk, and its lighting as one visual scene.
  function leaveForNextStage(start) {
    cancelPanelMotion();
    finishNarration?.();
    consolePanel.inert = true;
    flight.shiftView(0);
    departureShade = el("div", {class:"quest-departure-shade", "aria-hidden":"true"});
    root.append(departureShade);
    root.dataset.departure = "leaving";
    const departureMs = 840;
    endDepartureWind = lessonSound(doc).beginWind("out", departureMs);
    departureMotion = departureShade.animate([{opacity:0}, {opacity:1}],
      {duration:departureMs,easing:"ease-in-out",fill:"forwards"});
    startNextFlight = () => {
      startNextFlight = null;
      endDepartureWind?.();
      endDepartureWind = null;
      const shade = departureShade;
      shade.style.opacity = "1";
      departureMotion.cancel();
      if (!motionAllowed()) {
        clearDeparture();
        start();
        return;
      }
      root.dataset.departure = "opening";
      start();
      departureMotion = shade.animate([{opacity:1},{opacity:0}],
        {duration:480,easing:"ease-out",fill:"forwards"});
      departureMotion.onfinish = clearDeparture;
    };
    departureMotion.onfinish = () => startNextFlight?.();
  }

  // A mobile keyboard may shrink only the visual viewport.
  const viewport = win.visualViewport;
  function fitViewport() {
    if (viewport?.scale === 1) root.style.setProperty("--quest-height", viewport.height + "px");
    else root.style.removeProperty("--quest-height");
  }
  viewport?.addEventListener("resize", fitViewport);
  fitViewport();
  // On portrait screens, preserve the part of the room above the actual lesson.
  const lessonSize = new win.ResizeObserver(() => {
    root.style.setProperty("--quest-lesson-height", consolePanel.offsetHeight + "px");
  });
  lessonSize.observe(consolePanel);
  function respectMotionPreference() {
    if (reducedMotion.matches || doc.hidden) {
      finishNarration?.();
      if (pendingSwap) pendingSwap();
      else cancelPanelMotion();
      if (startNextFlight) startNextFlight();
      else clearDeparture();
    }
  }
  reducedMotion.addEventListener("change", respectMotionPreference);
  doc.addEventListener("visibilitychange", respectMotionPreference);

  function lookAt(next, focus = true) {
    if (disposed || !["landed", "summary"].includes(root.dataset.journey)) return;
    handover(next, focus, focusHeading => {
      station = next;
      onLook(station, focusHeading);
    });
  }

  function project(phase, positionText) {
    finishNarration?.();
    root.dataset.phase = phase;
    root.dataset.view = String(station);
    if (positionText) consolePanel.setAttribute("aria-label", positionText);
    else consolePanel.removeAttribute("aria-label");
    consolePanel.scrollTop = 0;
  }

  function showRoom(kind, next, focus, arrival = false) {
    root.dataset.journey = kind;
    status.textContent = "";
    if (surface.contains(exit)) {
      for (const child of [...surface.children]) if (child !== exit) child.remove();
      surface.append(consolePanel);
    } else surface.replaceChildren(exit, consolePanel);
    station = next;
    onLook(station, focus);
    if (arrival) reveal(kind);
  }

  function stageLesson({id, title, index, stageId, station:next = initialStation, focus = true, launch = false, resume = false}) {
    if (disposed || pendingSwap || startNextFlight || root.dataset.journey === "flight") return;
    const stage = {id:stageId, index};
    if (root.dataset.journey === "landed" && root.dataset.stage === stageId) {
      handover(next, focus, focusHeading => {
        root.dataset.lesson = id;
        station = next;
        onLook(station, focusHeading);
      });
      return;
    }

    const start = () => prepareStage({id, title, stage, next, focus, resume, launch});
    if (launch && !resume && root.dataset.journey === "landed" && motionAllowed()) leaveForNextStage(start);
    else start();
  }

  function prepareStage({id, title, stage, next, focus, resume, launch}) {
    const stageId = stage.id;
    const token = ++revision;
    cancelPanelMotion();
    finishNarration?.();
    root.dataset.stage = stageId;
    root.dataset.lesson = id;
    flight ??= mountQuestFlight(canvas, {track, lang});
    if (resume) {
      flight.dock(stage);
      showRoom("landed", next, focus);
      return;
    }
    root.dataset.journey = "staging";
    delete root.dataset.phase;
    delete root.dataset.view;
    status.textContent = "";
    consolePanel.replaceChildren();
    surface.replaceChildren();
    flight.stage(stage);

    function depart() {
      if (disposed || token !== revision || root.dataset.journey !== "staging") return;
      root.dataset.journey = "flight";
      surface.replaceChildren(exit);
      status.textContent = t("flying");
      status.focus({preventScroll:true});
      flight.launch(stage, () => {
        if (disposed || token !== revision || !root.isConnected) return;
        onArrive?.(stageId);
        showRoom("landed", next, doc.activeElement !== exit, true);
      });
    }
    if (launch) {
      depart();
      return;
    }
    const heading = el("h1", {class:"quest-departure-title", tabindex:"-1"}, title);
    const start = el("button", {type:"button", class:"quest-launch"},
      t("launch"), el("span", {class:"quest-launch-arrow", "aria-hidden":"true"}));
    start.addEventListener("click", depart, {once:true});
    surface.append(exit, el("div", {class:"quest-departure"}, heading, start));
    if (focus) heading.focus({preventScroll:true});
  }

  function showSummary(next, focus = true) {
    if (disposed) return;
    ++revision;
    cancelPanelMotion();
    clearDeparture();
    finishNarration?.();
    flight?.dispose();
    flight = null;
    delete root.dataset.lesson;
    delete root.dataset.stage;
    showRoom("summary", next, focus, true);
  }

  function writeText(text) {
    finishNarration?.();
    const line = el("p", {class:"quest-narration"}, text);
    if (!text || reducedMotion.matches || doc.hidden) return line;
    const reference = el("span", {class:"quest-script-reference"}, text);
    const ink = el("span", {"aria-hidden":"true"});
    line.classList.add("is-writing");
    line.replaceChildren(reference, ink);
    const glyphs = Intl.Segmenter
      ? Array.from(new Intl.Segmenter(lang, {granularity:"grapheme"}).segment(text), part => part.segment)
      : Array.from(text);
    const increment = Math.ceil(glyphs.length / 30);
    let count = 0;
    const timer = win.setInterval(tick, 22);
    function tick() {
      count = Math.min(glyphs.length, count + increment);
      if (count === glyphs.length) finishNarration();
      else {
        ink.textContent = glyphs.slice(0, count).join("");
        if (line.isConnected) lessonSound(doc).projectTick();
      }
    }
    finishNarration = () => {
      win.clearInterval(timer);
      line.classList.remove("is-writing");
      line.replaceChildren(text);
      finishNarration = undefined;
    };
    tick();
    return line;
  }
  function dispose() {
    disposed = true;
    ++revision;
    cancelPanelMotion();
    clearDeparture();
    finishNarration?.();
    reducedMotion.removeEventListener("change", respectMotionPreference);
    doc.removeEventListener("visibilitychange", respectMotionPreference);
    lessonSize.disconnect();
    viewport?.removeEventListener("resize", fitViewport);
    flight?.dispose();
    root.remove();
  }
  return {consolePanel, stageLesson, showSummary, lookAt, project, writeText, dispose};
}
