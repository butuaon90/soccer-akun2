// Rendering Sunset Shores: golden-hour sky and sea, a perspective sand
// pitch with full markings and bamboo goals, billboard players in two
// unmistakable kits, a rising ball with a shrinking shadow, the towel crowd,
// and a wooden scoreboard with score, clock and sea-breeze arrow.

import { PITCH, TEAMS, VIEW, clamp, projectPitchPoint } from './config.js';
import { drawBeachCrowd } from './crowd.js';
import { finalScoreLine } from './rules.js';
import { formatClock } from './world.js';

const SAND_SPECKLES = buildSandSpeckles();

export function renderBeachMatch(ctx, world, crowd, time) {
  drawSkyAndSea(ctx, time);
  drawSandPitch(ctx, time);
  drawGoal(ctx, 0);
  drawGoal(ctx, PITCH.width);
  drawPassTarget(ctx, world, time);
  const sorted = [...world.players].sort((a, b) => a.y - b.y);
  for (const player of sorted) drawPlayer(ctx, world, player, time);
  drawBall(ctx, world);
  drawParticles(ctx, world);
  drawBeachCrowd(ctx, crowd, time, world.crowdExcitement);
  drawScoreboard(ctx, world);
  drawChargeBar(ctx, world);
  drawMessage(ctx, world);
  if (world.bannerTimer > 0 && world.phase !== 'fulltime') drawGoalBanner(ctx, world);
  if (world.phase === 'menu') drawMenuPanel(ctx, world, time);
  if (world.phase === 'fulltime') drawFullTimePanel(ctx, world);
  if (world.paused) drawPausedPanel(ctx);
  drawControlsHint(ctx, world);
}

function buildSandSpeckles() {
  const speckles = [];
  let seed = 987654321;
  const next = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  for (let i = 0; i < 420; i++) {
    speckles.push({ x: next() * 100, y: next() * 60, r: 0.5 + next() * 1.6, light: next() > 0.5 });
  }
  return speckles;
}

function drawSkyAndSea(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, 190);
  sky.addColorStop(0, '#3b2d6b');
  sky.addColorStop(0.45, '#c94f6d');
  sky.addColorStop(0.78, '#ff8c5a');
  sky.addColorStop(1, '#ffc46b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, 196);

  // Low sun with a warm halo, left of the scoreboard.
  const sunX = 238;
  const sunY = 132;
  const halo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 130);
  halo.addColorStop(0, 'rgba(255,224,150,0.95)');
  halo.addColorStop(0.35, 'rgba(255,170,90,0.45)');
  halo.addColorStop(1, 'rgba(255,140,80,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 140, sunY - 140, 280, 280);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
  ctx.fill();

  // Sea band with animated sparkle and two sailboats.
  const sea = ctx.createLinearGradient(0, 128, 0, 196);
  sea.addColorStop(0, '#e2703a');
  sea.addColorStop(0.25, '#2a7f9e');
  sea.addColorStop(1, '#17617f');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 140, VIEW.width, 58);
  ctx.strokeStyle = 'rgba(255,230,170,0.65)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 34; i++) {
    const y = 146 + (i % 6) * 8;
    const x = ((i * 173 + Math.sin(time * 1.4 + i) * 14) % 1300) - 10;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 22 + (i % 4) * 7, y);
    ctx.stroke();
  }
  drawSailboat(ctx, 1058, 138, 1);
  drawSailboat(ctx, 1168, 150, 0.7);
  // Foam edge where sea meets sand.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.moveTo(0, 196);
  for (let x = 0; x <= VIEW.width; x += 64) {
    ctx.quadraticCurveTo(x + 32, 190 + Math.sin(time * 1.8 + x * 0.02) * 3, x + 64, 196);
  }
  ctx.lineTo(VIEW.width, 206);
  ctx.lineTo(0, 206);
  ctx.closePath();
  ctx.fill();

  drawPalm(ctx, 52, 210, 1, 1);
  drawPalm(ctx, 1232, 214, -1, 1.1);
}

function drawSailboat(ctx, x, y, scale) {
  ctx.fillStyle = 'rgba(38,24,52,0.9)';
  ctx.beginPath();
  ctx.moveTo(x - 24 * scale, y);
  ctx.lineTo(x + 26 * scale, y);
  ctx.lineTo(x + 16 * scale, y + 9 * scale);
  ctx.lineTo(x - 14 * scale, y + 9 * scale);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,244,220,0.95)';
  ctx.beginPath();
  ctx.moveTo(x, y - 2);
  ctx.lineTo(x, y - 42 * scale);
  ctx.lineTo(x + 22 * scale, y - 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,214,170,0.9)';
  ctx.beginPath();
  ctx.moveTo(x - 3 * scale, y - 2);
  ctx.lineTo(x - 3 * scale, y - 34 * scale);
  ctx.lineTo(x - 19 * scale, y - 2);
  ctx.closePath();
  ctx.fill();
}

function drawPalm(ctx, x, y, lean, scale) {
  ctx.strokeStyle = '#5b3a22';
  ctx.lineWidth = 9 * scale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + lean * 16 * scale, y - 62 * scale, x + lean * 44 * scale, y - 108 * scale);
  ctx.stroke();
  const topX = x + lean * 44 * scale;
  const topY = y - 108 * scale;
  ctx.strokeStyle = '#1d7a4f';
  ctx.lineWidth = 6 * scale;
  for (let i = 0; i < 7; i++) {
    const angle = -Math.PI * 0.95 + i * 0.34;
    const endX = topX + Math.cos(angle) * 62 * scale;
    const endY = topY + Math.sin(angle) * 34 * scale + 24 * scale;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(
      topX + Math.cos(angle) * 38 * scale,
      topY + Math.sin(angle) * 30 * scale - 8 * scale,
      endX,
      endY,
    );
    ctx.stroke();
  }
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.arc(topX - 6 * scale, topY + 7 * scale, 6 * scale, 0, Math.PI * 2);
  ctx.arc(topX + 7 * scale, topY + 8 * scale, 5.5 * scale, 0, Math.PI * 2);
  ctx.fill();
}

function pitchQuad(ctx, x0, y0, x1, y1) {
  const a = projectPitchPoint(x0, y0);
  const b = projectPitchPoint(x1, y0);
  const c = projectPitchPoint(x1, y1);
  const d = projectPitchPoint(x0, y1);
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.lineTo(c.x, c.y);
  ctx.lineTo(d.x, d.y);
  ctx.closePath();
}

function drawSandPitch(ctx, time) {
  // Surrounding beach.
  const sand = ctx.createLinearGradient(0, 190, 0, VIEW.height);
  sand.addColorStop(0, '#f7dc9f');
  sand.addColorStop(0.55, '#f3cd85');
  sand.addColorStop(1, '#eab96e');
  ctx.fillStyle = sand;
  ctx.fillRect(0, 198, VIEW.width, VIEW.height - 198);

  // Alternating raked-sand bands so movement and speed read clearly.
  for (let band = 0; band < 10; band++) {
    ctx.fillStyle = band % 2 === 0 ? 'rgba(255,240,196,0.55)' : 'rgba(222,170,92,0.38)';
    pitchQuad(ctx, band * 10, 0, band * 10 + 10, PITCH.height);
    ctx.fill();
  }
  for (const speckle of SAND_SPECKLES) {
    const point = projectPitchPoint(speckle.x, speckle.y);
    ctx.fillStyle = speckle.light ? 'rgba(255,246,214,0.7)' : 'rgba(196,144,74,0.55)';
    ctx.beginPath();
    ctx.arc(point.x, point.y, speckle.r * point.scale, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = 'rgba(255,255,255,0.96)';
  ctx.lineWidth = 4;
  ctx.lineJoin = 'round';
  pitchQuad(ctx, 0, 0, PITCH.width, PITCH.height);
  ctx.stroke();
  lineBetween(ctx, 50, 0, 50, PITCH.height);
  // Centre circle as a projected ellipse.
  const centre = projectPitchPoint(50, 30);
  ctx.beginPath();
  ctx.ellipse(centre.x, centre.y, 9 * 10.4, 9 * 6.4, 0, 0, Math.PI * 2);
  ctx.stroke();
  spot(ctx, 50, 30);
  // Penalty boxes and spots at both ends.
  boxOutline(ctx, 0, 1);
  boxOutline(ctx, PITCH.width, -1);
  spot(ctx, 11, 30);
  spot(ctx, PITCH.width - 11, 30);
  // Corner flags fluttering in the sea breeze.
  for (const [fx, fy, colour] of [[0, 0, '#12b5a5'], [100, 0, '#f43f4e'], [0, 60, '#f43f4e'], [100, 60, '#12b5a5']]) {
    const base = projectPitchPoint(fx, fy);
    const wave = Math.sin(time * 6 + fx + fy) * 3;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(base.x, base.y);
    ctx.lineTo(base.x, base.y - 30 * base.scale);
    ctx.stroke();
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(base.x, base.y - 30 * base.scale);
    ctx.lineTo(base.x + (fx === 0 ? 18 : -18) * base.scale, base.y - 24 * base.scale + wave);
    ctx.lineTo(base.x, base.y - 18 * base.scale);
    ctx.closePath();
    ctx.fill();
  }
}

function lineBetween(ctx, x0, y0, x1, y1) {
  const a = projectPitchPoint(x0, y0);
  const b = projectPitchPoint(x1, y1);
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
}

function spot(ctx, x, y) {
  const point = projectPitchPoint(x, y);
  ctx.fillStyle = 'rgba(255,255,255,0.96)';
  ctx.beginPath();
  ctx.ellipse(point.x, point.y, 5 * point.scale, 3 * point.scale, 0, 0, Math.PI * 2);
  ctx.fill();
}

function boxOutline(ctx, goalX, inward) {
  const innerX = goalX + inward * PITCH.boxDepth;
  const topY = 30 - PITCH.boxHalfWidth;
  const bottomY = 30 + PITCH.boxHalfWidth;
  lineBetween(ctx, goalX, topY, innerX, topY);
  lineBetween(ctx, innerX, topY, innerX, bottomY);
  lineBetween(ctx, innerX, bottomY, goalX, bottomY);
}

function drawGoal(ctx, goalX) {
  const outward = goalX === 0 ? -1 : 1;
  const postTopY = 30 - PITCH.goalHalfWidth;
  const postBottomY = 30 + PITCH.goalHalfWidth;
  const topPost = projectPitchPoint(goalX, postTopY);
  const bottomPost = projectPitchPoint(goalX, postBottomY);
  const topBack = projectPitchPoint(goalX + outward * 4.2, postTopY + 1.2);
  const bottomBack = projectPitchPoint(goalX + outward * 4.2, postBottomY - 1.2);
  const barHeightTop = 52 * topPost.scale;
  const barHeightBottom = 52 * bottomPost.scale;

  // Net: pale diamond mesh behind the goal mouth.
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    const frontX = topPost.x + (bottomPost.x - topPost.x) * t;
    const frontY = topPost.y + (bottomPost.y - topPost.y) * t;
    const backX = topBack.x + (bottomBack.x - topBack.x) * t;
    const backY = topBack.y + (bottomBack.y - topBack.y) * t;
    const height = barHeightTop + (barHeightBottom - barHeightTop) * t;
    ctx.beginPath();
    ctx.moveTo(frontX, frontY - height);
    ctx.lineTo(backX, backY - height * 0.72);
    ctx.lineTo(backX, backY);
    ctx.stroke();
  }
  for (let i = 1; i < 4; i++) {
    const t = i / 4;
    ctx.beginPath();
    ctx.moveTo(topPost.x, topPost.y - barHeightTop * t);
    ctx.lineTo(bottomPost.x, bottomPost.y - barHeightBottom * t);
    ctx.stroke();
  }
  // Bamboo posts and crossbar with dark banding, outlined so the goal
  // mouth stays unmistakable against pale sand at thumbnail size.
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#7c4a16';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(topPost.x, topPost.y);
  ctx.lineTo(topPost.x, topPost.y - barHeightTop);
  ctx.lineTo(bottomPost.x, bottomPost.y - barHeightBottom);
  ctx.lineTo(bottomPost.x, bottomPost.y);
  ctx.stroke();
  ctx.strokeStyle = '#fff7e0';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(topPost.x, topPost.y);
  ctx.lineTo(topPost.x, topPost.y - barHeightTop);
  ctx.lineTo(bottomPost.x, bottomPost.y - barHeightBottom);
  ctx.lineTo(bottomPost.x, bottomPost.y);
  ctx.stroke();
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 8;
  ctx.setLineDash([7, 13]);
  ctx.beginPath();
  ctx.moveTo(topPost.x, topPost.y);
  ctx.lineTo(topPost.x, topPost.y - barHeightTop);
  ctx.moveTo(bottomPost.x, bottomPost.y);
  ctx.lineTo(bottomPost.x, bottomPost.y - barHeightBottom);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = 'rgba(120,72,20,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(topPost.x, topPost.y - barHeightTop + 4);
  ctx.lineTo(bottomPost.x, bottomPost.y - barHeightBottom + 4);
  ctx.stroke();
}

function drawPassTarget(ctx, world, time) {
  if (!world.passTarget) return;
  const point = projectPitchPoint(world.passTarget.x, world.passTarget.y);
  const pulse = 10 + Math.sin(time * 10) * 3;
  ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(point.x, point.y, pulse * point.scale, pulse * 0.55 * point.scale, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawPlayer(ctx, world, player, time) {
  const point = projectPitchPoint(player.x, player.y);
  const s = point.scale * 1.16;
  const team = TEAMS[player.team];
  const shirt = player.role === 'keeper' ? team.keeperShirt : team.shirt;
  const speed = Math.hypot(player.vx, player.vy);
  const running = speed > 2;
  const bob = running ? Math.abs(Math.sin(player.runPhase)) * 4.5 * s : Math.sin(time * 2 + player.index) * 1.1 * s;
  const diveLean = player.diveTimer > 0 ? (player.y < 30 ? -0.5 : 0.5) : 0;
  const facing = player.facingX >= 0 ? 1 : -1;

  // Ground shadow.
  ctx.fillStyle = 'rgba(120,76,28,0.32)';
  ctx.beginPath();
  ctx.ellipse(point.x, point.y + 3 * s, 17 * s, 5.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  if (player.index === world.activeIndex && world.phase === 'play') {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(point.x, point.y + 3 * s, 23 * s, 8 * s, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#0a7d74';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(point.x, point.y + 3 * s, 27 * s, 9.5 * s, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Stamina bar floating above the controlled player's head.
    const barWidth = 34 * s;
    ctx.fillStyle = 'rgba(17,24,39,0.72)';
    roundedRectPath(ctx, point.x - barWidth / 2 - 2, point.y - 86 * s, barWidth + 4, 8 * s, 4 * s);
    ctx.fill();
    ctx.fillStyle = player.stamina > 0.3 ? '#22c55e' : '#ef4444';
    roundedRectPath(ctx, point.x - barWidth / 2, point.y - 84.5 * s,
      barWidth * clamp(player.stamina, 0, 1), 5 * s, 2.5 * s);
    ctx.fill();
  }

  ctx.save();
  ctx.translate(point.x, point.y - bob);
  ctx.rotate(diveLean * 0.55);
  const hipY = -30 * s;
  const shoulderY = -54 * s;
  const legSwing = running ? Math.sin(player.runPhase) * 13 * s : 4 * s;
  const armSwing = running ? Math.cos(player.runPhase) * 10 * s : 3 * s;
  ctx.lineCap = 'round';
  // Bare legs and feet.
  ctx.strokeStyle = player.skin;
  ctx.lineWidth = 7.5 * s;
  ctx.beginPath();
  ctx.moveTo(-4 * s, hipY);
  ctx.lineTo(-5 * s + legSwing * facing, -15 * s);
  ctx.lineTo(-4 * s + legSwing * 1.25 * facing, -1 * s);
  ctx.moveTo(5 * s, hipY);
  ctx.lineTo(6 * s - legSwing * facing, -15 * s);
  ctx.lineTo(5 * s - legSwing * 1.25 * facing, -1 * s);
  ctx.stroke();
  // Shorts.
  ctx.fillStyle = team.shorts;
  ctx.strokeStyle = 'rgba(20,30,50,0.35)';
  ctx.lineWidth = 1.4 * s;
  roundedRectPath(ctx, -11 * s, hipY - 4 * s, 23 * s, 15 * s, 4 * s);
  ctx.fill();
  ctx.stroke();
  // Arms: raised in celebration, pumping while running, gloves for keepers.
  ctx.strokeStyle = player.skin;
  ctx.lineWidth = 6.5 * s;
  ctx.beginPath();
  if (player.celebrateTimer > 0) {
    ctx.moveTo(-9 * s, shoulderY + 4 * s);
    ctx.lineTo(-19 * s, shoulderY - 17 * s);
    ctx.moveTo(10 * s, shoulderY + 4 * s);
    ctx.lineTo(20 * s, shoulderY - 17 * s);
  } else if (player.diveTimer > 0) {
    ctx.moveTo(-9 * s, shoulderY + 4 * s);
    ctx.lineTo(-24 * s, shoulderY - 4 * s);
    ctx.moveTo(10 * s, shoulderY + 4 * s);
    ctx.lineTo(25 * s, shoulderY - 6 * s);
  } else {
    ctx.moveTo(-9 * s, shoulderY + 4 * s);
    ctx.lineTo(-14 * s - armSwing * 0.5, shoulderY + 19 * s);
    ctx.moveTo(10 * s, shoulderY + 4 * s);
    ctx.lineTo(15 * s + armSwing * 0.5, shoulderY + 19 * s);
  }
  ctx.stroke();
  if (player.role === 'keeper') {
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(-15 * s, shoulderY + 20 * s, 5 * s, 0, Math.PI * 2);
    ctx.arc(16 * s, shoulderY + 20 * s, 5 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  // Shirt with a bold number so kits read at thumbnail size.
  ctx.fillStyle = shirt;
  roundedRectPath(ctx, -12.5 * s, shoulderY - 3 * s, 26 * s, 28 * s, 6 * s);
  ctx.fill();
  ctx.fillStyle = team.shirtDark;
  ctx.fillRect(-12.5 * s, shoulderY + 19 * s, 26 * s, 6 * s);
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${Math.round(17 * s)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(player.number), 0.5 * s, shoulderY + 10 * s);
  // Head and hair.
  ctx.fillStyle = player.skin;
  ctx.beginPath();
  ctx.arc(0, shoulderY - 13 * s, 9.5 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = player.hair;
  ctx.beginPath();
  ctx.arc(0, shoulderY - 16.5 * s, 9.5 * s, Math.PI * 1.02, Math.PI * 2.02);
  ctx.quadraticCurveTo(0, shoulderY - 10 * s, -9.5 * s, shoulderY - 16.5 * s);
  ctx.fill();
  ctx.restore();
}

function drawBall(ctx, world) {
  const ball = world.ball;
  // Trail for a fast travelling pass or shot.
  for (let i = 0; i < ball.trail.length; i++) {
    const ghost = ball.trail[i];
    const point = projectPitchPoint(ghost.x, ghost.y);
    const alpha = (i + 1) / ball.trail.length * 0.28;
    ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(point.x, point.y - ghost.z * 15 * point.scale, 8 * point.scale, 0, Math.PI * 2);
    ctx.fill();
  }
  const point = projectPitchPoint(ball.x, ball.y);
  const s = point.scale;
  const liftPixels = ball.z * 15 * s;
  // Shadow stays on the sand and shrinks as the shot rises.
  const shadowScale = clamp(1 - ball.z * 0.09, 0.35, 1);
  ctx.fillStyle = 'rgba(110,68,24,0.42)';
  ctx.beginPath();
  ctx.ellipse(point.x, point.y + 3 * s, 12 * s * shadowScale, 4.2 * s * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();
  const radius = 11.5 * s * (1 + ball.z * 0.035);
  const cx = point.x;
  const cy = point.y - radius * 0.82 - liftPixels;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#263238';
  ctx.lineWidth = 2.4 * s;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Orange panels that rotate with the spin.
  ctx.fillStyle = '#ff7a1a';
  for (let i = 0; i < 3; i++) {
    const angle = ball.spin + i * (Math.PI * 2 / 3);
    const px = cx + Math.cos(angle) * radius * 0.58;
    const py = cy + Math.sin(angle) * radius * 0.58;
    ctx.beginPath();
    ctx.arc(px, py, radius * 0.34, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#263238';
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.arc(cx - radius * 0.38, cy - radius * 0.42, radius * 0.2, 0, Math.PI * 2);
  ctx.fill();
}

function drawParticles(ctx, world) {
  for (const particle of world.particles) {
    const point = projectPitchPoint(clamp(particle.x, -3, 103), clamp(particle.y, 0, 60));
    ctx.globalAlpha = clamp(particle.life * 1.6, 0, 1);
    ctx.fillStyle = particle.colour;
    ctx.beginPath();
    ctx.arc(point.x, point.y - particle.z * 13 * point.scale,
      Math.max(1.4, particle.size * 12 * point.scale), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawScoreboard(ctx, world) {
  const x = 352;
  const y = 14;
  const width = 576;
  const height = 82;
  ctx.save();
  ctx.shadowColor = 'rgba(40,16,40,0.45)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  // Wooden planks.
  for (let plank = 0; plank < 3; plank++) {
    ctx.fillStyle = ['#8a5a33', '#7c4f2b', '#8a5a33'][plank];
    roundedRectPath(ctx, x, y + plank * 27, width, 28, plank === 0 ? 12 : 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = '#5b3a1e';
  ctx.lineWidth = 3;
  roundedRectPath(ctx, x, y, width, height, 12);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(70,42,18,0.5)';
  ctx.lineWidth = 1.5;
  for (const grainY of [y + 27, y + 54]) {
    ctx.beginPath();
    ctx.moveTo(x + 8, grainY);
    ctx.lineTo(x + width - 8, grainY);
    ctx.stroke();
  }
  // Team chips.
  drawTeamChip(ctx, x + 18, y + 16, TEAMS[0]);
  drawTeamChip(ctx, x + width - 168, y + 16, TEAMS[1]);
  // Score.
  ctx.fillStyle = '#fff8e6';
  ctx.font = '900 46px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeStyle = 'rgba(50,28,10,0.8)';
  ctx.lineWidth = 5;
  const scoreText = `${world.score[0]}  -  ${world.score[1]}`;
  ctx.strokeText(scoreText, 640, y + 34);
  ctx.fillText(scoreText, 640, y + 34);
  // Clock pill and sea-breeze arrow under the score.
  ctx.fillStyle = '#172554';
  roundedRectPath(ctx, 578, y + 58, 124, 30, 15);
  ctx.fill();
  ctx.fillStyle = world.timeLeft <= 15 && world.phase === 'play' ? '#fca5a5' : '#ffffff';
  ctx.font = '800 22px ui-monospace, monospace';
  ctx.fillText(formatClock(world.timeLeft), 640, y + 74);
  drawWindIndicator(ctx, world, x + width - 92, y + 72);
  ctx.fillStyle = 'rgba(255,248,230,0.92)';
  ctx.font = '700 14px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SEA BREEZE', x + 20, y + 72);
  // Venue sign, top left.
  ctx.fillStyle = 'rgba(59,32,18,0.88)';
  roundedRectPath(ctx, 18, 16, 216, 46, 10);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.font = '900 21px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SUNSET SHORES', 126, 40);
}

function drawTeamChip(ctx, x, y, team) {
  ctx.fillStyle = team.shirt;
  roundedRectPath(ctx, x, y, 150, 38, 9);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 24px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(team.name, x + 75, y + 20);
}

function drawWindIndicator(ctx, world, x, y) {
  const angle = Math.atan2(world.wind.y, world.wind.x);
  const strength = clamp(Math.hypot(world.wind.x, world.wind.y) / 2.6, 0.25, 1);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = '#bae6fd';
  ctx.fillStyle = '#bae6fd';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  const length = 16 + strength * 20;
  ctx.beginPath();
  ctx.moveTo(-length / 2, 0);
  ctx.lineTo(length / 2, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(length / 2 + 8, 0);
  ctx.lineTo(length / 2 - 4, -6);
  ctx.lineTo(length / 2 - 4, 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawChargeBar(ctx, world) {
  if (!world.charge.kind || world.phase !== 'play') return;
  const player = world.players[world.activeIndex];
  const point = projectPitchPoint(player.x, player.y);
  const width = 86;
  const x = point.x - width / 2;
  const y = point.y - 104 * point.scale;
  ctx.fillStyle = 'rgba(17,24,39,0.78)';
  roundedRectPath(ctx, x - 4, y - 18, width + 8, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(world.charge.kind === 'shoot' ? 'SHOT' : 'PASS', point.x, y - 8);
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  roundedRectPath(ctx, x, y, width, 8, 4);
  ctx.fill();
  ctx.fillStyle = world.charge.kind === 'shoot' ? '#f97316' : '#2dd4bf';
  roundedRectPath(ctx, x, y, width * clamp(world.charge.amount, 0, 1), 8, 4);
  ctx.fill();
}

function drawMessage(ctx, world) {
  if (world.messageTimer <= 0 || !world.message) return;
  ctx.font = '800 18px system-ui, sans-serif';
  const width = ctx.measureText(world.message).width + 44;
  ctx.fillStyle = 'rgba(23,37,84,0.88)';
  roundedRectPath(ctx, 640 - width / 2, 112, width, 34, 17);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(world.message, 640, 130);
}

function drawGoalBanner(ctx, world) {
  const pop = clamp(1.25 - world.bannerTimer * 0.12, 0.9, 1.12);
  ctx.save();
  ctx.translate(640, 252);
  ctx.scale(pop, pop);
  ctx.rotate(-0.03);
  ctx.font = '900 104px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 16;
  ctx.strokeStyle = '#7c2d12';
  ctx.strokeText(world.banner, 0, 0);
  const gradient = ctx.createLinearGradient(0, -55, 0, 55);
  gradient.addColorStop(0, '#fff7cc');
  gradient.addColorStop(0.55, '#ffd166');
  gradient.addColorStop(1, '#ff8c42');
  ctx.fillStyle = gradient;
  ctx.fillText(world.banner, 0, 0);
  ctx.font = '800 27px system-ui, sans-serif';
  ctx.lineWidth = 7;
  ctx.strokeStyle = 'rgba(60,30,10,0.9)';
  ctx.strokeText(world.bannerSub, 0, 74);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(world.bannerSub, 0, 74);
  ctx.restore();
}

function drawMenuPanel(ctx, world, time) {
  panel(ctx, 330, 196, 620, 330);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = '900 58px system-ui, sans-serif';
  ctx.fillText('SUNSET SHORES', 640, 262);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 27px system-ui, sans-serif';
  ctx.fillText('Beach Football · 5 v 5 · 2 minutes', 640, 306);
  ctx.font = '600 20px system-ui, sans-serif';
  ctx.fillStyle = '#e0f2fe';
  ctx.fillText('Short passes beat heavy sand. The sea breeze bends a rising shot.', 640, 342);
  ctx.fillText('Press with a teammate, sprint wisely, and mind your stamina.', 640, 372);
  const pulse = 0.82 + Math.sin(time * 4) * 0.18;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#2dd4bf';
  roundedRectPath(ctx, 500, 402, 280, 54, 27);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#083344';
  ctx.font = '900 25px system-ui, sans-serif';
  ctx.fillText('▶  KICK OFF', 640, 430);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '600 17px system-ui, sans-serif';
  ctx.fillText('Press ENTER or click to play', 640, 492);
}

function drawFullTimePanel(ctx, world) {
  panel(ctx, 352, 208, 576, 308);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = '900 54px system-ui, sans-serif';
  ctx.fillText('FULL TIME', 640, 272);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 44px system-ui, sans-serif';
  ctx.fillText(finalScoreLine(world), 640, 336);
  const winner = world.score[0] === world.score[1]
    ? 'Honours shared on the sand.'
    : `${TEAMS[world.score[0] > world.score[1] ? 0 : 1].name} take the sunset trophy!`;
  ctx.font = '700 24px system-ui, sans-serif';
  ctx.fillStyle = '#e0f2fe';
  ctx.fillText(winner, 640, 386);
  ctx.fillStyle = '#2dd4bf';
  roundedRectPath(ctx, 505, 416, 270, 52, 26);
  ctx.fill();
  ctx.fillStyle = '#083344';
  ctx.font = '900 24px system-ui, sans-serif';
  ctx.fillText('↻  REMATCH', 640, 443);
}

function drawPausedPanel(ctx) {
  panel(ctx, 470, 286, 340, 130);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 42px system-ui, sans-serif';
  ctx.fillText('PAUSED', 640, 342);
  ctx.font = '600 18px system-ui, sans-serif';
  ctx.fillText('Press P to resume', 640, 382);
}

function panel(ctx, x, y, width, height) {
  ctx.save();
  ctx.shadowColor = 'rgba(30,10,40,0.5)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = 'rgba(24,24,54,0.88)';
  roundedRectPath(ctx, x, y, width, height, 24);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,217,138,0.85)';
  ctx.lineWidth = 3;
  roundedRectPath(ctx, x, y, width, height, 24);
  ctx.stroke();
}

function drawControlsHint(ctx, world) {
  if (world.phase === 'menu') return;
  const text = 'WASD move · SHIFT sprint · hold J pass · hold K rising shot · SPACE press · Q switch · click pass to sand';
  ctx.font = '700 15px system-ui, sans-serif';
  const width = ctx.measureText(text).width + 36;
  ctx.fillStyle = 'rgba(17,24,39,0.72)';
  roundedRectPath(ctx, 640 - width / 2, 684, width, 28, 14);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 640, 699);
}

function roundedRectPath(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
