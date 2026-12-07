// ai.js — formation shift, pressing, keeper positioning, AI pass/shoot choices.
function updateAI(dt) {
  const ballTeam = S.owner ? S.owner.team : -1;
  for (const p of S.players) {
    if (p === S.active || p.stumble > 0 || S.phase !== "play") continue;
    if (p.role === "keeper") { updateKeeper(p, dt); continue; }
    if (S.owner === p) { aiCarrier(p, dt); continue; }
    // Formation slides toward the ball; forwards stay high to stretch play.
    const shiftX = (S.ball.x - pitchX(0.5)) * (p.role === "forward" ? 0.16 : 0.30);
    const shiftY = (S.ball.y - pitchY(0.5)) * 0.22;
    let tx = p.homeX + shiftX, ty = p.homeY + shiftY;
    const iAmNearest = nearestTeammate(p.team, S.ball.x, S.ball.y, true) === p;
    if (!S.owner && iAmNearest) { tx = S.ball.x; ty = S.ball.y; }        // chase loose ball
    else if (ballTeam !== p.team && iAmNearest) { tx = S.ball.x; ty = S.ball.y; } // press carrier
    else if (ballTeam === p.team && p.role === "forward") {
      tx += (p.team === 0 ? 90 : -90);                                   // run in behind
    }
    const speed = (ballTeam !== p.team && iAmNearest) ? TUNING.aiSpeed + 34 : TUNING.aiSpeed;
    movePlayer(p, tx, ty, speed, dt);
    clampToPitch(p, 20);
  }
  // Keeper with the ball rolls it out to a back.
  if (S.owner && S.owner.role === "keeper" && S.owner.cooldown <= 0) {
    const keeper = S.owner;
    const backs = S.players.filter(q => q.team === keeper.team && q.role === "back");
    const target = backs[Math.floor(rng() * backs.length)];
    S.stats.passes[keeper.team]++;
    kickBall(keeper, target.x, target.y, TUNING.passSpeed * 0.9, 60);
  }
}

function updateKeeper(p, dt) {
  const gx = goalX(p.team) + (p.team === 0 ? 34 : -34);
  // Track the ball's line, step out when it gets close, dive is in ball.js.
  const threat = clamp(1 - Math.abs(S.ball.x - goalX(p.team)) / 460, 0, 1);
  const tx = gx + (p.team === 0 ? threat * 52 : -threat * 52);
  const ty = clamp(goalCenterY() + (S.ball.y - goalCenterY()) * 0.62,
                   goalCenterY() - GOAL_H / 2 + 16, goalCenterY() + GOAL_H / 2 - 16);
  if (p.dive <= 0) movePlayer(p, tx, ty, TUNING.aiSpeed + 60, dt);
  p.face = p.team === 0 ? 1 : -1;
}

function aiCarrier(p, dt) {
  const dir = p.team === 0 ? 1 : -1;
  const goalDist = Math.abs(attackGoalX(p.team) - p.x);
  p.aiTimer -= dt;
  // Nearest opponent closing in? Lay it off before the press arrives.
  let nearestOpp = 1e9;
  for (const q of S.players) if (q.team !== p.team && q.role !== "keeper")
    nearestOpp = Math.min(nearestOpp, dist(p.x, p.y, q.x, q.y));
  if (p.aiTimer <= 0) {
    p.aiTimer = rand(0.55, 1.15);
    if (goalDist < 330 && rng() < 0.72) {
      S.stats.shots[p.team]++;
      const aimY = goalCenterY() + rand(-58, 58);
      kickBall(p, attackGoalX(p.team) + dir * 24, aimY,
               TUNING.shotSpeed * rand(0.8, 1.0), rand(140, 420));
      playCrowdRise();
      return;
    }
    if (nearestOpp < 96 && rng() < 0.8) {
      const mates = S.players.filter(q => q.team === p.team && q !== p && q.role !== "keeper");
      mates.sort((a, b) => ((b.x - p.x) * dir) - ((a.x - p.x) * dir));
      const target = mates[Math.floor(rng() * Math.min(3, mates.length))];
      S.stats.passes[p.team]++;
      kickBall(p, target.x + dir * 40, target.y, TUNING.passSpeed, rng() < 0.25 ? 150 : 0);
      return;
    }
  }
  // Dribble toward goal, veering away from the nearest presser.
  let ty = goalCenterY() + Math.sin(S.time * 1.7 + p.index) * 70;
  movePlayer(p, p.x + dir * 80, ty, TUNING.aiSpeed + 18, dt);
  clampToPitch(p, 18);
}
