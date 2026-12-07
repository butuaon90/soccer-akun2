// shots.js — deterministic staged moments for screenshots (?shot=cover|goal|bicycle|end).
// Poses are set on the real match state and rendered by the real renderer.
function place(team, num, x, y, face, speed) {
  const p = S.players.find(q => q.team === team && q.num === num);
  p.x = x; p.y = y; p.face = face;
  p.speedNow = speed || 0;
  p.runPhase = (num * 1.37 + team * 2.1) % 6.28;
  return p;
}
function stageCommon() {
  rng = makeRng(20261208);
  newMatch();
  S.score = [2, 1];
  S.clock = MATCH_SECONDS * (78.4 / 90);          // 78:24, late and tense
  S.stats = { shots: [7, 5], onTarget: [4, 3], passes: [38, 31],
              possession: [58, 42], saves: [2, 3] };
  S.wind = { x: 0.85, y: 0.35, gust: 0.8, timer: 99 };
  S.time = 12.35;
  // Both full 7v7 teams spread across the whole pitch.
  place(0, 1, 128, 394, 1, 0);
  place(0, 4, 300, 268, 1, 150);
  place(0, 5, 312, 512, 1, 130);
  place(0, 8, 512, 322, 1, 190);
  place(0, 10, 540, 492, 1, 170);
  place(0, 11, 742, 262, 1, 230);
  const carrier = place(0, 9, 806, 438, 1, 265);
  place(1, 1, 1148, 388, -1, 60);
  place(1, 4, 962, 282, -1, 180);
  place(1, 5, 976, 512, -1, 160);
  place(1, 8, 700, 392, -1, 240);
  place(1, 10, 664, 540, -1, 150);
  place(1, 9, 452, 408, -1, 210);
  place(1, 11, 392, 214, -1, 140);
  S.owner = carrier;
  S.active = carrier;
  carrier.stamina = 0.72;
  S.ball.x = 838; S.ball.y = 456; S.ball.z = 0; S.ball.spin = 2.2;
  S.trail = [];
  for (let i = 0; i < 9; i++)
    S.trail.push({ x: 838 - i * 17, y: 456 - i * 3, life: 0.26 - i * 0.026 });
  spawnSand(790, 470, 10, 80);
  return carrier;
}
function stageShot(name) {
  S.shotMode = name;
  if (name === "cover") {
    // Action moment, not a posed lineup: No.9 has just struck a rising shot,
    // the big ball arcs on a thick orange trail toward the top corner and the
    // Coral keeper is at full stretch, fingertips short of it. Every cover
    // element from stageCommon stays: 14 players, both goals, scoreboard
    // 2-1 at 78:24, stats panel and the gust meter.
    const shooter = stageCommon();
    shooter.speedNow = 0;
    shooter.kickAnim = 0.16;              // peak leg extension: follow-through
    S.owner = null; S.active = shooter;
    const keeper = place(1, 1, 1152, 398, -1, 0);
    keeper.dive = 0.65; keeper.diveDir = 1;   // full stretch toward the ball
    S.ball.x = 1062; S.ball.y = 456; S.ball.z = 118; S.ball.spin = 4.5;
    S.trail = [];
    for (let i = 0; i < 14; i++) {
      const t = i / 13;
      S.trail.push({ x: 1062 - 217 * t, y: 338 + 112 * Math.pow(t, 1.35),
                     life: 0.28 - i * 0.016 });
    }
    spawnSand(838, 466, 16, 120);
    return;
  }
  if (name === "goal") {
    const scorer = stageCommon();
    S.score = [3, 1];
    S.clock = MATCH_SECONDS * (84.2 / 90);
    S.stats.shots = [8, 5]; S.stats.onTarget = [5, 3];
    place(0, 9, 1052, 452, 1, 0).celebrate = 2;
    place(0, 11, 968, 330, 1, 0).celebrate = 2;
    place(0, 10, 880, 512, 1, 0).celebrate = 2;
    const keeper = place(1, 1, 1128, 330, -1, 0);
    keeper.dive = 0.55; keeper.diveDir = -1;
    S.owner = null; S.active = scorer;
    S.ball.x = 1216; S.ball.y = 428; S.ball.z = 22; S.ball.spin = 4;
    S.trail = [];
    for (let i = 0; i < 10; i++)
      S.trail.push({ x: 1216 - i * 20, y: 428 - i * 6, life: 0.26 - i * 0.024 });
    S.phase = "goal"; S.phaseT = 2.4; S.lastScorer = 0;
    S.banner = "GOAL!"; S.bannerSub = "SUNSET 3 – 1 CORAL · bicycle-kick finish";
    for (const p of S.players) if (p.team === 0) p.celebrate = 2;
    spawnConfetti(1050, 380, 110);
    crowdExcite(2.4);
    return;
  }
  if (name === "bicycle") {
    stageCommon();
    const acrobat = place(0, 11, 952, 402, 1, 0);
    acrobat.bicycle = 0.62;
    place(0, 9, 806, 486, 1, 190);
    const keeper = place(1, 1, 1140, 342, -1, 0);
    keeper.dive = 0.6; keeper.diveDir = -1;
    place(1, 4, 1018, 500, -1, 220);
    S.owner = null; S.active = acrobat;
    S.ball.x = 1036; S.ball.y = 356; S.ball.z = 66; S.ball.spin = 5.1;
    S.trail = [];
    for (let i = 0; i < 11; i++)
      S.trail.push({ x: 1036 - i * 19, y: 292 + i * 7, life: 0.27 - i * 0.023 });
    S.banner = "BICYCLE KICK!"; S.bannerSub = "overhead in the gust — keeper at full stretch";
    spawnSand(952, 448, 20, 130);
    crowdExcite(1.6);
    return;
  }
  if (name === "end") {
    stageCommon();
    S.score = [3, 2];
    S.clock = MATCH_SECONDS;
    S.stats = { shots: [11, 9], onTarget: [7, 6], passes: [54, 47],
                possession: [56, 44], saves: [4, 4] };
    S.phase = "fulltime";
    S.banner = "";
    for (const p of S.players) if (p.team === 0) p.celebrate = 2;
    spawnConfetti(640, 300, 80);
    crowdExcite(3);
  }
}
