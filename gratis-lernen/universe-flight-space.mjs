// Starship Lab · Juri Janovski / HALVETH · HALVETH PIRL 2.0 where rights exist.
// Source: https://github.com/Juri-Halveth/Juri-Halveth.github.io/tree/7bf6ccb768c21931ac07bb03a5df0bfe02e0066f/universum
// flight-model.js: projectWorld/projectPoint, randomGenerator and stars.
// app.js: drawSpace, including its 14 filaments, partial wave arcs and star trails.
// The learning-space adapter extends the depth range, repeats the original
// seeded star volume and adds a lateral eye position for pointer/keyboard input.
const TAU = Math.PI * 2;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const NEAR_PLANE = 1.8;
export const INITIAL_DEPTH = 31;
export const STATION_SPACING = 16;
export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function projectWorld(index) {
  const angle = index * GOLDEN_ANGLE + 0.7;
  const radius = (5.3 + (index % 4) * .8) * 1.74;
  return {x:Math.cos(angle)*radius, y:Math.sin(angle)*radius*.7, z:INITIAL_DEPTH + index*STATION_SPACING};
}

export function projectPoint(x, y, z, eyeX, eyeY, travel, width, height) {
  const depth = z - travel;
  if (depth <= NEAR_PLANE) return null;
  const focal = Math.min(width * .98, height * 1.35);
  const scale = focal / depth;
  return {x:width/2 + (x-eyeX)*scale, y:height/2 - (y-eyeY)*scale, depth, scale};
}

function randomGenerator(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}
export function stars(count, seed = 0x48A17E) {
  if (!Number.isSafeInteger(count) || count < 0 || count > 4000) {
    throw new RangeError("star count must be an integer in [0, 4000]");
  }
  if (!Number.isSafeInteger(seed) || seed < 0 || seed > 0xFFFFFFFF) {
    throw new RangeError("star seed must be a uint32");
  }
  const random = randomGenerator(seed);
  const points = [];
  for (let index = 0; index < count; index += 1) {
    const angle = random() * TAU;
    const radius = 1.8 + Math.sqrt(random()) * 43;
    const z = 5 + random() * (335);
    const kind = index % 6 === 0 ? "star" : "dust";
    points.push(Object.freeze({
      id: "particle-" + index,
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius * 0.68,
      z,
      kind,
      radius: kind === "star" ? 0.7 + random() * 1.15 : 0.25 + random() * 0.48,
      alpha: kind === "star" ? 0.38 + random() * 0.48 : 0.10 + random() * 0.25
    }));
  }
  return Object.freeze(points);
}
export function drawSpace(ctx, width, height, scene) {
  const cx = width / 2 - scene.x * width * .006, cy = height / 2 + scene.y * height * .006;
  const span = Math.max(width, height);
  const focal = Math.min(width * .98, height * 1.35);
  const movement = scene.z - scene.previousZ;
  ctx.fillStyle = "#02040a"; ctx.fillRect(0, 0, width, height);

  // Layered matter and incomplete curved filaments create depth without a visible ball.
  const atmosphere = ctx.createRadialGradient(cx, cy, 12, cx, cy, span * .74);
  atmosphere.addColorStop(0, "#01030a");
  atmosphere.addColorStop(.16, "#07101e");
  atmosphere.addColorStop(.49, "#0a1221");
  atmosphere.addColorStop(1, "#02040a");
  ctx.fillStyle = atmosphere; ctx.fillRect(0, 0, width, height);
  const cloudA = ctx.createRadialGradient(width * .29, height * .62, 5, width * .29, height * .62, span * .42);
  cloudA.addColorStop(0, "rgba(34,116,144,.105)"); cloudA.addColorStop(1, "rgba(34,116,144,0)");
  ctx.fillStyle = cloudA; ctx.fillRect(0, 0, width, height);
  const cloudB = ctx.createRadialGradient(width * .72, height * .29, 5, width * .72, height * .29, span * .38);
  cloudB.addColorStop(0, "rgba(145,71,112,.095)"); cloudB.addColorStop(1, "rgba(145,71,112,0)");
  ctx.fillStyle = cloudB; ctx.fillRect(0, 0, width, height);

  for (let line = 0; line < 14; line += 1) {
    const angle = line * Math.PI * 2 / 14 + .09;
    const reach = span * .77;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * 25, cy + Math.sin(angle) * 25);
    ctx.bezierCurveTo(
      cx + Math.cos(angle + .24) * reach * .23, cy + Math.sin(angle + .24) * reach * .23,
      cx + Math.cos(angle - .13) * reach * .61, cy + Math.sin(angle - .13) * reach * .61,
      cx + Math.cos(angle) * reach, cy + Math.sin(angle) * reach
    );
    ctx.strokeStyle = line % 3 === 0 ? "rgba(172,121,158,.052)" : "rgba(105,166,193,.045)";
    ctx.lineWidth = 1; ctx.stroke();
  }
  const firstWave = Math.ceil((scene.z + 5) / 17) * 17;
  for (let worldZ = firstWave; worldZ < scene.z + 185; worldZ += 17) {
    const depth = worldZ - scene.z;
    const radius = focal * 11.5 / depth;
    if (radius < 22 || radius > span * 1.25) continue;
    const alpha = clamp((1 - depth / 190) * .11, .008, .09);
    for (let arc = 0; arc < 3; arc += 1) {
      const start = arc * Math.PI * 2 / 3 + .25;
      ctx.beginPath();
      ctx.ellipse(cx, cy, radius * 1.26, radius * .84, .08, start, start + .83);
      ctx.strokeStyle = arc === 1 ? "rgba(220,142,164," + alpha.toFixed(3) + ")" : "rgba(124,198,217," + alpha.toFixed(3) + ")";
      ctx.lineWidth = clamp(2.4 - depth / 110, .7, 2.1);
      ctx.stroke();
    }
  }

  for (let index = 0; index < scene.stars.length; index += 1) {
    const star = scene.stars[index];
    const cycle = Math.ceil((scene.z + NEAR_PLANE - star.z) / 335);
    const worldZ = star.z + cycle * 335;
    const pos = projectPoint(star.x, star.y, worldZ, scene.x, scene.y, scene.z, width, height);
    if (!pos || pos.depth > 325 || pos.x < -25 || pos.x > width + 25 || pos.y < -25 || pos.y > height + 25) continue;
    const intensity = star.alpha * clamp(1.17 - pos.depth / 390, .2, 1);
    const radius = star.radius * clamp(42 / pos.depth, .47, 2.8);
    if (!scene.reduced && (Math.abs(movement) > .06 || Math.abs(scene.x - scene.previousX) > .03) && pos.depth < 155) {
      const before = projectPoint(star.x, star.y, worldZ, scene.previousX, scene.previousY, scene.previousZ, width, height);
      if (before) {
        ctx.beginPath(); ctx.moveTo(before.x, before.y); ctx.lineTo(pos.x, pos.y);
        ctx.strokeStyle = star.kind === "star" ? "rgba(211,236,247," + clamp(intensity * .47, .04, .5).toFixed(3) + ")" : "rgba(148,195,215," + clamp(intensity * .25, .02, .18).toFixed(3) + ")";
        ctx.lineWidth = star.kind === "star" ? Math.max(.55, radius * .65) : .6;
        ctx.stroke();
      }
    }
    if (star.kind === "star" && pos.depth < 80 && index % 3 === 0) {
      const bloomRadius = Math.max(3, radius * 5);
      const bloom = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, bloomRadius);
      bloom.addColorStop(0, "rgba(201,229,249," + clamp(intensity * .18, .04, .18).toFixed(3) + ")");
      bloom.addColorStop(1, "rgba(201,229,249,0)");
      ctx.fillStyle = bloom; ctx.beginPath(); ctx.arc(pos.x, pos.y, bloomRadius, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = star.kind === "star" ? "rgba(224,240,250," + intensity.toFixed(3) + ")"
      : index % 5 === 0 ? "rgba(228,160,194," + intensity.toFixed(3) + ")"
        : "rgba(151,197,220," + intensity.toFixed(3) + ")";
    ctx.beginPath(); ctx.arc(pos.x, pos.y, Math.max(.25, radius), 0, Math.PI * 2); ctx.fill();
  }

  // The center is an almost invisible occlusion, not a simulated event horizon.
  const shadowRadius = clamp(Math.min(width, height) * .041, 12, 31);
  const shadow = ctx.createRadialGradient(cx, cy, 0, cx, cy, shadowRadius * 2.8);
  shadow.addColorStop(0, "#000107"); shadow.addColorStop(.38, "#000107");
  shadow.addColorStop(.72, "rgba(1,3,9,.88)"); shadow.addColorStop(1, "rgba(1,3,9,0)");
  ctx.fillStyle = shadow; ctx.beginPath(); ctx.arc(cx, cy, shadowRadius * 2.8, 0, Math.PI * 2); ctx.fill();
}
