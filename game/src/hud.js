// Broadcast HUD: title block, big scoreboard with clock, match-stats panel,
// sea-gust indicator, stamina/charge meters, banners and control hints.
import { TEAMS, clamp } from "./config.js";

function panel(ctx, x, y, w, h, radius, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
}

export function formatClock(matchMinutes) {
  const totalSeconds = Math.floor(matchMinutes * 60);
  const mm = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const ss = String(totalSeconds % 60).padStart(2, "0");
  return mm + ":" + ss;
}

export function drawScoreboard(ctx, state) {
  // title block, top-left
  panel(ctx, 18, 14, 318, 74, 14, "rgba(24,16,48,0.88)");
  ctx.strokeStyle = "#ffd23f"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.roundRect(18, 14, 318, 74, 14); ctx.stroke();
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffd23f";
  ctx.font = "900 27px Trebuchet MS, sans-serif";
  ctx.fillText("SUNSET SHORES 9v9", 34, 40);
  ctx.fillStyle = "#ffe8d6";
  ctx.font = "700 14.5px Trebuchet MS, sans-serif";
  ctx.fillText("Beach soccer · offside · subs · shootout", 34, 68);
  // scoreboard, top-center
  panel(ctx, 404, 12, 472, 92, 16, "rgba(24,16,48,0.92)");
  ctx.strokeStyle = "rgba(255,210,63,0.85)"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.roundRect(404, 12, 472, 92, 16); ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = "#7bf1d3"; ctx.font = "900 21px Trebuchet MS, sans-serif";
  ctx.fillText(TEAMS[0].name, 512, 36);
  ctx.fillStyle = "#ff8fa3";
  ctx.fillText(TEAMS[1].name, 768, 36);
  ctx.fillStyle = "#ffffff"; ctx.font = "900 52px Trebuchet MS, sans-serif";
  ctx.fillText(state.score[0] + " – " + state.score[1], 640, 70);
  ctx.fillStyle = "#ffd23f"; ctx.font = "900 24px Trebuchet MS, sans-serif";
  ctx.fillText(formatClock(state.clock), 640, 30);
  ctx.fillStyle = "rgba(255,255,255,0.75)"; ctx.font = "700 13px Trebuchet MS, sans-serif";
  ctx.fillText(state.phaseLabel, 640, 96);
  drawStatsPanel(ctx, state);
  drawGustIndicator(ctx, state);
}

function drawStatsPanel(ctx, state) {
  const x = 1012, y = 12, w = 250, h = 132;
  panel(ctx, x, y, w, h, 14, "rgba(24,16,48,0.88)");
  ctx.strokeStyle = "rgba(123,241,211,0.7)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.stroke();
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffd23f"; ctx.font = "900 16px Trebuchet MS, sans-serif";
  ctx.fillText("MATCH STATS", x + w / 2, y + 17);
  const rows = [
    ["Shots", state.stats.shots[0], state.stats.shots[1]],
    ["On target", state.stats.onTarget[0], state.stats.onTarget[1]],
    ["Passes", state.stats.passes[0], state.stats.passes[1]],
    ["Possession", state.stats.possession[0] + "%", state.stats.possession[1] + "%"],
    ["Saves", state.stats.saves[0], state.stats.saves[1]],
  ];
  ctx.font = "800 15px Trebuchet MS, sans-serif";
  rows.forEach((row, i) => {
    const ry = y + 42 + i * 19;
    ctx.fillStyle = "#7bf1d3"; ctx.textAlign = "right"; ctx.fillText(String(row[1]), x + 62, ry);
    ctx.fillStyle = "rgba(255,255,255,0.85)"; ctx.textAlign = "center"; ctx.fillText(row[0], x + w / 2, ry);
    ctx.fillStyle = "#ff8fa3"; ctx.textAlign = "left"; ctx.fillText(String(row[2]), x + w - 62, ry);
  });
}

function drawGustIndicator(ctx, state) {
  const x = 18, y = 98, w = 218, h = 40;
  panel(ctx, x, y, w, h, 12, "rgba(24,16,48,0.82)");
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#aee9ff"; ctx.font = "900 15px Trebuchet MS, sans-serif";
  const arrow = state.gust >= 0 ? "→→" : "←←";
  ctx.fillText("SEA GUST " + arrow + " " + Math.abs(state.gust).toFixed(0) + " km/h", x + 14, y + h / 2);
  ctx.strokeStyle = "rgba(174,233,255,0.85)"; ctx.lineWidth = 2.4; ctx.lineCap = "round";
  for (let i = 0; i < 2; i++) {
    const wy = y + 30 + i * 7;
    ctx.beginPath();
    ctx.moveTo(x + 150, wy);
    ctx.quadraticCurveTo(x + 176, wy - 5, x + 202, wy);
    ctx.stroke();
  }
}

export function drawMeters(ctx, state) {
  const player = state.controlledPlayer;
  if (!player) return;
  const x = clamp(player.x - 42, 24, 1170);
  const y = player.y + (player.pose === "bicycle" ? 48 : 16);
  panel(ctx, x, y, 84, 20, 8, "rgba(24,16,48,0.78)");
  ctx.fillStyle = "rgba(255,255,255,0.25)"; ctx.fillRect(x + 6, y + 4, 72, 5);
  ctx.fillStyle = player.stamina > 0.3 ? "#7bf1d3" : "#ff8fa3";
  ctx.fillRect(x + 6, y + 4, 72 * clamp(player.stamina, 0, 1), 5);
  if (state.charge > 0) {
    ctx.fillStyle = "rgba(255,255,255,0.25)"; ctx.fillRect(x + 6, y + 12, 72, 5);
    ctx.fillStyle = state.charge > 0.85 ? "#e63946" : "#ffd23f";
    ctx.fillRect(x + 6, y + 12, 72 * clamp(state.charge, 0, 1), 5);
  }
  ctx.fillStyle = "#ffffff"; ctx.font = "800 10px Trebuchet MS, sans-serif";
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
}

export function drawBanner(ctx, title, subtitle, color) {
  ctx.fillStyle = "rgba(24,16,48,0.55)";
  ctx.fillRect(0, 268, 1280, 150);
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = "900 92px Trebuchet MS, sans-serif";
  ctx.lineWidth = 10; ctx.strokeStyle = "rgba(24,16,48,0.9)";
  ctx.strokeText(title, 640, 330);
  ctx.fillStyle = color;
  ctx.fillText(title, 640, 330);
  ctx.font = "800 27px Trebuchet MS, sans-serif";
  ctx.fillStyle = "#ffffff";
  ctx.fillText(subtitle, 640, 392);
}

export function drawControlsHint(ctx, text) {
  panel(ctx, 18, 626, 452, 30, 10, "rgba(24,16,48,0.80)");
  ctx.fillStyle = "#ffe8d6"; ctx.font = "700 14.5px Trebuchet MS, sans-serif";
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText(text, 32, 642);
}

export function drawConfetti(ctx, particles) {
  for (const p of particles) {
    ctx.save();
    ctx.translate(p.x, p.y); ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    ctx.restore();
  }
}

export function drawShootoutPanel(ctx, state) {
  const x = 390, y = 452, w = 500, h = 128;
  panel(ctx, x, y, w, h, 16, "rgba(24,16,48,0.94)");
  ctx.strokeStyle = "#ffd23f"; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.stroke();
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffd23f"; ctx.font = "900 24px Trebuchet MS, sans-serif";
  ctx.fillText("PENALTY SHOOTOUT", 640, y + 28);
  state.shootout.forEach((teamKicks, team) => {
    const ry = y + 62 + team * 38;
    ctx.fillStyle = team === 0 ? "#7bf1d3" : "#ff8fa3";
    ctx.font = "900 17px Trebuchet MS, sans-serif"; ctx.textAlign = "right";
    ctx.fillText(TEAMS[team].short, x + 108, ry);
    for (let i = 0; i < 5; i++) {
      const cx = x + 150 + i * 58;
      ctx.beginPath(); ctx.arc(cx, ry, 17, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.14)"; ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.6)"; ctx.lineWidth = 2; ctx.stroke();
      const result = teamKicks[i];
      if (result === "goal") {
        ctx.fillStyle = "#2ee66b"; ctx.font = "900 19px Trebuchet MS, sans-serif";
        ctx.textAlign = "center"; ctx.fillText("✓", cx, ry + 1);
      } else if (result === "miss") {
        ctx.fillStyle = "#e63946"; ctx.font = "900 19px Trebuchet MS, sans-serif";
        ctx.textAlign = "center"; ctx.fillText("✗", cx, ry + 1);
      }
    }
  });
}
