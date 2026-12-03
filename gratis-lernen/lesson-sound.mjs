// The same mixer serves the course views. Only a user gesture opens its audio output.
const mixers = new WeakMap();
const setting = "gratis-lernen.lesson-sound.v1";
const labels = {
  de:["Lerngeräusche", "Ton an", "Ton aus", "Ton auf diesem Gerät nicht verfügbar"],
  en:["Lesson sounds", "Sound on", "Sound off", "Audio unavailable on this device"],
  ar:["أصوات الدرس", "الصوت مفعّل", "الصوت مكتوم", "الصوت غير متاح على هذا الجهاز"],
  ru:["Звуки урока", "Звук вкл.", "Звук выкл.", "Звук недоступен на этом устройстве"]
};
const lessonRoute = /^#(?:course|read|lab|play|room|workshop)\//;
const keyURL = new URL("./lesson-keys.wav", import.meta.url);
const windURL = new URL("./lesson-wind.wav", import.meta.url);

export function lessonSound(doc) {
  if (mixers.has(doc)) return mixers.get(doc);
  const win = doc.defaultView;
  const Context = win.AudioContext || win.webkitAudioContext;
  const button = doc.createElement("button");
  button.type = "button";
  button.className = "lesson-sound";
  const icon = doc.createElement("span");
  icon.className = "lesson-speaker";
  icon.setAttribute("aria-hidden", "true");
  const caption = doc.createElement("span");
  button.append(icon, caption);

  let enabled = true, language = "de";
  try { enabled = win.localStorage.getItem(setting) !== "off"; } catch {}
  let ctx, bus, projector, pendingResume, wind, voice, nextKey = 0, nextProjection = 0, cadence = 0;
  let unavailable = !Context;
  const banks = new Map();

  function label() {
    const [name, on, off, missing] = labels[language] || labels.de;
    caption.textContent = unavailable ? off : enabled ? on : off;
    button.title = unavailable ? missing : name;
    button.setAttribute("aria-label", button.title);
    button.setAttribute("aria-pressed", String(!unavailable && enabled));
    button.disabled = unavailable;
  }

  function bank(url) {
    if (!banks.has(url)) {
      const entry = {};
      entry.ready = win.fetch(url).then(response => {
        if (!response.ok) throw Error("Audio file unavailable");
        return response.arrayBuffer();
      }).then(bytes => ctx.decodeAudioData(bytes)).then(buffer => entry.buffer = buffer)
        .catch(() => null);
      banks.set(url, entry);
    }
    return banks.get(url);
  }

  function fadeWind() {
    if (!voice) return;
    const {gain, source, rotors} = voice;
    voice = null;
    const now = ctx.currentTime;
    if (gain.gain.cancelAndHoldAtTime) gain.gain.cancelAndHoldAtTime(now);
    else gain.gain.cancelScheduledValues(now);
    gain.gain.setTargetAtTime(0, now, .045);
    source.stop(now + .20);
    for (const rotor of rotors) rotor.stop(now + .20);
  }

  function shapeApproach(tone, gain, now, elapsed, duration) {
    const rotorLevel = ctx.createGain();
    rotorLevel.gain.value = .085;
    rotorLevel.connect(tone);
    // Two nearby blade tones beat gently under the stereo air sample.
    const rotors = ["triangle", "sawtooth"].map((shape, index) => {
      const rotor = ctx.createOscillator();
      rotor.type = shape;
      rotor.detune.value = index * 29;
      rotor.connect(rotorLevel);
      return rotor;
    });
    const smooth = value => {
      const t = Math.max(0, Math.min(1, value));
      return t * t * (3 - 2 * t);
    };
    const remaining = duration - elapsed;
    const steps = Math.ceil(remaining / .06);
    gain.gain.setValueAtTime(0, now);
    for (let i = 0; i <= steps; i++) {
      const ahead = remaining * i / steps;
      const phase = (elapsed + ahead) / duration;
      const boost = .17 + .83 * smooth(phase / .14);
      const cruise = 1 - .30 * smooth((phase - .33) / .31);
      const glide = 1 - smooth((phase - .62) / .38);
      const power = boost * cruise * glide;
      const time = now + ahead;
      tone.frequency.linearRampToValueAtTime(560 + 3100 * power, time);
      for (const rotor of rotors) rotor.frequency.linearRampToValueAtTime(68 + 79 * power, time);
      if (i) gain.gain.linearRampToValueAtTime(.72 * power * smooth(ahead / .065), time);
    }
    return {rotors, rotorLevel};
  }

  function playWind() {
    if (!wind || voice || !enabled || doc.hidden || ctx?.state !== "running") return;
    const buffer = bank(windURL).buffer;
    if (!buffer) return;
    const elapsed = Math.max(0, (win.performance.now() - wind.started) / 1000);
    const remaining = wind.duration - elapsed;
    if (remaining <= .08) return;
    const outgoing = wind.direction === "out";
    const source = ctx.createBufferSource(), tone = ctx.createBiquadFilter(), gain = ctx.createGain();
    const now = ctx.currentTime;
    source.buffer = buffer;
    source.loop = true;
    source.playbackRate.value = outgoing ? 1.24 : .93;
    tone.type = "lowpass";
    tone.Q.value = .56;
    let rotors = [], rotorLevel;
    if (wind.direction === "approach") {
      ({rotors, rotorLevel} = shapeApproach(tone, gain, now, elapsed, wind.duration));
    } else {
      const from = outgoing ? 560 : 2350, to = outgoing ? 2600 : 680;
      tone.frequency.setValueAtTime(from * (to/from) ** (elapsed / wind.duration), now);
      tone.frequency.exponentialRampToValueAtTime(to, now + remaining);
      gain.gain.setValueAtTime(0, now);
      const attack = Math.min(.25, remaining / 3);
      const release = Math.min(.22, remaining / 3);
      gain.gain.linearRampToValueAtTime(outgoing ? .60 : .48, now + attack);
      gain.gain.setTargetAtTime(0, now + remaining - release, release / 3);
    }
    source.connect(tone).connect(gain).connect(bus);
    source.onended = () => {
      if (voice?.source === source) voice = null;
      source.disconnect(); tone.disconnect(); gain.disconnect();
      for (const rotor of rotors) rotor.disconnect();
      rotorLevel?.disconnect();
    };
    voice = {source, gain, rotors};
    for (const rotor of rotors) {
      rotor.start(now);
      rotor.stop(now + remaining);
    }
    source.start(now, (elapsed * source.playbackRate.value) % buffer.duration);
    source.stop(now + remaining + .05);
  }

  function wake() {
    if (!enabled || unavailable || doc.hidden) return;
    if (!ctx) {
      try {
        ctx = new Context();
        bus = ctx.createGain();
        bus.gain.value = .72;
        bus.connect(ctx.destination);
        projector = ctx.createGain();
        projector.gain.value = .23;
        projector.connect(bus);
      } catch {
        unavailable = true;
        label();
        return;
      }
    }
    if (ctx.state !== "running" && !pendingResume) {
      pendingResume = ctx.resume().then(playWind).catch(() => {}).finally(() => { pendingResume = null; });
    }
  }

  function beginWind(direction, durationMs) {
    fadeWind();
    const flight = {direction, duration:durationMs / 1000, started:win.performance.now()};
    wind = flight;
    if (ctx && enabled && !doc.hidden) bank(windURL).ready.then(playWind);
    return () => {
      if (wind !== flight) return;
      wind = null;
      fadeWind();
    };
  }

  function stop() {
    wind = null;
    fadeWind();
  }

  function key(event) {
    if (!event.isTrusted || !enabled || doc.hidden) return;
    const field = event.target;
    if (!field.matches?.("input[type=text],input:not([type]),textarea") || field.readOnly || field.disabled ||
        !field.closest("#content") || field.closest(".lesson-notebook,.context-copy") || !lessonRoute.test(win.location.hash)) return;
    // Listen to edits, never to the field value. Pasting or restoring an answer is silent.
    if (!/^(?:insertText|insertCompositionText|insertLineBreak|insertParagraph|deleteContentBackward|deleteContentForward)$/.test(event.inputType)) return;
    wake();
    if (!ctx) return;
    const sample = bank(keyURL);
    if (sample.buffer && ctx.state === "running") playKey(sample.buffer);
    else {
      const typed = win.performance.now();
      Promise.all([sample.ready, pendingResume]).then(([buffer]) => {
        if (buffer && enabled && !doc.hidden && field === doc.activeElement && win.performance.now()-typed < 180) playKey(buffer);
      });
    }
  }

  function playKey(buffer) {
    if (ctx.state !== "running" || ctx.currentTime < nextKey) return;
    strike(buffer, bus, [1.01, .94, 1.07, .98, 1.04][cadence++ % 5]);
    nextKey = ctx.currentTime + .033;
  }

  function strike(buffer, channel, pitch) {
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = pitch;
    source.connect(channel);
    source.onended = () => source.disconnect();
    source.start();
  }

  // This quieter layer follows only characters that the projector actually reveals.
  function projectTick() {
    if (!enabled || doc.hidden || ctx?.state !== "running" || ctx.currentTime < nextProjection) return;
    const buffer = bank(keyURL).buffer;
    if (!buffer) return;
    strike(buffer, projector, 1.34);
    nextProjection = ctx.currentTime + .083;
  }

  function prime(event) {
    if (!event.isTrusted || !enabled || event.target.closest?.(".lesson-sound")) return;
    if (!event.target.closest?.("#content button,#content input,#content textarea") ||
        !lessonRoute.test(win.location.hash)) return;
    wake();
    if (ctx) bank(keyURL);
  }

  function setEnabled(on, gesture = false) {
    enabled = on;
    label();
    if (!on) {
      fadeWind();
      if (bus) bus.gain.value = 0;
    } else {
      if (!ctx && !gesture) return;
      wake();
      if (bus) {
        bus.gain.value = .72;
        bank(keyURL);
        if (wind) bank(windURL).ready.then(playWind);
      }
    }
  }

  button.addEventListener("click", () => {
    setEnabled(!enabled, true);
    try { win.localStorage.setItem(setting, enabled ? "on" : "off"); } catch {}
  });
  doc.addEventListener("input", key);
  for (const type of ["click", "pointerup", "keydown"]) doc.addEventListener(type, prime, true);
  doc.addEventListener("visibilitychange", () => { if (doc.hidden) stop(); });
  win.addEventListener("pagehide", stop);
  win.addEventListener("storage", event => {
    if (event.key === setting && event.newValue !== (enabled ? "on" : "off")) setEnabled(event.newValue !== "off");
  });

  function place(lang = doc.documentElement.lang, inside = doc.body.classList.contains("in-quest-room"), toolbar) {
    language = lang;
    label();
    const parent = toolbar || (inside ? doc.body : doc.querySelector(".utilities"));
    if (parent && button.parentNode !== parent) parent.append(button);
  }

  const mixer = {beginWind, projectTick, place};
  mixers.set(doc, mixer);
  return mixer;
}
