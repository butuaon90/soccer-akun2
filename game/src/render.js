// render.js — sunset beach scene, expressive 2.5D players, big goals, HUD.
function drawScene(ctx) {
  drawSkyAndSea(ctx);
  drawSandPitch(ctx);
  drawGoal(ctx, 0);
  drawGoal(ctx, 1);
  drawTrail(ctx);
  const sorted = [...S.players].sort((a, b) => a.y - b.y);
  for (const p of sorted) drawPlayer(ctx, p);
  drawBall(ctx);
  drawParticles(ctx);
  drawCrowd(ctx);
  drawHud(ctx);
  if (S.banner) drawBanner(ctx);
  if (S.phase === "fulltime") drawFullTime(ctx);
}

function drawSkyAndSea(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, 170);
  sky.addColorStop(0, "#3b1d63"); sky.addColorStop(0.45, "#b83a6e");
  sky.addColorStop(0.8, "#ff7e47"); sky.addColorStop(1, "#ffb347");
  ctx.fillStyle = sky; ctx.fillRect(0, 0, VIEW_W, 172);
  // Low sun with glow over the water.
  const sun = ctx.createRadialGradient(300, 150, 8, 300, 150, 130);
  sun.addColorStop(0, "rgba(255,236,170,.95)"); sun.addColorStop(0.35, "rgba(255,190,90,.55)");
  sun.addColorStop(1, "rgba(255,160,80,0)");
  ctx.fillStyle = sun; ctx.fillRect(140, 10, 340, 170);
  ctx.fillStyle = "#ffe9a8";
  ctx.beginPath(); ctx.arc(300, 152, 34, Math.PI, 0); ctx.fill();
  // Sea band with animated foam lines and sun glitter.
  const sea = ctx.createLinearGradient(0, 138, 0, 176);
  sea.addColorStop(0, "#ff9e64"); sea.addColorStop(0.35, "#2e7fa8"); sea.addColorStop(1, "#1b5f86");
  ctx.fillStyle = sea; ctx.fillRect(0, 138, VIEW_W, 38);
  ctx.strokeStyle = "rgba(255,255,255,.65)"; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    for (let x = 0; x <= VIEW_W; x += 32) {
      const y = 146 + i * 10 + Math.sin(x * 0.03 + S.time * 2.2 + i * 2) * 2.4;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(255,220,140,.8)";
  for (let i = 0; i < 22; i++) {
    const gx = 238 + ((i * 53 + Math.sin(S.time * 3 + i) * 9) % 130);
    ctx.fillRect(gx, 142 + (i % 4) * 8, 16 - (i % 3) * 4, 2.4);
  }
  drawBoat(ctx, 1010 + Math.sin(S.time * 0.5) * 7, 132, 1);
  drawBoat(ctx, 1146 + Math.cos(S.time * 0.4) * 6, 140, 0.62);
  drawPalm(ctx, 52, 196, 1);
  drawPalm(ctx, 1232, 200, -1);
}

function drawBoat(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = "#fff7e0";
  ctx.beginPath(); ctx.moveTo(0, -44); ctx.lineTo(0, 0); ctx.lineTo(30, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffd9a0";
  ctx.beginPath(); ctx.moveTo(-4, -36); ctx.lineTo(-4, 0); ctx.lineTo(-24, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#5b3418";
  ctx.beginPath(); ctx.moveTo(-30, 2); ctx.lineTo(36, 2); ctx.lineTo(26, 13); ctx.lineTo(-20, 13);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawPalm(ctx, x, y, dir) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
  ctx.strokeStyle = "#6b4423"; ctx.lineWidth = 11; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(0, 46); ctx.quadraticCurveTo(10, -16, 42, -52); ctx.stroke();
  ctx.strokeStyle = "#1e9e6a"; ctx.lineWidth = 7;
  for (let i = 0; i < 6; i++) {
    const a = -2.7 + i * 0.52 + Math.sin(S.time * 1.6 + i) * 0.045 * (1 + S.wind.gust);
    ctx.beginPath();
    ctx.moveTo(42, -52);
    ctx.quadraticCurveTo(42 + Math.cos(a) * 44, -52 + Math.sin(a) * 34 - 12,
                         42 + Math.cos(a) * 76, -52 + Math.sin(a) * 52 + 20);
    ctx.stroke();
  }
  ctx.fillStyle = "#7a4a21";
  ctx.beginPath(); ctx.arc(38, -46, 7, 0, 6.29); ctx.arc(50, -44, 6, 0, 6.29); ctx.fill();
  ctx.restore();
}

function drawSandPitch(ctx) {
  // Dry sand surround, then the raked pitch with mowing-style stripes.
  ctx.fillStyle = "#f2cf8e"; ctx.fillRect(0, 168, VIEW_W, VIEW_H - 168);
  ctx.fillStyle = "rgba(214,164,90,.35)";
  const speck = makeRng(42);
  for (let i = 0; i < 260; i++) ctx.fillRect(speck() * VIEW_W, 172 + speck() * 520, 3, 2);
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 ? "#f7dc9f" : "#f3d18c";
    ctx.fillRect(PITCH.x + i * PITCH.w / 8, PITCH.y, PITCH.w / 8, PITCH.h);
  }
  ctx.strokeStyle = "rgba(255,255,255,.95)"; ctx.lineWidth = 4;
  ctx.strokeRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
  ctx.beginPath();
  ctx.moveTo(pitchX(0.5), PITCH.y); ctx.lineTo(pitchX(0.5), PITCH.y + PITCH.h); ctx.stroke();
  ctx.beginPath(); ctx.arc(pitchX(0.5), pitchY(0.5), 74, 0, 6.29); ctx.stroke();
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.arc(pitchX(0.5), pitchY(0.5), 5, 0, 6.29); ctx.fill();
  for (const side of [0, 1]) {
    const gx = side === 0 ? PITCH.x : PITCH.x + PITCH.w;
    const dir = side === 0 ? 1 : -1;
    ctx.strokeRect(Math.min(gx, gx + dir * 168), goalCenterY() - 118, 168, 236);
    ctx.strokeRect(Math.min(gx, gx + dir * 70), goalCenterY() - 66, 70, 132);
    ctx.beginPath(); ctx.arc(gx + dir * 118, goalCenterY(), 4.5, 0, 6.29); ctx.fill();
    // Corner flags fluttering with the gust.
    for (const cy of [PITCH.y, PITCH.y + PITCH.h]) {
      ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(gx, cy); ctx.lineTo(gx, cy - 30); ctx.stroke();
      ctx.fillStyle = side === 0 ? TEAMS[0].kit : TEAMS[1].kit;
      const fl = Math.sin(S.time * 11 + cy) * 3 + S.wind.x * 7;
      ctx.beginPath();
      ctx.moveTo(gx, cy - 30); ctx.lineTo(gx + 24 + fl, cy - 24); ctx.lineTo(gx, cy - 17);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,.95)"; ctx.lineWidth = 4;
    }
  }
}

function drawGoal(ctx, side) {
  // Big readable goal: thick posts, depth frame, visible net mesh.
  const gx = side === 0 ? PITCH.x : PITCH.x + PITCH.w;
  const dir = side === 0 ? -1 : 1;                    // net extends off-pitch
  const top = goalCenterY() - GOAL_H / 2, bot = goalCenterY() + GOAL_H / 2;
  const bx = gx + dir * GOAL_DEPTH;
  ctx.fillStyle = "rgba(255,255,255,.20)";
  ctx.beginPath();
  ctx.moveTo(gx, top); ctx.lineTo(bx, top + 16); ctx.lineTo(bx, bot - 16); ctx.lineTo(gx, bot);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 1.4;
  for (let i = 1; i < 6; i++) {
    const t = i / 6;
    ctx.beginPath();
    ctx.moveTo(lerp(gx, bx, t), lerp(top, top + 16, t));
    ctx.lineTo(lerp(gx, bx, t), lerp(bot, bot - 16, t)); ctx.stroke();
  }
  for (let i = 1; i < 9; i++) {
    const y = lerp(top, bot, i / 9);
    ctx.beginPath(); ctx.moveTo(gx, y);
    ctx.lineTo(bx, lerp(top + 16, bot - 16, i / 9)); ctx.stroke();
  }
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(gx, top); ctx.lineTo(bx, top + 16);
  ctx.moveTo(gx, bot); ctx.lineTo(bx, bot - 16);
  ctx.moveTo(bx, top + 16); ctx.lineTo(bx, bot - 16);
  ctx.stroke();
  // Mouth posts: chunky, banded in team colour so the target reads at a glance.
  for (const py of [top, bot]) {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(gx, py, 9, 0, 6.29); ctx.fill();
    ctx.fillStyle = TEAMS[side].kit;
    ctx.beginPath(); ctx.arc(gx, py, 5.5, 0, 6.29); ctx.fill();
  }
  ctx.strokeStyle = "rgba(20,20,40,.35)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(gx, top); ctx.lineTo(gx, bot); ctx.stroke();
}

function drawPlayer(ctx, p) {
  const team = TEAMS[p.team];
  const kit = p.role === "keeper" ? team.keeper : team.kit;
  const scale = 0.88 + (p.y - PITCH.y) / PITCH.h * 0.34;   // 2.5D depth
  const running = p.speedNow > 24;
  const swing = running ? Math.sin(p.runPhase) : 0;
  const bob = running ? Math.abs(Math.cos(p.runPhase)) * 3.4 : Math.sin(S.time * 2.4 + p.index) * 1.2;
  const celebrate = p.celebrate > 0 || (S.phase === "goal" && p.team === S.lastScorer);
  const jump = celebrate ? Math.abs(Math.sin(S.time * 8 + p.index * 1.3)) * 13 : 0;

  ctx.save();
  ctx.translate(p.x, p.y + 22);
  // Soft shadow anchors the player to the sand.
  ctx.fillStyle = "rgba(120,72,20,.30)";
  ctx.beginPath(); ctx.ellipse(0, 2, 21 * scale, 6.5 * scale, 0, 0, 6.29); ctx.fill();
  if (p === S.active && S.phase === "play") {
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.ellipse(0, 2, 27 * scale, 9 * scale, 0, 0, 6.29); ctx.stroke();
    ctx.strokeStyle = team.kit;
    ctx.beginPath(); ctx.ellipse(0, 2, 31 * scale, 11 * scale, 0, 0, 6.29); ctx.stroke();
    // Stamina arc over the active player (heat management at a glance).
    ctx.fillStyle = "rgba(20,16,40,.65)";
    roundRect(ctx, -24, -86 * scale, 48, 7, 3.5); ctx.fill();
    ctx.fillStyle = p.stamina > 0.3 ? "#2ee66b" : "#ff4757";
    roundRect(ctx, -22, -84.5 * scale, 44 * p.stamina, 4, 2); ctx.fill();
  }
  ctx.translate(0, -jump);
  ctx.scale(scale * p.face, scale);
  if (p.dive > 0) ctx.rotate(p.diveDir * 1.15 * Math.min(1, p.dive * 2.4));
  if (p.bicycle > 0) { ctx.translate(0, -26); ctx.rotate(-2.25 * Math.min(1, p.bicycle * 2.2)); }
  if (p.stumble > 0) ctx.rotate(Math.sin(S.time * 22) * 0.16);
  const lean = running ? 0.10 : 0.02;
  ctx.translate(0, -bob); ctx.rotate(lean);

  // Legs: bare beach legs, animated stride, one leg cocked when kicking.
  ctx.strokeStyle = p.skin; ctx.lineWidth = 8.5; ctx.lineCap = "round";
  const kick = p.kickAnim > 0 ? Math.sin((0.32 - p.kickAnim) / 0.32 * Math.PI) : 0;
  ctx.beginPath();
  ctx.moveTo(-5, -26); ctx.lineTo(-6 + swing * 13, -3);
  ctx.moveTo(6, -26); ctx.lineTo(7 - swing * 13 + kick * 20, -3 - kick * 15);
  ctx.stroke();
  // Shorts.
  ctx.fillStyle = team.shorts;
  roundRect(ctx, -13, -38, 26, 16, 5); ctx.fill();
  ctx.fillStyle = kit; ctx.fillRect(-13, -27, 26, 4);
  // Arms: swing while running, up in celebration, spread for a keeper dive.
  ctx.strokeStyle = p.skin; ctx.lineWidth = 7.5;
  ctx.beginPath();
  if (celebrate) {
    ctx.moveTo(-12, -56); ctx.lineTo(-24, -80);
    ctx.moveTo(12, -56); ctx.lineTo(24, -80);
  } else if (p.dive > 0 || p.role === "keeper") {
    ctx.moveTo(-12, -56); ctx.lineTo(-27, -66 + swing * 4);
    ctx.moveTo(12, -56); ctx.lineTo(27, -66 - swing * 4);
  } else {
    ctx.moveTo(-12, -56); ctx.lineTo(-19 - swing * 9, -38);
    ctx.moveTo(12, -56); ctx.lineTo(19 + swing * 9, -38);
  }
  ctx.stroke();
  if (p.role === "keeper") {           // keeper gloves
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(-27, -66 + swing * 4, 6, 0, 6.29);
    ctx.arc(27, -66 - swing * 4, 6, 0, 6.29); ctx.fill();
  }
  // Torso kit with chest stripe and big number — readable at cover size.
  ctx.fillStyle = kit;
  roundRect(ctx, -15, -64, 30, 30, 8); ctx.fill();
  ctx.fillStyle = team.trim;
  ctx.fillRect(-15, -58, 30, 6);
  ctx.fillStyle = "rgba(255,255,255,.95)";
  ctx.font = "900 17px system-ui, sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.save(); ctx.scale(p.face, 1);          // un-mirror the shirt number
  ctx.fillText(String(p.num), 0, -43);
  ctx.restore();
  // Head: face toward camera, eyes, grin, hair style, team headband.
  ctx.fillStyle = p.skin;
  ctx.beginPath(); ctx.arc(0, -76, 12.5, 0, 6.29); ctx.fill();
  ctx.fillStyle = p.hair;
  if (p.hairStyle === 0) { ctx.beginPath(); ctx.arc(0, -80, 12.5, Math.PI * 1.02, Math.PI * 1.98); ctx.fill(); }
  if (p.hairStyle === 1) {
    ctx.beginPath(); ctx.arc(0, -81, 12, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.arc(-9, -90, 5.5, 0, 6.29); ctx.fill();
  }
  if (p.hairStyle === 2) roundRect(ctx, -4, -96, 8, 15, 4), ctx.fill();
  if (p.hairStyle === 3) {
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(i * 6, -86 + Math.abs(i) * 2, 6, 0, 6.29); ctx.fill(); }
  }
  ctx.fillStyle = kit;
  ctx.fillRect(-12.5, -84, 25, 4.6);
  ctx.fillStyle = "#1b1b1b";
  ctx.beginPath(); ctx.arc(-4.4, -74, 1.7, 0, 6.29); ctx.arc(4.4, -74, 1.7, 0, 6.29); ctx.fill();
  ctx.strokeStyle = "#1b1b1b"; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(0, -70.5, 4.6, 0.25, Math.PI - 0.25); ctx.stroke();
  ctx.restore();
}

function drawBall(ctx) {
  const b = S.ball;
  const r = 15 + b.z * 0.11;   // a rising shot looms large as it climbs
  ctx.fillStyle = "rgba(120,72,20,.38)";
  ctx.beginPath();
  ctx.ellipse(b.x, b.y + 12, 15 - Math.min(7, b.z * 0.05), 5, 0, 0, 6.29); ctx.fill();
  const by = b.y - b.z;
  const grad = ctx.createRadialGradient(b.x - r * 0.35, by - r * 0.4, r * 0.2, b.x, by, r);
  grad.addColorStop(0, "#ffffff"); grad.addColorStop(1, "#ffd9b0");
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(b.x, by, r, 0, 6.29); ctx.fill();
  ctx.strokeStyle = "#263238"; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.fillStyle = "#ff6b1a";
  for (let i = 0; i < 5; i++) {
    const a = b.spin + i * 1.257;
    const px = b.x + Math.cos(a) * r * 0.58, py = by + Math.sin(a) * r * 0.58;
    ctx.beginPath(); ctx.arc(px, py, r * 0.27, 0, 6.29); ctx.fill();
  }
  ctx.fillStyle = "#263238";
  ctx.beginPath(); ctx.arc(b.x, by, r * 0.24, 0, 6.29); ctx.fill();
}

function drawTrail(ctx) {
  for (const t of S.trail) {
    ctx.fillStyle = "rgba(255,140,40," + Math.min(0.85, t.life * 2.8).toFixed(3) + ")";
    ctx.beginPath(); ctx.arc(t.x, t.y, 5 + t.life * 26, 0, 6.29); ctx.fill();
  }
}

function drawParticles(ctx) {
  for (const pt of S.particles) {
    ctx.globalAlpha = clamp(pt.life, 0, 1);
    ctx.fillStyle = pt.colour;
    if (pt.confetti) ctx.fillRect(pt.x, pt.y, pt.size, pt.size * 0.6);
    else { ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size * 0.6, 0, 6.29); ctx.fill(); }
  }
  ctx.globalAlpha = 1;
}
function updateParticles(dt) {
  for (const pt of S.particles) {
    pt.life -= dt;
    pt.x += pt.vx * dt; pt.y += pt.vy * dt;
    pt.vy += (pt.confetti ? 300 : 520) * dt;
  }
  S.particles = S.particles.filter(pt => pt.life > 0);
}

function drawHud(ctx) {
  ctx.textBaseline = "middle";
  // Title plaque, top-left.
  ctx.fillStyle = "rgba(38,16,58,.88)";
  roundRect(ctx, 16, 14, 322, 58, 14); ctx.fill();
  ctx.strokeStyle = "#ffb347"; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = "#ffe9a8"; ctx.textAlign = "left";
  ctx.font = "900 25px system-ui, sans-serif";
  ctx.fillText("SUNSET SHORES 7v7", 32, 37);
  ctx.fillStyle = "#ffd9ec"; ctx.font = "700 14.5px system-ui, sans-serif";
  ctx.fillText("Gust & Bicycle Beach Cup", 32, 59);

  drawGustMeter(ctx, 16, 82);
  drawScoreboard(ctx);
  drawStatsPanel(ctx);
  drawControlsBar(ctx);
  if (chargingShot) drawChargeBar(ctx, shotCharge, "#ff6b1a", "SHOT");
  else if (chargingPass) drawChargeBar(ctx, passCharge, "#00b8a9", "PASS");
}

function drawScoreboard(ctx) {
  // Wooden beach scoreboard: teams, big score, match clock — cover-readable.
  const x = 372, y = 10, w = 536, h = 96;
  ctx.fillStyle = "rgba(0,0,0,.28)";
  roundRect(ctx, x + 4, y + 6, w, h, 18); ctx.fill();
  const wood = ctx.createLinearGradient(0, y, 0, y + h);
  wood.addColorStop(0, "#9a5a2e"); wood.addColorStop(1, "#6f3f1d");
  ctx.fillStyle = wood;
  roundRect(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = "#4c2a12"; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = "rgba(0,0,0,.18)"; ctx.lineWidth = 2;
  for (let i = 1; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(x + 10, y + i * h / 3); ctx.lineTo(x + w - 10, y + i * h / 3); ctx.stroke();
  }
  for (const t of [0, 1]) {
    const bx = t === 0 ? x + 18 : x + w - 178;
    ctx.fillStyle = TEAMS[t].kit;
    roundRect(ctx, bx, y + 16, 160, 46, 12); ctx.fill();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.fillStyle = "#ffffff"; ctx.textAlign = "center";
    ctx.font = "900 27px system-ui, sans-serif";
    ctx.fillText(TEAMS[t].name, bx + 80, y + 40);
  }
  ctx.fillStyle = "#ffffff"; ctx.textAlign = "center";
  ctx.font = "900 54px system-ui, sans-serif";
  ctx.fillText(S.score[0] + " – " + S.score[1], x + w / 2, y + 40);
  // Clock pill under the score.
  ctx.fillStyle = "#14213d";
  roundRect(ctx, x + w / 2 - 62, y + 66, 124, 34, 17); ctx.fill();
  ctx.strokeStyle = "#ffb347"; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.fillStyle = "#ffe9a8";
  ctx.font = "900 25px ui-monospace, monospace";
  ctx.fillText(clockText(), x + w / 2, y + 84);
  ctx.fillStyle = "#ffe9d2"; ctx.font = "800 14px system-ui, sans-serif";
  ctx.textAlign = "left"; ctx.fillText("7v7 · FULL MATCH", x + 22, y + 84);
  ctx.textAlign = "right"; ctx.fillText("DIVING KEEPERS", x + w - 22, y + 84);
}

function drawGustMeter(ctx, x, y) {
  // Sea-gust meter: arrow shows swerve direction, bars show strength.
  ctx.fillStyle = "rgba(20,24,52,.85)";
  roundRect(ctx, x, y, 238, 54, 12); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.fillStyle = "#bfe9ff"; ctx.textAlign = "left";
  ctx.font = "900 14px system-ui, sans-serif";
  ctx.fillText("SEA GUST — SHOT SWERVE", x + 14, y + 17);
  const cx = x + 34, cy = y + 38;
  const a = Math.atan2(S.wind.y, S.wind.x);
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
  ctx.strokeStyle = "#ffd32a"; ctx.lineWidth = 4; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-15, 0); ctx.lineTo(13, 0);
  ctx.moveTo(5, -7); ctx.lineTo(14, 0); ctx.lineTo(5, 7); ctx.stroke();
  ctx.restore();
  for (let i = 0; i < 5; i++) {
    const on = S.wind.gust * 5 > i;
    ctx.fillStyle = on ? (i > 3 ? "#ff4757" : "#ffd32a") : "rgba(255,255,255,.22)";
    roundRect(ctx, x + 66 + i * 32, y + 44 - i * 4, 24, 8 + i * 4, 3); ctx.fill();
  }
}

function drawStatsPanel(ctx) {
  // Live match statistics — the depth neighbours advertise, shown in play.
  const x = 942, y = 14, w = 322, h = 134;
  ctx.fillStyle = "rgba(20,24,52,.88)";
  roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = "#ffb347"; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffe9a8"; ctx.font = "900 16px system-ui, sans-serif";
  ctx.fillText("MATCH STATS", x + w / 2, y + 19);
  const poss = S.stats.possession[0] + S.stats.possession[1];
  const possPct = poss > 0 ? Math.round(S.stats.possession[0] / poss * 100) : 50;
  const rows = [
    ["SHOTS", S.stats.shots[0], S.stats.shots[1]],
    ["ON TARGET", S.stats.onTarget[0], S.stats.onTarget[1]],
    ["PASSES", S.stats.passes[0], S.stats.passes[1]],
    ["POSSESSION", possPct + "%", (100 - possPct) + "%"],
    ["SAVES", S.stats.saves[0], S.stats.saves[1]]
  ];
  ctx.font = "800 15px system-ui, sans-serif";
  rows.forEach((row, i) => {
    const ry = y + 40 + i * 16.5;
    ctx.fillStyle = TEAMS[0].kit; ctx.textAlign = "right";
    ctx.fillText(String(row[1]), x + 78, ry);
    ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.textAlign = "center";
    ctx.fillText(row[0], x + w / 2, ry);
    ctx.fillStyle = "#ff8fa0"; ctx.textAlign = "left";
    ctx.fillText(String(row[2]), x + w - 78, ry);
  });
  // Possession bar.
  ctx.fillStyle = TEAMS[1].kit;
  roundRect(ctx, x + 26, y + h - 13, w - 52, 6, 3); ctx.fill();
  ctx.fillStyle = TEAMS[0].kit;
  roundRect(ctx, x + 26, y + h - 13, (w - 52) * possPct / 100, 6, 3); ctx.fill();
}

function drawControlsBar(ctx) {
  ctx.fillStyle = "rgba(24,14,44,.90)";
  roundRect(ctx, 124, 682, 1032, 32, 16); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.textAlign = "center";
  ctx.font = "700 15px system-ui, sans-serif";
  ctx.fillText("WASD move · SHIFT sprint · J pass · U through · hold K rising shot (K in air = bicycle!) · SPACE press · Q switch · click = pass to sand", 640, 699);
}

function drawChargeBar(ctx, charge, colour, label) {
  const p = S.active; if (!p) return;
  ctx.fillStyle = "rgba(20,16,40,.75)";
  roundRect(ctx, p.x - 42, p.y - 118, 84, 15, 7); ctx.fill();
  ctx.fillStyle = colour;
  roundRect(ctx, p.x - 39, p.y - 115, 78 * charge, 9, 4); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.textAlign = "center";
  ctx.font = "900 11px system-ui, sans-serif";
  ctx.fillText(label, p.x, p.y - 128);
}

function drawBanner(ctx) {
  ctx.save();
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const pop = 1 + Math.sin(Math.min(1, S.time % 1) * Math.PI) * 0.04;
  ctx.translate(640, 300); ctx.scale(pop, pop);
  ctx.font = "900 92px system-ui, sans-serif";
  ctx.lineWidth = 14; ctx.strokeStyle = "rgba(38,16,58,.92)";
  ctx.strokeText(S.banner, 0, 0);
  const g = ctx.createLinearGradient(0, -46, 0, 46);
  g.addColorStop(0, "#fff3b0"); g.addColorStop(1, "#ff9f1a");
  ctx.fillStyle = g;
  ctx.fillText(S.banner, 0, 0);
  if (S.bannerSub) {
    ctx.font = "800 27px system-ui, sans-serif";
    ctx.lineWidth = 7; ctx.strokeText(S.bannerSub, 0, 64);
    ctx.fillStyle = "#ffffff"; ctx.fillText(S.bannerSub, 0, 64);
  }
  ctx.restore();
}

function drawFullTime(ctx) {
  ctx.fillStyle = "rgba(24,10,44,.72)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const x = 330, y = 128, w = 620, h = 452;
  ctx.fillStyle = "#fff7e6";
  roundRect(ctx, x, y, w, h, 24); ctx.fill();
  ctx.strokeStyle = "#ffb347"; ctx.lineWidth = 5; ctx.stroke();
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#3b1d63"; ctx.font = "900 44px system-ui, sans-serif";
  ctx.fillText("FULL TIME", 640, y + 48);
  ctx.font = "900 58px system-ui, sans-serif";
  ctx.fillStyle = TEAMS[0].kitDark;
  ctx.fillText(TEAMS[0].name + "  " + S.score[0] + " – " + S.score[1] + "  " + TEAMS[1].name, 640, y + 122);
  const winner = S.score[0] === S.score[1] ? "Honours shared on the sand"
    : TEAMS[S.score[0] > S.score[1] ? 0 : 1].name + " lift the Gust Cup!";
  ctx.fillStyle = "#6f3f1d"; ctx.font = "800 25px system-ui, sans-serif";
  ctx.fillText(winner, 640, y + 172);
  const poss = S.stats.possession[0] + S.stats.possession[1];
  const possPct = poss > 0 ? Math.round(S.stats.possession[0] / poss * 100) : 50;
  const rows = [
    ["Shots", S.stats.shots[0], S.stats.shots[1]],
    ["On target", S.stats.onTarget[0], S.stats.onTarget[1]],
    ["Passes", S.stats.passes[0], S.stats.passes[1]],
    ["Possession", possPct + "%", (100 - possPct) + "%"],
    ["Keeper saves", S.stats.saves[0], S.stats.saves[1]]
  ];
  ctx.font = "800 24px system-ui, sans-serif";
  rows.forEach((row, i) => {
    const ry = y + 222 + i * 36;
    ctx.fillStyle = TEAMS[0].kitDark; ctx.textAlign = "right";
    ctx.fillText(String(row[1]), x + 150, ry);
    ctx.fillStyle = "#444"; ctx.textAlign = "center";
    ctx.fillText(row[0], 640, ry);
    ctx.fillStyle = TEAMS[1].kitDark; ctx.textAlign = "left";
    ctx.fillText(String(row[2]), x + w - 150, ry);
  });
  ctx.fillStyle = "#00b8a9";
  roundRect(ctx, 640 - 150, y + h - 62, 300, 46, 23); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.textAlign = "center";
  ctx.font = "900 24px system-ui, sans-serif";
  ctx.fillText("REMATCH  (R / click)", 640, y + h - 38);
}
