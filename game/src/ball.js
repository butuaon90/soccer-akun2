// ball.js — ball physics: sand friction, rising shots, sea-wind swerve, posts.
function kickBall(from, tx, ty, speed, lift) {
  const d = Math.max(1, dist(from.x, from.y, tx, ty));
  S.ball.x = from.x + (tx - from.x) / d * 20;
  S.ball.y = from.y + (ty - from.y) / d * 12;
  S.ball.vx = (tx - from.x) / d * speed;
  S.ball.vy = (ty - from.y) / d * speed;
  S.ball.vz = lift || 0;
  S.ball.z = Math.max(S.ball.z, 2);
  S.ball.loose = 0.22;             // brief grace so the kicker does not re-collect
  S.owner = null;
  from.kickAnim = 0.32;
  spawnSand(from.x, from.y + 14, 7, 70);
  playKick(speed);
}

function updateBall(dt) {
  const b = S.ball;
  if (S.owner) {
    // Dribbled ball sits in front of the carrier's feet, nudged as they run.
    const o = S.owner;
    const lead = 22 + Math.min(16, o.speedNow * 0.05);
    b.x = lerp(b.x, o.x + o.face * lead, Math.min(1, dt * 14));
    b.y = lerp(b.y, o.y + 16, Math.min(1, dt * 14));
    b.z = 0; b.vx = o.vx; b.vy = o.vy; b.vz = 0;
    b.spin += o.speedNow * dt * 0.05 * o.face;
    pushTrail(b);
    return;
  }
  b.loose = Math.max(0, b.loose - dt);
  // Sea wind bends airborne balls — the gust you read on the meter and flags.
  if (b.z > 6) {
    b.vx += S.wind.x * TUNING.windMax * S.wind.gust * dt;
    b.vy += S.wind.y * TUNING.windMax * S.wind.gust * dt;
  }
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  if (b.z > 0 || b.vz > 0) {
    b.z += b.vz * dt;
    b.vz -= TUNING.gravity * dt;
    if (b.z <= 0) { b.z = 0; b.vz = 0; spawnSand(b.x, b.y + 8, 5, 50); }
  }
  const grip = Math.exp(-TUNING.sandFriction * dt * (b.z > 4 ? 0.25 : 1));
  b.vx *= grip; b.vy *= grip;
  b.spin += Math.hypot(b.vx, b.vy) * dt * 0.045;
  pushTrail(b);
  bounceOffPosts(b);
  collectLooseBall(b);
}

function pushTrail(b) {
  S.trail.push({ x: b.x, y: b.y - b.z, life: 0.28 });
  if (S.trail.length > 26) S.trail.shift();
  for (const t of S.trail) t.life -= 1 / 60;
  S.trail = S.trail.filter(t => t.life > 0);
}

function bounceOffPosts(b) {
  // Posts are the goal-mouth ends; a ball clipping one pings back into play.
  for (const gx of [PITCH.x, PITCH.x + PITCH.w]) {
    for (const py of [goalCenterY() - GOAL_H / 2, goalCenterY() + GOAL_H / 2]) {
      if (dist(b.x, b.y, gx, py) < 13 && b.z < 46) {
        b.vx = -b.vx * 0.72;
        b.vy += (b.y < py ? -1 : 1) * 90;
        b.x += (gx === PITCH.x ? 14 : -14);
        playPost();
        spawnSand(b.x, b.y, 6, 60);
      }
    }
  }
}

function collectLooseBall(b) {
  if (b.loose > 0 || S.phase !== "play") return;
  const speed = Math.hypot(b.vx, b.vy);
  for (const p of S.players) {
    if (p.stumble > 0) continue;
    const reach = p.role === "keeper" ? TUNING.keeperReach : 30;
    if (dist(p.x, p.y + 12, b.x, b.y) < reach && b.z < (p.role === "keeper" ? 78 : 34)) {
      if (p.role === "keeper" && speed > 330) return keeperSave(p, b);
      if (speed > 620 && p.role !== "keeper") continue; // too hot to control
      S.owner = p;
      b.vx = b.vy = b.vz = 0; b.z = 0;
      if (p.team === 0 && p.role !== "keeper") S.active = p;
      if (p.role === "keeper") keeperDistribute(p);
      return;
    }
  }
}

function keeperSave(keeper, b) {
  // Diving save: keeper launches sideways, parries the ball wide into the sand.
  keeper.dive = 0.65;
  keeper.diveDir = b.y < keeper.y ? -1 : 1;
  S.stats.saves[keeper.team]++;
  const away = keeper.team === 0 ? 1 : -1;
  b.vx = away * rand(240, 360);
  b.vy = keeper.diveDir * rand(260, 420);
  b.vz = 260; b.z = Math.max(b.z, 18);
  b.loose = 0.3;
  spawnSand(keeper.x, keeper.y + 16, 16, 120);
  playSave();
  S.banner = "SAVED!"; S.bannerSub = "diving keeper keeps it out"; S.phaseT = Math.max(S.phaseT, 0);
  setTimeoutBanner(1.1);
}

let bannerTimer = 0;
function setTimeoutBanner(seconds) { bannerTimer = seconds; }
function tickBanner(dt) {
  if (bannerTimer > 0) { bannerTimer -= dt; if (bannerTimer <= 0 && S.phase === "play") S.banner = ""; }
}

function keeperDistribute(keeper) {
  // Keeper rolls it out to a back after a beat — play keeps flowing.
  keeper.cooldown = 0.9;
}
