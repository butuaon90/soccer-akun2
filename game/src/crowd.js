// crowd.js — beach crowd on towels with flags; they leap when a goal goes in.
const CROWD = [];
let crowdExcitement = 0;
function buildCrowd() {
  const r = makeRng(777);
  const towelCols = ["#ff6b81", "#00b8a9", "#ffd32a", "#8b3dff", "#ff9f43", "#54a0ff"];
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 26; i++) {
      CROWD.push({
        x: 34 + i * 48 + r() * 14, y: 638 + row * 28,
        towel: towelCols[Math.floor(r() * towelCols.length)],
        skin: SKIN[Math.floor(r() * SKIN.length)],
        shirt: towelCols[Math.floor(r() * towelCols.length)],
        phase: r() * 6.28, flag: r() < 0.3, flagTeam: r() < 0.55 ? 0 : 1
      });
    }
  }
}
function crowdExcite(seconds) { crowdExcitement = Math.max(crowdExcitement, seconds); }
function updateCrowd(dt) { crowdExcitement = Math.max(0, crowdExcitement - dt); }

function drawCrowd(ctx) {
  const jump = crowdExcitement > 0 ? 1 : 0.25;
  for (const c of CROWD) {
    const bob = Math.abs(Math.sin(S.time * (crowdExcitement > 0 ? 9 : 2.2) + c.phase)) * 7 * jump;
    // Striped beach towel.
    ctx.fillStyle = c.towel;
    roundRect(ctx, c.x - 17, c.y + 8, 34, 15, 4); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.75)";
    ctx.fillRect(c.x - 17, c.y + 13, 34, 3);
    // Body, head, waving arms.
    ctx.fillStyle = c.shirt;
    roundRect(ctx, c.x - 7, c.y - 6 - bob, 14, 16, 5); ctx.fill();
    ctx.fillStyle = c.skin;
    ctx.beginPath(); ctx.arc(c.x, c.y - 13 - bob, 6.5, 0, 6.29); ctx.fill();
    ctx.strokeStyle = c.skin; ctx.lineWidth = 3.4; ctx.lineCap = "round";
    const wave = Math.sin(S.time * 7 + c.phase) * 4;
    ctx.beginPath();
    ctx.moveTo(c.x - 6, c.y - 2 - bob); ctx.lineTo(c.x - 12, c.y - 13 - bob + wave);
    ctx.moveTo(c.x + 6, c.y - 2 - bob); ctx.lineTo(c.x + 12, c.y - 13 - bob - wave);
    ctx.stroke();
    if (c.flag) {
      // Little team flag fluttering in the sea breeze.
      const fx = c.x + 14, fy = c.y - 34 - bob;
      ctx.strokeStyle = "#7a4a21"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(fx, c.y + 10); ctx.lineTo(fx, fy); ctx.stroke();
      const flutter = Math.sin(S.time * 10 + c.phase) * 3 + S.wind.x * 5;
      ctx.fillStyle = TEAMS[c.flagTeam].kit;
      ctx.beginPath();
      ctx.moveTo(fx, fy); ctx.lineTo(fx + 17 + flutter, fy + 4); ctx.lineTo(fx, fy + 10);
      ctx.closePath(); ctx.fill();
    }
  }
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
