// players.js — movement, stamina in the heat, switching, human actions.
function movePlayer(p, tx, ty, speed, dt) {
  const d = dist(p.x, p.y, tx, ty);
  if (d < 4) { p.speedNow = lerp(p.speedNow, 0, dt * 8); p.vx = p.vy = 0; return; }
  const step = Math.min(d, speed * dt);
  p.vx = (tx - p.x) / d * speed;
  p.vy = (ty - p.y) / d * speed;
  p.x += (tx - p.x) / d * step;
  p.y += (ty - p.y) / d * step;
  if (Math.abs(tx - p.x) > 6) p.face = tx > p.x ? 1 : -1;
  p.speedNow = speed;
  p.runPhase += dt * speed * 0.055;
  if (speed > 250 && rng() < 0.35) spawnSand(p.x, p.y + 20, 1, 40);
}

function clampToPitch(p, margin) {
  p.x = clamp(p.x, PITCH.x - margin, PITCH.x + PITCH.w + margin);
  p.y = clamp(p.y, PITCH.y - 6, PITCH.y + PITCH.h + 10);
}

function updateHuman(dt) {
  const p = S.active;
  if (!p || S.phase !== "play") return;
  let dx = 0, dy = 0;
  if (keys.left) dx -= 1;
  if (keys.right) dx += 1;
  if (keys.up) dy -= 1;
  if (keys.down) dy += 1;
  const sprinting = keys.sprint && p.stamina > 0.03 && (dx || dy);
  const speed = sprinting ? TUNING.sprintSpeed : TUNING.playerSpeed;
  if (sprinting) p.stamina = Math.max(0, p.stamina - TUNING.staminaDrain * dt);
  else p.stamina = Math.min(1, p.stamina + TUNING.staminaRegen * dt);
  if (dx || dy) {
    const m = Math.hypot(dx, dy);
    movePlayer(p, p.x + dx / m * 60, p.y + dy / m * 60, speed, dt);
    p.face = dx !== 0 ? Math.sign(dx) : p.face;
  } else {
    p.speedNow = lerp(p.speedNow, 0, dt * 10);
    p.vx = p.vy = 0;
  }
  clampToPitch(p, 24);
  if (keys.switchPressed) switchActive();
}

function switchActive() {
  // Q / auto-switch: control jumps to the outfield teammate nearest the ball.
  const next = nearestTeammate(0, S.ball.x, S.ball.y, true);
  if (next) S.active = next;
}

function humanPass(through) {
  const p = S.active;
  if (!p || S.owner !== p) return;
  let target = null, bestScore = -1e9;
  for (const mate of S.players) {
    if (mate.team !== 0 || mate === p || mate.role === "keeper") continue;
    const ahead = (mate.x - p.x) * p.face;
    const d = dist(p.x, p.y, mate.x, mate.y);
    const score = ahead * 1.4 - d * 0.55 + (through ? ahead * 0.8 : 0);
    if (score > bestScore) { bestScore = score; target = mate; }
  }
  if (!target) return;
  const lead = through ? 110 : 26;
  const tx = target.x + p.face * lead + target.vx * 0.25;
  const ty = target.y + target.vy * 0.25;
  S.stats.passes[0]++;
  kickBall(p, tx, ty, through ? TUNING.throughSpeed : TUNING.passSpeed, through ? 90 : 0);
}

function humanPassToPoint(x, y) {
  const p = S.active;
  if (!p || S.owner !== p) return;
  S.stats.passes[0]++;
  kickBall(p, x, y, TUNING.passSpeed + dist(p.x, p.y, x, y) * 0.35, 0);
}

function humanShoot(charge) {
  const p = S.active;
  if (!p) return;
  // Bicycle kick: shoot while a loose airborne ball drops near you.
  if (S.owner !== p && !S.owner && S.ball.z > 26 && dist(p.x, p.y, S.ball.x, S.ball.y) < 74) {
    p.bicycle = 0.7;
    p.face = 1;
    S.stats.shots[0]++;
    const gy = goalCenterY() + (keys.up ? -52 : keys.down ? 52 : rand(-30, 30));
    kickBall(p, attackGoalX(0) + 30, gy, TUNING.shotSpeed * 0.96, 430);
    S.ball.x = p.x + 16; S.ball.y = p.y - 6; S.ball.z = 54;
    spawnSand(p.x, p.y + 18, 18, 130);
    S.banner = "BICYCLE KICK!"; S.bannerSub = "overhead on the sand";
    setTimeoutBanner(1.2);
    playCrowdRise();
    return;
  }
  if (S.owner !== p) return;
  S.stats.shots[0]++;
  const aimY = goalCenterY() + (keys.up ? -56 : keys.down ? 56 : (p.y < goalCenterY() ? 40 : -40));
  const power = TUNING.shotSpeed * (0.78 + charge * 0.45);
  const lift = 120 + charge * 460;    // held shot rises — and swerves in the gust
  kickBall(p, attackGoalX(0) + 26, aimY, power, lift);
  playCrowdRise();
}

function humanPress() {
  const p = S.active;
  if (!p || S.phase !== "play") return;
  if (S.owner && S.owner.team === 1) {
    const carrier = S.owner;
    if (dist(p.x, p.y, carrier.x, carrier.y) < TUNING.tackleRange + 14) {
      // Shoulder-to-shoulder on sand: carrier stumbles, ball squirts loose.
      carrier.stumble = 0.85;
      S.owner = null;
      S.ball.vx = p.face * 260 + rand(-60, 60);
      S.ball.vy = rand(-190, 190);
      S.ball.loose = 0.28;
      spawnSand(carrier.x, carrier.y + 16, 14, 110);
      playTackle();
      return;
    }
  }
  // Otherwise press = sprint burst toward the ball carrier.
  p.stamina = Math.max(0, p.stamina - 0.06);
  movePlayer(p, S.ball.x, S.ball.y, TUNING.sprintSpeed, 1 / 30);
}

function updatePlayerTimers(dt) {
  for (const p of S.players) {
    p.cooldown = Math.max(0, p.cooldown - dt);
    p.dive = Math.max(0, p.dive - dt);
    p.kickAnim = Math.max(0, p.kickAnim - dt);
    p.bicycle = Math.max(0, p.bicycle - dt);
    p.stumble = Math.max(0, p.stumble - dt);
    if (S.phase !== "goal") p.celebrate = Math.max(0, p.celebrate - dt);
    if (p !== S.active) p.stamina = Math.min(1, p.stamina + TUNING.staminaRegen * 0.6 * dt);
  }
}
