// Golden-hour beach setting: sunset sea, boats, lantern strings, sand pitch with
// bold markings, big netted goals, crowd terrace and dugout benches.
import { PITCH, GOAL } from "./config.js";

function seeded(seed) {
  let value = seed >>> 0;
  return () => { value = (value * 1664525 + 1013904223) >>> 0; return value / 4294967296; };
}

export function drawSunsetSea(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, 190);
  sky.addColorStop(0, "#3a2a6d"); sky.addColorStop(0.45, "#b83a5e");
  sky.addColorStop(0.78, "#f4845f"); sky.addColorStop(1, "#f7b267");
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 200);
  // low sun with glow over the water
  const glow = ctx.createRadialGradient(300, 132, 8, 300, 132, 190);
  glow.addColorStop(0, "rgba(255,230,160,0.95)"); glow.addColorStop(0.35, "rgba(255,180,90,0.55)");
  glow.addColorStop(1, "rgba(255,150,80,0)");
  ctx.fillStyle = glow; ctx.fillRect(60, 0, 520, 210);
  ctx.fillStyle = "#ffe9a8";
  ctx.beginPath(); ctx.arc(300, 132, 42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffb347";
  ctx.beginPath(); ctx.arc(300, 132, 34, 0, Math.PI * 2); ctx.fill();
  // sea band with glitter path
  const sea = ctx.createLinearGradient(0, 128, 0, 200);
  sea.addColorStop(0, "#e76f51"); sea.addColorStop(1, "#2a6f97");
  ctx.fillStyle = sea; ctx.fillRect(0, 140, 1280, 62);
  const rnd = seeded(77);
  ctx.strokeStyle = "rgba(255,235,190,0.75)"; ctx.lineWidth = 2.4; ctx.lineCap = "round";
  for (let i = 0; i < 46; i++) {
    const gx = 210 + rnd() * 200, gy = 146 + rnd() * 50, len = 12 + rnd() * 30;
    const shimmer = Math.sin(time * 2.2 + i * 1.7) * 4;
    ctx.beginPath(); ctx.moveTo(gx + shimmer, gy); ctx.lineTo(gx + shimmer + len, gy); ctx.stroke();
  }
  ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const wx = rnd() * 1280, wy = 148 + rnd() * 46;
    ctx.beginPath(); ctx.moveTo(wx, wy); ctx.quadraticCurveTo(wx + 16, wy - 4, wx + 34, wy); ctx.stroke();
  }
  drawBoat(ctx, 120, 138, 1, "#2b2d42", "#ffe8d6");
  drawBoat(ctx, 1085, 132, 0.8, "#3a2a6d", "#ffd23f");
  drawBoat(ctx, 700, 146, 0.55, "#5a2a4d", "#ffffff");
  // palm silhouettes framing the shore
  drawPalm(ctx, 34, 205, 1.15, 1);
  drawPalm(ctx, 1252, 208, 1.3, -1);
  drawLanternStrings(ctx, time);
}

function drawBoat(ctx, x, y, s, hull, sail) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = hull;
  ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(34, 0); ctx.lineTo(22, 13); ctx.lineTo(-22, 13); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = hull; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -46); ctx.stroke();
  ctx.fillStyle = sail;
  ctx.beginPath(); ctx.moveTo(3, -45); ctx.lineTo(3, -4); ctx.lineTo(28, -4); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-3, -40); ctx.lineTo(-3, -4); ctx.lineTo(-22, -4); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawPalm(ctx, x, y, s, dir) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s);
  ctx.strokeStyle = "#241536"; ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(14, -70, 38, -118); ctx.stroke();
  ctx.lineWidth = 6;
  for (let i = 0; i < 7; i++) {
    const a = -0.4 - i * 0.42;
    ctx.beginPath(); ctx.moveTo(38, -118);
    ctx.quadraticCurveTo(38 + Math.cos(a) * 44, -118 + Math.sin(a) * 34 - 16, 38 + Math.cos(a) * 78, -118 + Math.sin(a) * 52 + 20);
    ctx.stroke();
  }
  ctx.restore();
}

function drawLanternStrings(ctx, time) {
  const strings = [
    { x1: 40, y1: 36, x2: 470, y2: 22, sag: 34 },
    { x1: 810, y1: 22, x2: 1245, y2: 40, sag: 36 },
  ];
  for (const str of strings) {
    ctx.strokeStyle = "rgba(30,18,48,0.85)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(str.x1, str.y1);
    ctx.quadraticCurveTo((str.x1 + str.x2) / 2, Math.max(str.y1, str.y2) + str.sag * 2, str.x2, str.y2);
    ctx.stroke();
    const colors = ["#ffd23f", "#ff8fa3", "#7bf1d3", "#ffb347", "#f4f1de"];
    for (let i = 1; i < 12; i++) {
      const t = i / 12;
      const lx = (1 - t) * (1 - t) * str.x1 + 2 * (1 - t) * t * ((str.x1 + str.x2) / 2) + t * t * str.x2;
      const ly = (1 - t) * (1 - t) * str.y1 + 2 * (1 - t) * t * (Math.max(str.y1, str.y2) + str.sag * 2) + t * t * str.y2;
      const flicker = 0.82 + Math.sin(time * 5 + i * 2.3) * 0.18;
      ctx.fillStyle = colors[i % colors.length];
      ctx.globalAlpha = flicker;
      ctx.beginPath(); ctx.ellipse(lx, ly + 9, 6.5, 8.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.28 * flicker;
      ctx.beginPath(); ctx.arc(lx, ly + 9, 15, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
}

export function drawSandPitch(ctx) {
  // warm sand apron around the marked pitch
  const sand = ctx.createLinearGradient(0, 190, 0, 720);
  sand.addColorStop(0, "#f2c078"); sand.addColorStop(0.5, "#eab676"); sand.addColorStop(1, "#dda15e");
  ctx.fillStyle = sand; ctx.fillRect(0, 196, 1280, 524);
  const rnd = seeded(1234);
  ctx.fillStyle = "rgba(160,105,55,0.20)";
  for (let i = 0; i < 260; i++) {
    ctx.beginPath(); ctx.arc(rnd() * 1280, 200 + rnd() * 510, 1 + rnd() * 2.4, 0, Math.PI * 2); ctx.fill();
  }
  // mown-grass-meets-sand playing surface: alternating warm bands for depth
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 ? "#e9b96f" : "#f0c47e";
    ctx.fillRect(PITCH.x + (PITCH.w / 12) * i, PITCH.y, PITCH.w / 12 + 1, PITCH.h);
  }
  // soft shadow border so markings pop
  ctx.strokeStyle = "rgba(120,66,30,0.45)"; ctx.lineWidth = 10;
  ctx.strokeRect(PITCH.x - 3, PITCH.y - 3, PITCH.w + 6, PITCH.h + 6);
  drawMarkings(ctx);
  drawGoal(ctx, PITCH.x, -1);
  drawGoal(ctx, PITCH.x + PITCH.w, 1);
}

function line(ctx, x1, y1, x2, y2) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

function drawMarkings(ctx) {
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.shadowColor = "rgba(110,55,20,0.55)"; ctx.shadowBlur = 0; ctx.shadowOffsetY = 3;
  ctx.strokeRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
  const midX = PITCH.x + PITCH.w / 2, midY = PITCH.y + PITCH.h / 2;
  line(ctx, midX, PITCH.y, midX, PITCH.y + PITCH.h);
  ctx.beginPath(); ctx.arc(midX, midY, 74, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(midX, midY, 6, 0, Math.PI * 2); ctx.fill();
  for (const dir of [-1, 1]) {
    const gx = dir < 0 ? PITCH.x : PITCH.x + PITCH.w;
    const boxW = 150, boxH = 270, smallW = 62, smallH = 150;
    ctx.strokeRect(dir < 0 ? gx : gx - boxW, midY - boxH / 2, boxW, boxH);
    ctx.strokeRect(dir < 0 ? gx : gx - smallW, midY - smallH / 2, smallW, smallH);
    const spotX = gx - dir * 104;
    ctx.beginPath(); ctx.arc(spotX, midY, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    if (dir < 0) ctx.arc(spotX, midY, 62, -0.735, 0.735);
    else ctx.arc(spotX, midY, 62, Math.PI - 0.735, Math.PI + 0.735);
    ctx.stroke();
    // quarter-circle corner arcs inside the pitch
    for (const topCorner of [true, false]) {
      const cornerY = topCorner ? PITCH.y : PITCH.y + PITCH.h;
      ctx.beginPath();
      if (dir < 0 && topCorner) ctx.arc(gx, cornerY, 20, 0, Math.PI / 2);
      else if (dir < 0) ctx.arc(gx, cornerY, 20, -Math.PI / 2, 0);
      else if (topCorner) ctx.arc(gx, cornerY, 20, Math.PI / 2, Math.PI);
      else ctx.arc(gx, cornerY, 20, Math.PI, Math.PI * 1.5);
      ctx.stroke();
      // corner flag
      ctx.strokeStyle = "#2b2d42"; ctx.lineWidth = 3;
      line(ctx, gx, cornerY, gx, cornerY + (topCorner ? -26 : 26));
      ctx.fillStyle = dir < 0 ? "#0e7c86" : "#e63946";
      ctx.beginPath();
      const flagY = cornerY + (topCorner ? -26 : 26);
      ctx.moveTo(gx, flagY); ctx.lineTo(gx - dir * 18, flagY + (topCorner ? 6 : -6)); ctx.lineTo(gx, flagY + (topCorner ? 12 : -12));
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 5;
    }
  }
  ctx.shadowOffsetY = 0;
}

function drawGoal(ctx, gx, dir) {
  const midY = PITCH.y + PITCH.h / 2;
  const top = midY - GOAL.mouth / 2, bottom = midY + GOAL.mouth / 2;
  const backX = gx + dir * GOAL.depth;
  // net box with visible mesh
  ctx.fillStyle = "rgba(255,255,255,0.20)";
  ctx.beginPath();
  ctx.moveTo(gx, top); ctx.lineTo(backX, top + 16); ctx.lineTo(backX, bottom - 16); ctx.lineTo(gx, bottom);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 1.4;
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    line(ctx, gx + dir * GOAL.depth * t, top + 16 * t, gx + dir * GOAL.depth * t, bottom - 16 * t);
  }
  for (let i = 0; i <= 8; i++) {
    const yy = top + (GOAL.mouth / 8) * i;
    line(ctx, gx, yy, backX, yy + (yy < midY ? 16 : -16) * (Math.abs(yy - midY) / (GOAL.mouth / 2)));
  }
  // chunky posts and crossbar shading
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 8; ctx.lineCap = "round";
  line(ctx, gx, top, gx, bottom);
  ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 5;
  line(ctx, gx, top, backX, top + 16);
  line(ctx, gx, bottom, backX, bottom - 16);
  line(ctx, backX, top + 16, backX, bottom - 16);
  ctx.fillStyle = "#e63946";
  ctx.beginPath(); ctx.arc(gx, top, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(gx, bottom, 6, 0, Math.PI * 2); ctx.fill();
}

export function drawOffsideLine(ctx, x, label) {
  ctx.save();
  ctx.strokeStyle = "#ffe45e"; ctx.lineWidth = 4; ctx.setLineDash([14, 10]);
  ctx.shadowColor = "rgba(255,190,0,0.9)"; ctx.shadowBlur = 9;
  line(ctx, x, PITCH.y + 4, x, PITCH.y + PITCH.h - 4);
  ctx.setLineDash([]); ctx.shadowBlur = 0;
  ctx.font = "900 13px Trebuchet MS, sans-serif";
  ctx.fillStyle = "rgba(58,42,0,0.92)";
  const w = ctx.measureText(label).width + 28;
  ctx.beginPath(); ctx.roundRect(x - w / 2, PITCH.y - 27, w, 22, 8); ctx.fill();
  ctx.fillStyle = "#ffe45e";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(label, x, PITCH.y - 15);
  ctx.restore();
}

export function drawCrowdTerrace(ctx, time, excitement) {
  const rnd = seeded(4242);
  const colors = ["#0e7c86", "#e63946", "#ffd23f", "#f4f1de", "#7b2ff7", "#ff8fa3", "#2a9d8f"];
  const skins = ["#f2c29b", "#d99e6a", "#a96b3f", "#7c4a2d"];
  // beach towels + terrace steps along the bottom
  ctx.fillStyle = "#c97b4a"; ctx.fillRect(0, 636, 1280, 84);
  ctx.fillStyle = "#b96a3d"; ctx.fillRect(0, 636, 1280, 8);
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 64; i++) {
      const cx = 16 + i * 20 + rnd() * 6;
      const cy = 660 + row * 34 + rnd() * 4;
      if (cx > 462 && cx < 822) continue; // dugout gap, both terrace rows
      const bounce = Math.abs(Math.sin(time * (3 + excitement * 7) + i * 1.31 + row)) * (2 + excitement * 9);
      ctx.fillStyle = colors[Math.floor(rnd() * colors.length)];
      ctx.beginPath(); ctx.ellipse(cx, cy - bounce, 8.5, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = skins[Math.floor(rnd() * skins.length)];
      ctx.beginPath(); ctx.arc(cx, cy - 15 - bounce, 6.4, 0, Math.PI * 2); ctx.fill();
      if (excitement > 0.35 || i % 5 === 0) {
        ctx.strokeStyle = skins[Math.floor(rnd() * skins.length)]; ctx.lineWidth = 3.4; ctx.lineCap = "round";
        line(ctx, cx - 7, cy - 6 - bounce, cx - 14, cy - 22 - bounce);
        line(ctx, cx + 7, cy - 6 - bounce, cx + 14, cy - 22 - bounce);
      }
    }
  }
}

export function drawDugouts(ctx, time) {
  for (const [x, color, label] of [[486, "#0e7c86", "SHOREBREAK"], [660, "#e63946", "CORAL COVE"]]) {
    // canopy tent
    ctx.fillStyle = "rgba(43,45,66,0.92)";
    ctx.fillRect(x, 640, 150, 52);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - 8, 642); ctx.lineTo(x + 75, 618); ctx.lineTo(x + 158, 642); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 12px Trebuchet MS, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(label + " DUGOUT", x + 75, 634);
    // bench + seated substitutes + standing coach
    ctx.fillStyle = "#8a5a2b"; ctx.fillRect(x + 12, 680, 104, 7);
    for (let i = 0; i < 4; i++) {
      const sx = x + 26 + i * 26;
      const bob = Math.sin(time * 3 + i * 1.7 + x) * 1.6;
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.ellipse(sx, 668 + bob, 9, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#f2c29b";
      ctx.beginPath(); ctx.arc(sx, 652 + bob, 6.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.font = "900 10px Trebuchet MS, sans-serif";
      ctx.fillText(String(12 + i), sx, 668 + bob);
    }
    ctx.fillStyle = "#2b2d42";
    ctx.beginPath(); ctx.ellipse(x + 136, 664, 8, 17, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#d99e6a";
    ctx.beginPath(); ctx.arc(x + 136, 643, 6.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#d99e6a"; ctx.lineWidth = 4; ctx.lineCap = "round";
    line(ctx, x + 132, 656, x + 120, 646 + Math.sin(time * 4 + x) * 4);
  }
}
