// Orthographic view only. Nothing here participates in a physical decision.
import { land } from "./earth.mjs";
import { DEG, R, latlon, add, mul, dot, cross, sub, unit, norm, clamp } from "./orbit.mjs";
const noise = (i, j) => {
  let n = Math.imul(i + 1, 374761393) + Math.imul(j + 1, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};
const mask = (i, j) => !!(parseInt(land[j]?.[i >> 2] || "0", 16) & (8 >> (i & 3)));
const tile = (i, j) => latlon(90 - j * 2, -180 + i * 2, 1);
const tiles = [];
for (let j = 0; j < 90; j++)
  for (let i = 0; i < 180; i++) {
    const ice = j < 4 || j > 85,
      s = mask(i, j);
    if (!s && !ice) continue;
    const u = noise(i, j),
      dry = (j > 27 && j < 36 && i > 80 && i < 128) || (i > 145 && j > 52 && j < 61);
    const color =
      ice || j < 9 || j > 80
        ? [206, 240, 235]
        : dry
          ? [231, 191, 113]
          : j > 36 && j < 55
            ? [43, 166, 107]
            : j < 20
              ? [94, 187, 144]
              : [106, 202, 123];
    tiles.push({
      p: tile(i + 0.5, j + 0.5),
      points: [tile(i, j), tile(i + 1, j), tile(i + 1, j + 1), tile(i, j + 1)],
      lift: 1.009 + Math.floor(u * 3) * 0.008,
      color,
      light: 0.83 + 0.22 * u,
    });
  }
function panel(c, x, y, scale) {
  c.save();
  c.translate(x, y);
  c.rotate(-0.25);
  c.scale(scale, scale);
  c.shadowColor = "#040f24";
  c.shadowBlur = 6;
  c.fillStyle = "#cfe4eb";
  c.fillRect(-21, -2, 42, 4);
  c.shadowBlur = 0;
  for (const i of [-35, 10]) {
    c.fillStyle = "#101e4c";
    c.fillRect(i, -10, 25, 20);
    c.strokeStyle = "#bfdfef";
    c.lineWidth = 1;
    c.strokeRect(i, -10, 25, 20);
    for (let a = 0; a < 4; a++)
      for (let b = 0; b < 3; b++) {
        c.fillStyle = ["#3a81e5", "#2952be", "#537cfa"][(a + b) % 3];
        c.fillRect(i + 1 + a * 6, b * 6 - 9, 5, 5);
      }
  }
  c.fillStyle = "#e18c31";
  c.fillRect(-9, -9, 18, 18);
  c.fillStyle = "#ffdc77";
  c.fillRect(-9, -9, 16, 14);
  c.fillStyle = "#fff6d8";
  c.fillRect(-6, -6, 9, 7);
  c.fillStyle = "#caddee";
  c.fillRect(-3, 9, 6, 6);
  c.beginPath();
  c.arc(0, 20, 8, Math.PI, 0);
  c.fill();
  c.restore();
}
export function paint(canvas, camera, scene) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  if (!w || !h) return;
  const d = Math.min(2, window.devicePixelRatio || 1),
    c = canvas.getContext("2d");
  if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) {
    canvas.width = Math.round(w * d);
    canvas.height = Math.round(h * d);
  }
  c.setTransform(d, 0, 0, d, 0, 0);
  const { pitch, yaw, zoom } = camera,
    front = latlon(pitch, yaw, 1),
    east = latlon(0, yaw + 90, 1),
    north = cross(front, east);
  const net = scene.mode === "net",
    cx = w * 0.5,
    cy = h * (net ? 0.45 : 0.54),
    r = Math.min(w * 0.395, h * (net ? 0.338 : 0.384)) * zoom;
  const to = (p, f = 1) => [cx + r * dot(p, east) * f, cy - r * dot(p, north) * f];
  const pt = (p) => to(p, 1 / R);
  const visible = (p) => dot(p, front) >= 0 || norm(cross(p, front)) >= R;
  const path = (points, color, fill = false, line = 1) => {
    c.beginPath();
    for (const [x, y] of points) c.lineTo(x, y);
    if (fill) {
      c.closePath();
      c.fillStyle = color;
      c.fill();
    } else {
      c.lineWidth = line;
      c.strokeStyle = color;
      c.stroke();
    }
  };
  const disc = (x, y, a, col, stroke = false) => {
    c.beginPath();
    c.arc(x, y, a, 0, 2 * Math.PI);
    if (stroke) {
      c.lineWidth = 1;
      c.strokeStyle = col;
      c.stroke();
    } else {
      c.fillStyle = col;
      c.fill();
    }
  };
  const radial = (x, y, size, cols) => {
    const g = c.createRadialGradient(x, y, 0, x, y, size);
    for (const [o, l] of cols) g.addColorStop(o, l);
    return g;
  };
  c.fillStyle = radial(cx, cy, h, [
    [0, "#153f63"],
    [0.58, "#0a1c35"],
    [1, "#040e20"],
  ]);
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 460; i++) {
    const a = noise(52, i),
      x = noise(i, 1) * w,
      y = noise(i, 3) * h;
    c.fillStyle = "rgba(212,237,255," + (0.17 + 0.62 * a) + ")";
    c.fillRect(x, y, 1 + a, 1 + a);
    if (a > 0.978) {
      c.fillRect(x - 2, y + 0.5, 6, 1);
      c.fillRect(x + 0.5, y - 2, 1, 6);
    }
  }
  disc(
    cx,
    cy,
    1.43 * r,
    radial(cx, cy, 1.43 * r, [
      [0, "#00acff00"],
      [0.69, "#54deffb0"],
      [0.75, "#299fff33"],
      [1, "#175ce500"],
    ]),
  );
  disc(cx, cy, r * 1.013, "#74eaff");
  disc(
    cx,
    cy,
    r,
    radial(cx - 0.26 * r, cy - 0.46 * r, r * 1.45, [
      [0, "#2596c2"],
      [0.48, "#1369a6"],
      [0.8, "#0d386e"],
      [1, "#071934"],
    ]),
  );
  const curve = (points, col, width = 1, show = visible) => {
    let ps = [];
    for (const p of points) {
      if (show(p)) ps.push(pt(p));
      else {
        if (ps.length > 1) path(ps, col, false, width);
        ps = [];
      }
    }
    if (ps.length > 1) path(ps, col, false, width);
  };
  const arc = (n) => Array.from({ length: 121 }, (_, i) => n(i));
  for (let j = -80; j <= 80; j += 10)
    curve(
      arc((i) => latlon(j, i * 3)),
      "#9fe7fb38",
      0.7,
      (p) => dot(front, p) >= 0,
    );
  for (let i = 0; i < 360; i += 10)
    curve(
      arc((j) => latlon(j * 1.5 - 90, i)),
      "#9fe7fb38",
      0.7,
      (p) => dot(front, p) >= 0,
    );
  const lit = unit(add(front, sub(mul(north, 0.6), mul(east, 0.64))));
  for (const q of tiles) {
    const z = dot(front, q.p);
    if (z < -0.025) continue;
    const top = q.points.map((p) => to(p, q.lift)),
      base = q.points.map((p) => to(p));
    if (z < 0.95)
      for (let k = 0; k < 4; k++) {
        const next = (k + 1) % 4;
        if (dot(front, q.points[k]) + dot(front, q.points[next]) > 2 * z)
          path([top[k], top[next], base[next], base[k]], "#165363", true);
      }
    const t = q.light * (0.53 + 0.58 * Math.max(0, dot(q.p, lit))),
      col = "rgb(" + q.color.map((a) => Math.min(255, Math.round(a * t))).join(",") + ")";
    path(top, col, true);
    path([...top, top[0]], "#0c443932", false, 0.55);
  }
  disc(
    cx,
    cy,
    r,
    radial(cx - 0.22 * r, cy - 0.22 * r, r * 1.34, [
      [0, "#05152e00"],
      [0.57, "#061b420b"],
      [0.95, "#02092b83"],
      [1, "#060b2390"],
    ]),
  );
  if (scene.track) {
    c.setLineDash([5, 5]);
    curve(scene.track, "#f8f6cdcc", 1.6);
    c.setLineDash([]);
  }
  for (const s of scene.swarm || []) if (visible(s.pos)) disc(...pt(s.pos), 2.6, "#b7edff");
  const g = scene.ground,
    s = scene.satellite?.pos,
    [x, y] = pt(g),
    a = s && pt(s);
  if (s && visible(s) && visible(g) && scene.visible) {
    const rim = scene.scan.rim;
    if (rim.every((p) => p && visible(p))) {
      path(rim.map(pt), "#ffda5c5b", true);
      curve(rim, "#ffe4a3", 1.3);
      for (const k of [0, 18, 36, 54]) path([a, pt(rim[k])], "#f5de8fb0", false, 1);
    }
    if (scene.scan.inside) path([a, [x, y]], scene.blocked ? "#ff8b79" : "#ffdc7f", false, 2);
    if (scene.rain > 0) {
      const size = 4 + scene.rain / 3;
      for (let j = 0; j < 20; j++) {
        c.fillStyle = j % 3 ? "#ccdfefcc" : "#effffff2";
        c.fillRect(
          x + size * (noise(j, 1) * 2 - 1),
          y - size * (1 + noise(j, 2)),
          size * 0.5,
          size * 0.55,
        );
      }
      for (let i = 0; i < scene.rain / 2; i++) {
        const sx = x + size * (2 * noise(i, 5) - 1),
          sy = y - 1 - size * noise(i, 6);
        path(
          [
            [sx, sy],
            [sx - 2, sy + 6],
          ],
          "#afe7ff",
          false,
          1.4,
        );
      }
    }
  }
  // An inset icon keeps the real projected satellite point visible near zenith.
  let icon = a;
  if (s && visible(s)) {
    if (scene.visible && Math.hypot(x - a[0], y - a[1]) < 58) {
      icon = [clamp(a[0] + (a[0] > cx ? -80 : 80), 46, w - 46), clamp(a[1] - 42, 49, h - 55)];
      path([a, icon], "#bbe5ff", false, 1.25);
    }
    panel(c, ...icon, clamp(r / 192, 0.58, 1.16));
    disc(...a, 3.8, "#d4f4ff");
    disc(...a, 2.2, "#167fc2");
  }
  const tag = (tx, ty, text, color) => {
    c.font = "bold 12px system-ui";
    const width = c.measureText(text).width + 18;
    tx = clamp(tx, 6, w - width - 6);
    ty = clamp(ty, 34, h - 45);
    c.fillStyle = "#04152fed";
    c.fillRect(tx, ty, width, 25);
    c.strokeStyle = color + "99";
    c.lineWidth = 1;
    c.strokeRect(tx, ty, width, 25);
    c.fillStyle = color;
    c.textAlign = "left";
    c.fillText(text, tx + 9, ty + 17);
    return [tx, ty + 12];
  };
  if (scene.marker && visible(g)) {
    const col = "#ffe3a0",
      end = tag(x + 32, y + 39, scene.marker, col);
    path([[x, y], [x + 21, y + 12], end], col);
    disc(x, y, 10, "#ffc33e66");
    disc(x, y, 5, "#f9b743");
    disc(x, y, 2.7, "#fff");
  }
  if (s && visible(s) && a[1] > 15 && a[1] < h - 10)
    tag(icon[0] - 40, icon[1] < 86 ? icon[1] + 24 : icon[1] - 51, scene.label, "#caedff");
  if (net && scene.physical) {
    const ty = h - 92,
      l = w * 0.24,
      b = w * 0.76;
    c.fillStyle = "#04132def";
    c.fillRect(12, ty - 27, w - 24, 68);
    c.setLineDash([4, 5]);
    path(
      [
        [l, ty],
        [b, ty],
      ],
      "#8ac4da",
      false,
      1,
    );
    c.setLineDash([]);
    disc(l, ty, 5, "#6decc9");
    disc(b, ty, 5, "#ffcf6a");
    c.font = "600 12px system-ui";
    c.textAlign = "center";
    c.fillStyle = "#ecfaff";
    c.fillText(scene.left, l, ty + 23);
    c.fillText("Frankfurt", b, ty + 23);
    c.fillText(scene.distance, w * 0.5, ty - 10);
  }
}
