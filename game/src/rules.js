// rules.js — goals, out-of-bounds restarts, wind shifts, clock, full-time.
function updateRules(dt) {
  tickBanner(dt);
  if (S.phase === "goal") {
    S.phaseT -= dt;
    if (S.phaseT <= 0) {
      if (S.clock >= MATCH_SECONDS) return fullTime();
      resetPositions(1 - S.lastScorer);
    }
    return;
  }
  if (S.phase !== "play") return;

  S.clock += dt;
  if (S.owner) S.stats.possession[S.owner.team] += dt;

  // The sea breeze veers every ~16 seconds; flags and the gust meter show it.
  S.wind.timer -= dt;
  if (S.wind.timer <= 0) {
    S.wind.timer = rand(13, 20);
    const a = rand(0, Math.PI * 2);
    S.wind.x = Math.cos(a);
    S.wind.y = Math.sin(a) * 0.7;
    S.wind.gust = rand(0.25, 1.0);
  }

  const b = S.ball;
  const inMouth = Math.abs(b.y - goalCenterY()) < GOAL_H / 2 && b.z < 52;
  if (b.x < PITCH.x - 8 && inMouth) return goalScored(1);
  if (b.x > PITCH.x + PITCH.w + 8 && inMouth) return goalScored(0);
  if (S.clock >= MATCH_SECONDS) return fullTime();

  // Out of bounds: beach rules — ball is rolled back in to the other team.
  if (!S.owner && (b.x < PITCH.x - 34 || b.x > PITCH.x + PITCH.w + 34 ||
                   b.y < PITCH.y - 26 || b.y > PITCH.y + PITCH.h + 30)) {
    const team = b.x < pitchX(0.5) ? 1 : 0;
    const taker = nearestTeammate(team, clamp(b.x, PITCH.x + 30, PITCH.x + PITCH.w - 30),
                                  clamp(b.y, PITCH.y + 30, PITCH.y + PITCH.h - 30), true);
    b.x = clamp(b.x, PITCH.x + 36, PITCH.x + PITCH.w - 36);
    b.y = clamp(b.y, PITCH.y + 36, PITCH.y + PITCH.h - 36);
    b.vx = b.vy = b.vz = 0; b.z = 0;
    taker.x = b.x; taker.y = b.y;
    S.owner = taker;
    if (team === 0) S.active = taker;
    S.banner = "BALL BACK IN"; S.bannerSub = TEAMS[team].name + " to restart";
    setTimeoutBanner(0.9);
  }
}

function goalScored(team) {
  S.score[team]++;
  S.stats.onTarget[team]++;
  S.lastScorer = team;
  S.phase = "goal";
  S.phaseT = 2.6;
  S.banner = "GOAL!";
  S.bannerSub = TEAMS[team].name + "  " + S.score[0] + " – " + S.score[1] + "  " + TEAMS[1 - team].name;
  for (const p of S.players) if (p.team === team) p.celebrate = 2.6;
  spawnConfetti(S.ball.x, S.ball.y, 90);
  crowdExcite(2.6);
  playGoal();
}

function fullTime() {
  S.phase = "fulltime";
  S.banner = "";
  playWhistle(3);
  crowdExcite(3);
}
