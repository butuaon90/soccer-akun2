// Articulated 3/4 beach footballers: head, numbered torso, swinging arms and legs,
// long golden-hour shadows, diving keeper and bicycle-kick poses.
import { TEAMS, clamp } from "./config.js";

const SKIN = ["#f2c29b", "#d99e6a", "#a96b3f", "#7c4a2d", "#f7d3ae"];
const HAIR = ["#2b2118", "#14100c", "#5a3a1a", "#0f0f12", "#8a5a2b"];

export function playerScale(player) {
  return 0.82 + clamp((player.y - 168) / 452, 0, 1) * 0.42;
}

function limb(ctx, x1, y1, x2, y2, x3, y3, width, color) {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.stroke();
}

export function drawPlayer(ctx, player, time) {
  const team = TEAMS[player.team];
  const s = playerScale(player) * (player.keeper ? 1.06 : 1) * (player.renderScale || 1);
  const run = player.speedNow > 12 ? Math.sin(time * 13 + player.phase) : Math.sin(time * 2 + player.phase) * 0.12;
  const facing = player.facing >= 0 ? 1 : -1;
  const bob = Math.abs(Math.sin(time * 13 + player.phase)) * (player.speedNow > 12 ? 3 : 0.6);
  const x = player.x, groundY = player.y;
  // long sunset shadow stretching away from the low sun
  ctx.fillStyle = "rgba(90,40,60,0.30)";
  ctx.beginPath();
  ctx.ellipse(x + 26 * s, groundY + 4 * s, 34 * s, 7 * s, -0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  // bicycle kick: body launched off the sand, head low, boots scissoring up to the ball
  const liftOff = player.pose === "bicycle" ? 38 * s : 0;
  ctx.translate(x, groundY - bob * s - liftOff);
  if (player.pose === "dive") ctx.rotate(facing * -1.25);
  if (player.pose === "bicycle") ctx.rotate(facing * -2.42);
  ctx.scale(facing * s, s);
  const skin = SKIN[player.number % SKIN.length];
  const hair = HAIR[player.number % HAIR.length];
  const kit = player.keeper ? team.keeper : team.kit;
  const kitDark = player.keeper ? "#d9a400" : team.kitDark;
  // far leg + far arm (behind torso)
  limb(ctx, -3, -26, -6 - run * 9, -14, -8 - run * 15, 0, 7, skin);
  limb(ctx, -8, -48, -15 + run * 7, -36, -13 + run * 11, -26, 6, skin);
  // torso: tapered kit with sash and number
  ctx.fillStyle = kit;
  ctx.beginPath();
  ctx.moveTo(-11, -56); ctx.lineTo(11, -56); ctx.lineTo(8, -27); ctx.lineTo(-8, -27); ctx.closePath(); ctx.fill();
  ctx.fillStyle = team.trim;
  ctx.beginPath();
  ctx.moveTo(-11, -50); ctx.lineTo(11, -58); ctx.lineTo(11, -51); ctx.lineTo(-10, -43); ctx.closePath(); ctx.fill();
  ctx.fillStyle = kitDark; ctx.fillRect(-8, -30, 16, 4);
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 13px Trebuchet MS, sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(String(player.number), 0, -40);
  // shorts
  ctx.fillStyle = team.shorts;
  ctx.beginPath();
  ctx.moveTo(-9, -28); ctx.lineTo(9, -28); ctx.lineTo(10, -17); ctx.lineTo(2, -17); ctx.lineTo(0, -23);
  ctx.lineTo(-2, -17); ctx.lineTo(-10, -17); ctx.closePath(); ctx.fill();
  // near leg with sock + boot
  const kick = player.pose === "kick" ? 16 : 0;
  limb(ctx, 4, -20, 7 + run * 10 + kick * 0.4, -10, 9 + run * 16 + kick, -1 - kick * 0.5, 7.5, skin);
  ctx.strokeStyle = team.socks; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(8 + run * 13 + kick * 0.8, -6); ctx.lineTo(9 + run * 16 + kick, -1 - kick * 0.5); ctx.stroke();
  ctx.fillStyle = "#1d1d2b";
  ctx.beginPath(); ctx.ellipse(12 + run * 16 + kick, 0 - kick * 0.5, 6, 3, 0, 0, Math.PI * 2); ctx.fill();
  // near arm, keeper gloves
  limb(ctx, 9, -52, 16 - run * 8, -40, 14 - run * 12, -29, 6.5, skin);
  if (player.keeper) {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(14 - run * 12, -28, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(-13 + run * 11, -25, 5.5, 0, Math.PI * 2); ctx.fill();
  }
  // head with hair cap and headband for the captain
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(1, -65, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = hair;
  ctx.beginPath(); ctx.arc(0, -68, 9, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  if (player.number === 9 || player.number === 10) {
    ctx.fillStyle = "#ffd23f"; ctx.fillRect(-8, -70, 18, 4);
  }
  ctx.restore();
  if (player.controlled) drawControlMarker(ctx, player, s, time);
}

function drawControlMarker(ctx, player, s, time) {
  const pulse = 1 + Math.sin(time * 6) * 0.08;
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(player.x, player.y + 3, 20 * s * pulse, 7 * s, 0, 0, Math.PI * 2); ctx.stroke();
  if (player.pose === "bicycle") return; // airborne hero: no floating marker triangle
  ctx.fillStyle = "#ffd23f";
  ctx.beginPath();
  ctx.moveTo(player.x, player.y - 92 * s);
  ctx.lineTo(player.x - 8, player.y - 104 * s);
  ctx.lineTo(player.x + 8, player.y - 104 * s);
  ctx.closePath(); ctx.fill();
}

export function drawBall(ctx, ball, time) {
  const lift = ball.z;
  const big = ball.renderScale || 1;
  // hero shot: thick dotted arc from the boot, over the keeper, to the top corner
  if (ball.heroShot && ball.trail && ball.trail.length > 1) {
    ball.trail.forEach((p, i) => {
      const t = i / (ball.trail.length - 1);
      const dr = 4.5 + Math.sin(t * Math.PI) * 4.5;
      ctx.fillStyle = "rgba(255,210,63,0.95)";
      ctx.beginPath(); ctx.arc(p.x, p.y - p.z, dr + 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(p.x, p.y - p.z, dr, 0, Math.PI * 2); ctx.fill();
    });
  }
  ctx.fillStyle = "rgba(90,40,60,0.35)";
  ctx.beginPath(); ctx.ellipse(ball.x + lift * 0.35, ball.y + 4, 11 * big, 4 * big, 0, 0, Math.PI * 2); ctx.fill();
  const r = (10 + lift * 0.03) * big;
  const y = ball.y - lift;
  const grad = ctx.createRadialGradient(ball.x - 3, y - 4, 2, ball.x, y, r + 2);
  grad.addColorStop(0, "#ffffff"); grad.addColorStop(1, "#cfd8dc");
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(ball.x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#173f5f";
  for (let i = 0; i < 5; i++) {
    const a = ball.spin + (i / 5) * Math.PI * 2;
    ctx.beginPath(); ctx.arc(ball.x + Math.cos(a) * r * 0.58, y + Math.sin(a) * r * 0.58, r * 0.24, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = "rgba(20,40,60,0.65)"; ctx.lineWidth = 1.4 * big;
  ctx.beginPath(); ctx.arc(ball.x, y, r, 0, Math.PI * 2); ctx.stroke();
  if (!ball.heroShot && ball.trail && ball.trail.length > 1) {
    ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath();
    ball.trail.forEach((p, i) => { if (i === 0) ctx.moveTo(p.x, p.y - p.z); else ctx.lineTo(p.x, p.y - p.z); });
    ctx.stroke();
  }
}
