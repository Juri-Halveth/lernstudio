import { orbitState, radioState, defaults, inspect, archived } from "./experiments.mjs";
import { paint } from "./globe.mjs";
import { lessons } from "./lessons.mjs";
import { RHINE, FRA, station, records, clamp, version } from "./orbit.mjs";
import { receipt, verify, digest } from "./network.mjs";
import { feeds, normalize, freshness, website } from "./sources.mjs";
// Keep settings across lab tabs only while the same learner remains active.
const sessions = new WeakMap();
function sessionFor(profile) {
  const scope = profile.storageScope();
  const previous = sessions.get(profile);
  if (previous?.scope === scope) return previous;
  const session = { scope, settings: defaults(), observation: null };
  sessions.set(profile, session);
  const unsubscribe = profile.subscribe(() => {
    if (profile.storageScope() === scope) return;
    if (sessions.get(profile) === session) sessions.delete(profile);
    unsubscribe();
  });
  return session;
}
const iso = (ms) => new Date(ms).toISOString().slice(0, 19).replace("T", " ") + " UTC";
export function mountPlanet(host, { el: h, button, link, lang, id, profile }) {
  const session = sessionFor(profile);
  // The unscoped v1 journal has no trustworthy owner. Leave it untouched.
  const key = "planet.evidence.v2:" + session.scope;
  const current = () =>
    !destroyed && sessions.get(profile) === session && profile.storageScope() === session.scope;
  const i = ["de", "en", "ar", "ru"].indexOf(lang);
  const w = (...values) => values[i],
    mode = ["orbit", "radio", "net"].includes(id) ? id : "orbit";
  const orbit = mode === "orbit",
    net = mode === "net",
    q = session.settings;
  const lesson = lessons[mode],
    label = lesson[0][i],
    format = (x, n = 1) => (Number.isFinite(x) ? x.toFixed(n) : "—");
  document.title = label + " · Gratis Lernen";
  const div = (c, ...a) => h("div", { class: c }, ...a),
    tag = (name, ...a) => h(name, {}, ...a);
  const btn = (name, fn) => button(name, fn, "p-btn");
  const camera = { pitch: 23, yaw: net ? 34 : 39, zoom: 1 };
  const panel = div("p-controls"),
    hud = div("p-hud"),
    values = div("p-values"),
    readout = div("p-readout"),
    badge = div("p-badge");
  const notes = h("output", { "aria-live": "polite", class: "p-notes" });
  const canvas = h("canvas", {
    tabindex: "0",
    dir: "ltr",
    role: "img",
    "aria-label": w(
      "Erde drehen mit Pfeiltasten, Zoom mit Plus und Minus",
      "Arrow keys rotate Earth, plus and minus zoom",
      "الأسهم للتدوير وزرّا الجمع والطرح للتكبير والتصغير",
      "Стрелки для поворота, плюс и минус для масштаба",
    ),
  });
  const title = w("Planetenlabor", "Planet lab", "مختبر الكوكب", "Лаборатория планеты");
  const rhine = w("Rheinland", "Rhineland", "الراين", "Рейн");
  const local = w("Datei laden", "Load file", "تحميل ملف", "Открыть файл");
  const info = w("Modell & Quellen", "Model & sources", "النموذج والمصادر", "Модель и источники");
  const nav = h(
    "nav",
    { "aria-label": title, class: "p-nav" },
    ...["orbit", "radio", "net"].map((x, j) =>
      h(
        "a",
        { href: "#planet/" + x, "aria-current": x === mode ? "page" : null },
        tag("span", "0" + (j + 1)),
        [
          w("Umlaufbahn", "Orbit", "المدار", "Орбита"),
          w("Funk", "Radio", "الراديو", "Радио"),
          w("Internet", "Internet", "الإنترنت", "Интернет"),
        ][j],
      ),
    ),
  );
  const head = div(
    "p-head",
    div("p-kicker", link("‹ " + w("Wissensatlas", "Atlas", "الأطلس", "Атлас"), "#wissen"), " / ", title),
    nav,
  );
  const copy = div("p-copy", tag("h1", label), tag("p", lesson[1][i]));
  let state,
    scene,
    frame = 0,
    destroyed = false;
  const controls = [];
  function redraw() {
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!destroyed && scene) paint(canvas, camera, scene);
      });
  }
  function move(dx, dy, scale = 1) {
    camera.yaw += dx;
    camera.pitch = clamp(camera.pitch + dy, -88, 88);
    camera.zoom = clamp(camera.zoom * scale, 0.45, 2.4);
    redraw();
  }
  const zoom = div(
    "p-zoom",
    btn("−", () => move(0, 0, 0.84)),
    btn("＋", () => move(0, 0, 1.19)),
    btn("◎", () => {
      Object.assign(camera, { pitch: 23, yaw: 39, zoom: 1 });
      redraw();
    }),
  );
  zoom.lastChild.setAttribute("aria-label", w("Ansicht zentrieren", "Centre view", "توسيط", "В центр"));
  let drag;
  canvas.onpointerdown = (e) => {
    drag = [e.clientX, e.clientY];
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onlostpointercapture = () => (drag = null);
  canvas.onpointermove = (e) => {
    if (!drag) return;
    move((drag[0] - e.clientX) * 0.32, (e.clientY - drag[1]) * 0.32);
    drag = [e.clientX, e.clientY];
  };
  canvas.onkeydown = (e) => {
    const key = {
      ArrowLeft: [-8, 0],
      ArrowRight: [8, 0],
      ArrowUp: [0, 8],
      ArrowDown: [0, -8],
      "+": [0, 0, 1.18],
      "-": [0, 0, 0.85],
    }[e.key];
    if (Array.isArray(key)) {
      e.preventDefault();
      move(...key);
    }
  };
  function range(k, name, min, max, step, suffix) {
    const input = h("input", {
      type: "range",
      min,
      max,
      step,
      "data-field": k,
      "aria-label": name,
      dir: "ltr",
    });
    const text = h("b", { dir: "ltr" });
    const row = h("label", { class: "p-range" }, div("p-between", name, text), input);
    controls.push(() => {
      input.value = q[k];
      text.textContent =
        k === "dt"
          ? Math.floor(q[k] / 3600) + "h " + Math.floor((q[k] % 3600) / 60) + "m " + (q[k] % 60) + "s"
          : q[k] + suffix;
    });
    input.oninput = () => {
      q[k] = Number(input.value);
      update();
    };
    return row;
  }
  function select(k, name, choices) {
    const a = h(
      "select",
      { "data-field": k, "aria-label": name },
      ...choices.map(([value, text]) => h("option", { value }, text)),
    );
    controls.push(() => (a.value = String(q[k])));
    a.onchange = () => {
      q[k] = typeof q[k] === "number" ? Number(a.value) : a.value;
      if (k === "model") q.dt = q.model === "circle" ? 120 : 1740;
      update();
    };
    return h("label", { class: "p-select" }, name, a);
  }
  function check(k, text) {
    const a = h("input", { type: "checkbox", "data-field": k });
    a.onchange = () => {
      q[k] = a.checked;
      update();
    };
    controls.push(() => (a.checked = q[k]));
    return h("label", { class: "p-check" }, a, text);
  }
  function group(text, ...children) {
    return h("details", { class: "p-extra" }, tag("summary", text), ...children);
  }
  function sourcePick() {
    const input = h("input", {
      type: "file",
      accept: orbit ? ".json,.txt,.tle,.raw" : ".json,.raw",
      "aria-label": local,
    });
    input.onchange = async () => {
      const file = input.files[0];
      if (!file) return;
      try {
        if (file.size > 262144) throw Error();
        const bytes = new Uint8Array(await file.arrayBuffer()),
          raw = new TextDecoder("utf-8", { fatal: true }).decode(bytes),
          rawHash = await digest(bytes);
        if (!current()) return;
        if (orbit) {
          const rows = records(raw);
          if (rows.length !== 1) throw Error();
          orbitState({ ...q, record: rows[0], model: "SGP4", dt: 0 });
          Object.assign(q, {
            model: "SGP4",
            record: rows[0],
            rawHash,
            source: "GP · " + rows[0].norad,
            dt: 0,
          });
        } else {
          const data = JSON.parse(raw);
          const k = data?.data ? "ris" : data?.[0]?.af === 6 ? "atlas6" : "atlas";
          session.observation = { ...normalize(k, raw), rawHash, source: feeds[k] };
        }
        notes.textContent = "SHA-256 · " + rawHash.slice(0, 16);
        update();
      } catch {
        notes.textContent = w(
          "Import abgelehnt. Voriger Stand bleibt.",
          "Import rejected. Previous data retained.",
          "رُفض الملف. بقيت البيانات السابقة.",
          "Файл отклонён. Данные не изменены.",
        );
      }
    };
    return div(
      "p-file",
      input,
      ...Object.entries(feeds)
        .filter(([k]) => (orbit ? k === "gp" : k !== "gp"))
        .map(([k, url]) =>
          h(
            "a",
            { href: url, rel: "noreferrer", target: "_blank" },
            k === "gp" ? "CelesTrak · ISS" : k.toUpperCase() + " ↗",
          ),
        ),
    );
  }
  const rainLabel = w("Regen", "Rain", "المطر", "Дождь");
  const reset = btn(w("Zurücksetzen", "Reset", "إعادة ضبط", "Сброс"), () => {
    Object.assign(q, defaults());
    session.observation = null;
    notes.textContent = "";
    update();
  });
  if (orbit) {
    const jump = btn(w("Nächster Aufgang", "Next rise", "الشروق التالي", "Следующий восход"), () => {
      const e =
        state?.events.find((x) => x.event === "AOS" && x.ms > state.s.ms + 1000) ??
        state?.events.find((x) => x.event === "AOS");
      if (e) {
        q.dt = Math.min(86400, Math.ceil((e.ms - (state.s.epoch ?? 0)) / 1000));
        update();
      }
    });
    controls.push(() => (jump.disabled = !state?.events.some((x) => x.event === "AOS")));
    const archive = div(
      "p-pair",
      ...archived.map((r) =>
        btn(r.norad, () => {
          Object.assign(q, {
            record: r,
            rawHash: null,
            source: "V3 · 2025 · " + r.norad,
            dt: 0,
            model: "SGP4",
          });
          update();
        }),
      ),
    );
    panel.append(
      select("model", w("Bahnmodell", "Orbit model", "نموذج المدار", "Модель"), [
        ["SGP4", "SGP4 / SDP4"],
        ["Kepler", "Kepler"],
        ["circle", w("Kreisbahn", "Circular", "دائري", "Круговая")],
      ]),
      range(
        "dt",
        w("Zeit ab Epoche", "Time since epoch", "منذ الحقبة", "Время от эпохи"),
        0,
        86400,
        1,
        "",
      ),
      div("p-pair", jump, reset),
      group(
        w("Scanner & GP-Import", "Scanner & GP input", "الماسح واستيراد GP", "Сканер и импорт GP"),
        range("scanner", "Δθ · ±3°", -12, 12, 1, "°"),
        tag(
          "p",
          w(
            "Gelbe Fläche = Blickfeld am Boden. Das ist keine Funkverbindung.",
            "Yellow area = footprint. No radio link is implied.",
            "المساحة الصفراء هي مجال الرؤية ولا تعني وجود اتصال.",
            "Жёлтая область — поле зрения, без вывода о радиосвязи.",
          ),
        ),
        archive,
        tag("p", "V3 · ISS / HST / CAPELLA-11 / NAVSTAR 60"),
        tag("p", "1 × GP JSON / TLE"),
        sourcePick(),
      ),
    );
  } else if (!net) {
    const tec = range("tec", "VTEC", 0, 120, 1, " TECU"),
      time = range("gridMinute", "NOAA · 17:35 UTC +", 0, 10, 1, " min");
    controls.push(() => {
      tec.hidden = q.grid;
      time.hidden = !q.grid;
    });
    panel.append(
      range("freq", "A · Uplink", 1, 40, 0.5, " GHz"),
      range("rain", rainLabel, 0, 50, 1, " mm/h"),
      div(
        "p-pair",
        btn(w("Starkregen", "Storm", "مطر غزير", "Ливень"), () => {
          q.rain = 50;
          update();
        }),
        reset,
      ),
      group(
        w(
          "Antenne & Atmosphäre",
          "Antenna & atmosphere",
          "الهوائي والغلاف الجوي",
          "Антенна и атмосфера",
        ),
        range("down", "B · Downlink", 1, 40, 0.5, " GHz"),
        range("offset", "A · Δθ", 0, 20, 0.5, "°"),
        range("offsetB", "B · Δθ", 0, 20, 0.5, "°"),
        range("t", "S1-01", 0, 660, 1, " s"),
        check("grid", "NOAA · GloTEC"),
        tec,
        time,
      ),
    );
  } else {
    const obs = group("RIPE Atlas / RIS", sourcePick());
    const diagram = div("p-as");
    const bgp = group(
      "BGP · LOCAL_PREF",
      select("preference", "AS64514", [
        [80, "80"],
        [100, "100"],
        [120, "120"],
      ]),
      check(
        "withdraw",
        w(
          "AS64513 zieht Route zurück",
          "AS64513 withdraws route",
          "سحب مسار AS64513",
          "AS64513 отзывает маршрут",
        ),
      ),
      diagram,
      tag(
        "p",
        w(
          "Die höhere lokale Präferenz gewinnt vor der kürzeren AS-Folge. Ein IXP ist dabei kein Pflichtschritt.",
          "Higher local preference outranks a shorter AS path. No IXP is required.",
          "الأفضلية المحلية الأعلى تسبق المسار الأقصر، ولا يلزم التبادل عبر نقطة محددة.",
          "Локальный приоритет важнее длины пути AS. Проход через IXP не обязателен.",
        ),
      ),
    );
    const dnsBox = group(
      "DNS",
      check("cache", "Cache"),
      select("af", "IP", [
        [4, "IPv4"],
        [6, "IPv6"],
      ]),
      select(
        "status",
        "DNS",
        ["OK", "NXDOMAIN", "TIMEOUT"].map((x) => [x, x]),
      ),
    );
    controls.push(() => {
      bgp.hidden = dnsBox.hidden = !q.logical;
      const { chosen, offers, prefix } = state.bgp;
      diagram.replaceChildren(
        tag("b", "SIMULATED · " + prefix),
        ...offers.map((a, j) =>
          div(
            a === chosen ? "selected" : "",
            tag("strong", "P " + a.preference),
            ...a.path.map((n) => tag("span", "AS" + n)),
            j === 0 && q.withdraw ? "×" : "",
          ),
        ),
      );
    });
    panel.append(
      div(
        "p-pair",
        check("physical", w("Orte", "Places", "المواقع", "Места")),
        check("logical", "DNS / BGP"),
        check("measured", w("Belege", "Evidence", "الأدلة", "Данные")),
      ),
      range(
        "delay",
        w("Kontakt ab", "Contact starts", "بداية الاتصال", "Начало связи"),
        0,
        5000,
        100,
        " ms",
      ),
      range("ttl", "TTL", 1, 8, 1, " s"),
      group(
        w("Warteschlange & Funk", "Queue & radio", "الطابور والراديو", "Очередь и радио"),
        range("queue", "FIFO", 0, 66000, 1000, " B"),
        range("rain", rainLabel, 0, 50, 1, " mm/h"),
        reset,
      ),
      dnsBox,
      bgp,
      obs,
    );
    controls.push(() => (obs.hidden = !q.measured));
  }

  const metric = (k, v) => div("p-metric", tag("dt", k), h("dd", { dir: "auto" }, String(v)));
  const cell = (k, v) => h("tr", {}, tag("th", k), h("td", { dir: "auto" }, String(v)));
  const arc = w("Großkreis", "Great circle", "دائرة عظمى", "Дуга");
  const fiber = w("Faser ab", "Fibre from", "أدنى زمن للألياف", "Волокно от");
  const unitMs = (x) => format(x, 3) + " ms";
  const data = h("div", { class: "p-evidence" });
  const detailRows = tag("tbody"),
    details = group(w("Rechenwerte", "Numerical data", "قيم الحساب", "Числа"), tag("table", detailRows));
  const showTime = (t, circle) => (circle ? "T + " + format(t / 1000, 1) + " s" : iso(t));
  const unknown = w("unbekannt", "unknown", "غير معروف", "неизвестно");
  function update() {
    const now = Date.now();
    try {
      state = orbit ? orbitState(q) : radioState(q);
      const rows = [],
        facts = [],
        blocks = [];
      scene = {
        ...state.scene,
        marker: rhine,
        label: orbit ? (q.model === "circle" ? "S1-01" : q.record.name.slice(0, 16)) : "S1-01",
      };
      if (orbit) {
        const { s, view, events } = state,
          circle = q.model === "circle";
        const visible = scene.visible;
        const status = visible
          ? w("Über Horizont", "Above horizon", "فوق الأفق", "Над горизонтом")
          : w("Unter Horizont", "Below horizon", "تحت الأفق", "Под горизонтом");
        badge.textContent = status;
        hud.textContent = circle ? "SIMULATED · " + showTime(s.ms, true) : "PREDICTED · " + iso(s.ms);
        facts.push(
          metric(w("Höhe", "Height", "العلو", "Высота"), format(s.km, 0) + " km"),
          metric("Elevation", format(view.el) + "°"),
          metric(w("Tempo", "Speed", "السرعة", "Скорость"), format(s.speed, 2) + " km/s"),
        );
        const delta = circle
          ? ""
          : format((now - q.record.epoch) / 3600000, 1) +
            " h · " +
            freshness(q.record.epoch, now, 86400000);
        blocks.push(
          tag("strong", circle ? "V3 · 24 × 1 200 km" : q.source + " · " + q.model),
          tag("p", circle ? "SIMULATED" : "CATALOG · " + iso(s.epoch) + " · " + delta),
        );
        const next = events.find((e) => e.ms > s.ms);
        blocks.push(tag("p", next ? next.event + " · " + showTime(next.ms, circle) : "AOS / LOS · —"));
        rows.push(
          cell("ECEF~ · km", s.pos.map((x) => format(x, 3)).join(" / ")),
          cell("Az / El", format(view.az) + "° / " + format(view.el) + "°"),
          cell("ρ / dρ/dt", format(view.range) + " km / " + format(view.rate, 3) + " km/s"),
          cell("T", format(state.period, 2) + " s"),
          cell(
            "hp / ha · R = 6371 km",
            (s.meanExtremaKm ?? [1200, 1200]).map((x) => format(x)).join(" / ") + " km",
          ),
        );
        blocks.push(
          tag(
            "p",
            "FOV ±3° · Δθ " +
              q.scanner +
              "° · " +
              (state.scene.scan.inside
                ? w("Ziel im Feld", "Target in view", "ضمن المجال", "Цель в поле")
                : w("Außerhalb", "Outside", "خارج المجال", "Вне поля")),
          ),
        );
        rows.push(cell("Nadir", format(state.scene.scan.nadir, 2) + "°"));
        if (state.diff !== null) rows.push(cell("Δ Kepler / SGP4", format(state.diff, 3) + " km"));
        for (const e of events) rows.push(cell(e.event, showTime(e.ms, circle)));
      } else {
        const { views, budgets, km, fiberMs, r, dns } = state;
        const [up, down] = budgets;
        const lost = !up?.ok ? "A" : !down?.ok ? "B" : "";
        const status = lost
          ? lost + " · " + w("Funk gesperrt", "RF blocked", "لا اتصال", "Радио недоступно")
          : r
            ? w("Pfad möglich", "Path possible", "مسار ممكن", "Путь доступен")
            : w("Keine Zustellung", "No delivery", "لا تسليم", "Нет доставки");
        badge.textContent = status;
        hud.textContent = "SIMULATED · S1-01 · T + " + q.t + " s";
        if (net) {
          scene = {
            mode: "net",
            physical: q.physical,
            ground: station(FRA).pos,
            marker: q.physical ? "Frankfurt · IXP" : "",
            left: rhine,
            distance: arc + " · " + format(km) + " km",
          };
          if (q.physical)
            facts.push(metric(arc, format(km) + " km"), metric(fiber, "≥ " + unitMs(fiberMs)));
          facts.push(metric("16 B · RF", r ? unitMs(r.arrival) : "—"));
          blocks.push(
            tag("strong", r ? "A  ›  S1-01  ›  B  ·  16 B" : status),
            tag("p", "A · " + rhine + " / B · Frankfurt · " + rainLabel + " " + q.rain + " mm/h"),
          );
          if (q.physical)
            rows.push(
              cell("DE-CIX Frankfurt", "IXP"),
              cell("Cable", unknown),
              cell("A / B · WGS84", RHINE.join(", ") + " / " + FRA.join(", ")),
            );
          if (q.logical) {
            blocks.push(
              tag("p", "DNS · IPv" + q.af + " · " + dns.stages.join(" › ") + " · " + dns.status),
              tag("p", "BGP · SIMULATED · AS64512 › " + state.bgp.chosen.path.join(" › ")),
              tag("p", "IP · ISP › … › " + unknown + " · Anycast / IXP ?"),
            );
            const o = q.measured ? session.observation : null;
            blocks.push(
              tag(
                "p",
                o?.path
                  ? o.collector + " · " + o.prefix + " · AS " + o.path.join(" › ")
                  : "BGP · " + unknown,
              ),
            );
          }
          if (q.measured) {
            const o = session.observation;
            blocks.push(
              tag(
                "p",
                "MEASURED · gratis-lernen.de · IPv4 · " +
                  iso(Date.parse(website.start)) +
                  " · " +
                  freshness(Date.parse(website.start), now, 3600000),
              ),
              tag(
                "p",
                "DNS A " +
                  unitMs(website.aMs) +
                  " · AAAA " +
                  website.aaaa +
                  " · HTTPS " +
                  website.status +
                  " / " +
                  unitMs(website.headersMs) +
                  " · ICMP 2/2 · 32 ms",
              ),
            );
            rows.push(
              cell(
                "HTTPS",
                w("Zeit bis zum Header", "Time to headers", "الوقت حتى الترويسة", "Время до заголовков"),
              ),
              cell("DNS cache / route", unknown),
            );
            if (o) {
              blocks.push(
                tag("p", "MEASURED · " + iso(o.time) + " · " + freshness(o.time, now, 3600000)),
              );
              if (o.af)
                blocks.push(
                  tag(
                    "p",
                    "Atlas #" +
                      o.id +
                      " · Probe " +
                      o.probe +
                      " · IPv" +
                      o.af +
                      " · " +
                      o.received +
                      "/" +
                      o.sent +
                      " · RTT " +
                      (o.avgMs === null ? "—" : unitMs(o.avgMs)),
                  ),
                );
              if (o.path) blocks.push(tag("p", "RIPEstat · " + o.collector + " · " + o.prefix));
            } else blocks.push(tag("p", "RIPE Atlas / RIS · UNKNOWN ↧"));
          }
          if (r)
            for (const leg of r.legs)
              rows.push(cell(leg.id, "Δt " + unitMs(leg.cost) + " / +" + unitMs(leg.wait)));
        } else {
          const value = (x) => (x ? format(x.margin) + " dB" : "—");
          facts.push(
            metric("A · Uplink", value(up)),
            metric("B · Downlink", value(down)),
            metric("A · Δt", up ? format(up.ionoNs, 3) + " ns" : "—"),
          );
          blocks.push(
            tag("strong", "A · " + rhine + " / B · Frankfurt"),
            tag(
              "p",
              q.grid
                ? "NOAA · INFERRED · " + iso(state.when) + " · " + freshness(state.when, now, 3600000)
                : "VTEC · SIMULATED",
            ),
            tag(
              "p",
              format(state.tec, 2) +
                " TECU · A " +
                format(views[0].el) +
                "° · B " +
                format(views[1].el) +
                "°",
            ),
          );
        }
        budgets.forEach((v, j) => {
          const z = j ? "B" : "A",
            p = views[j];
          rows.push(
            cell(z + " · Az / El", format(p.az) + "° / " + format(p.el) + "°"),
            cell(z + " · Δθ", format(p.drive.error, 3) + "°"),
          );
          if (v)
            for (const [k, n] of [
              ["fspl", "dB"],
              ["rain", "dB"],
              ["gas", "dB"],
              ["cloud", "dB"],
              ["pointing", "dB"],
              ["stec", "TECU"],
              ["ionoNs", "ns"],
              ["df", "Hz"],
              ["residualHz", "Hz"],
              ["cn0", "dB Hz"],
              ["ebn0", "dB"],
              ["margin", "dB"],
              ["maxBps", "bit/s · max"],
            ])
              rows.push(cell(z + " · " + k, format(v[k], 3) + " " + n));
        });
      }
      badge.classList.toggle("p-warn", orbit ? !scene.visible : !state.r);
      values.replaceChildren(...facts);
      detailRows.replaceChildren(...rows);
      readout.replaceChildren(...blocks);
      controls.forEach((fn) => fn());
      redraw();
    } catch (e) {
      state = null;
      scene = null;
      values.replaceChildren();
      detailRows.replaceChildren();
      readout.replaceChildren();
      canvas.width = canvas.width;
      hud.textContent = "UNAVAILABLE";
      badge.textContent = unknown;
      notes.textContent = String(e.message).slice(0, 60);
    }
  }
  let saving = false;
  async function log(exportType) {
    if (saving || !state || !current()) return;
    saving = true;
    try {
      // Capture the simulated state and inputs together before the first await.
      const settings = { ...q };
      const sample = state;
      const observation = net && q.measured ? session.observation : null;
      const now = Date.now();
      const raw = localStorage.getItem(key),
        rows = JSON.parse(raw ?? "[]");
      if (!(await verify(rows))) throw Error("SHA-256");
      if (!current()) return;
      if (!exportType) {
        const { input, meta, result } = await inspect(mode, settings, sample, now, observation);
        rows.push(await receipt(rows, input, result, meta));
        if (!current()) return;
        if (localStorage.getItem(key) !== raw) throw Error("conflict");
        localStorage.setItem(key, JSON.stringify(rows));
        notes.textContent =
          "№ " +
          rows.length +
          " · " +
          (result.packet?.status ?? meta.quality) +
          " · SHA-256 " +
          rows.at(-1).hash.slice(0, 16);
      } else {
        const content =
          exportType === "json"
            ? JSON.stringify(rows, null, 2)
            : rows.map((x) => JSON.stringify(x)).join("\n") + "\n";
        const url = URL.createObjectURL(new Blob([content], { type: "application/octet-stream" })),
          a = h("a", { href: url, download: "planet." + exportType });
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
      }
    } catch (e) {
      notes.textContent =
        w(
          "Speicherung oder Prüfung fehlgeschlagen",
          "Storage or integrity check failed",
          "تعذر الحفظ أو التحقق",
          "Ошибка проверки или записи",
        ) +
        " · " +
        e.name;
    } finally {
      saving = false;
    }
  }
  data.append(
    div(
      "p-pair",
      btn(
        net
          ? w("Paket simulieren", "Simulate packet", "محاكاة الحزمة", "Передать в модели")
          : w("Zustand speichern", "Save sample", "حفظ النقطة", "Сохранить отсчёт"),
        () => log(),
      ),
      btn("JSON", () => log("json")),
      btn("NDJSON", () => log("ndjson")),
    ),
    notes,
  );
  const art = div(
    "p-art",
    canvas,
    hud,
    zoom,
    badge,
    div(
      "p-credit",
      "Natural Earth · 2° / " +
        w("Symbole vergrößert", "Symbols enlarged", "رموز مكبّرة", "Значки увеличены"),
    ),
  );
  const intro = div("p-intro", copy, values, panel, readout);
  const theory = div(
    "p-theory",
    div("", tag("h2", info), tag("p", lesson[2][i]), tag("p", lesson[3][i])),
    div(
      "p-links",
      ...lesson
        .slice(4)
        .map(([text, url]) => h("a", { href: url, target: "_blank", rel: "noreferrer" }, text + " ↗")),
      tag("small", version),
    ),
  );
  const lab = h(
    "section",
    { class: "orbital-desk", lang },
    head,
    div("p-layout", art, intro),
    div("p-bottom", data, details),
    theory,
  );
  host.replaceChildren(lab);
  const resize = new ResizeObserver(redraw);
  resize.observe(canvas);
  update();
  return () => {
    destroyed = true;
    resize.disconnect();
    cancelAnimationFrame(frame);
  };
}
