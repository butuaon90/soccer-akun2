// world.js — match state: players, ball, score, clock, wind, statistics, phase.
const SKIN = ["#8d5524", "#c68642", "#e0ac69", "#f1c27d", "#6b3f1d", "#a9744f"];
const HAIR = ["#1b1b1b", "#3b2314", "#6b4423", "#d9a441", "#111111", "#7a2e1d", "#e8e3d8"];

const S = {
  phase: "play",           // play | goal | fulltime | kickoff
  phaseT: 0,
  time: 0,                 // animation clock
  clock: 0,                // match seconds elapsed (of MATCH_SECONDS)
  score: [0, 0],
  players: [],
  ball: null,
  active: null,            // human-controlled player (team 0)
  owner: null,             // player in possession, or null for a loose ball
  wind: { x: 0.6, y: -0.3, gust: 0.6, timer: 14 },
  stats: { shots: [0, 0], onTarget: [0, 0], passes: [0, 0], possession: [0, 0], saves: [0, 0] },
  banner: "", bannerSub: "",
  lastScorer: -1,
  shotMode: null,          // staged screenshot name, when set the sim is frozen
  particles: [],
  trail: []
};

function pitchX(fx) { return PITCH.x + fx * PITCH.w; }
function pitchY(fy) { return PITCH.y + fy * PITCH.h; }
function goalCenterY() { return PITCH.y + PITCH.h / 2; }
function goalX(team) { return team === 0 ? PITCH.x : PITCH.x + PITCH.w; } // goal a team defends
function attackGoalX(team) { return team === 0 ? PITCH.x + PITCH.w : PITCH.x; }

function makePlayer(team, slot, i) {
  const fx = team === 0 ? slot.fx : 1 - slot.fx;
  return {
    team, role: slot.role, num: slot.num, index: i,
    x: pitchX(fx), y: pitchY(slot.fy), homeX: pitchX(fx), homeY: pitchY(slot.fy),
    vx: 0, vy: 0, face: team === 0 ? 1 : -1,
    runPhase: rand(0, 6.28), speedNow: 0,
    skin: SKIN[(i + team * 3) % SKIN.length],
    hair: HAIR[(i * 2 + team) % HAIR.length],
    hairStyle: (i + team) % 4,          // 0 short, 1 bun, 2 mohawk, 3 cap of curls
    stamina: 1, cooldown: 0, dive: 0, diveDir: 0, kickAnim: 0,
    bicycle: 0, celebrate: 0, stumble: 0, aiTimer: rand(0, 0.4)
  };
}

function resetPositions(kickoffTeam) {
  S.players = [];
  for (let t = 0; t < 2; t++)
    FORMATION.forEach((slot, i) => S.players.push(makePlayer(t, slot, i)));
  S.ball = { x: pitchX(0.5), y: pitchY(0.5), z: 0, vx: 0, vy: 0, vz: 0, spin: 0, loose: 0 };
  S.trail = [];
  const taker = S.players.find(p => p.team === kickoffTeam && p.num === 9);
  taker.x = pitchX(0.5) + (kickoffTeam === 0 ? -26 : 26);
  taker.y = pitchY(0.5);
  S.owner = taker;
  S.active = nearestTeammate(0, S.ball.x, S.ball.y, true);
  S.phase = "play";
  S.phaseT = 0;
}

function newMatch() {
  S.score = [0, 0];
  S.clock = 0;
  S.stats = { shots: [0, 0], onTarget: [0, 0], passes: [0, 0], possession: [0, 0], saves: [0, 0] };
  S.wind = { x: 0.6, y: -0.3, gust: 0.6, timer: 14 };
  S.banner = "";
  resetPositions(0);
}

function nearestTeammate(team, x, y, skipKeeper) {
  let best = null, bd = 1e9;
  for (const p of S.players) {
    if (p.team !== team || (skipKeeper && p.role === "keeper")) continue;
    const d = dist(p.x, p.y, x, y);
    if (d < bd) { bd = d; best = p; }
  }
  return best;
}

function clockText() {
  const totalMin = Math.min(90, Math.floor(S.clock / MATCH_SECONDS * 90));
  const sec = Math.floor((S.clock / MATCH_SECONDS * 90 - totalMin) * 60);
  return String(totalMin).padStart(2, "0") + ":" + String(sec).padStart(2, "0");
}

function spawnSand(x, y, n, spread) {
  for (let i = 0; i < n; i++) {
    S.particles.push({
      x, y, vx: rand(-spread, spread), vy: rand(-spread * 0.7, 10),
      life: rand(0.35, 0.8), size: rand(2, 5),
      colour: rng() < 0.5 ? "#f6d68a" : "#e8b96a"
    });
  }
}
function spawnConfetti(x, y, n) {
  const cols = ["#00b8a9", "#ff4757", "#ffd32a", "#ffffff", "#8b3dff"];
  for (let i = 0; i < n; i++) {
    S.particles.push({
      x: x + rand(-160, 160), y: y + rand(-40, 10),
      vx: rand(-90, 90), vy: rand(-190, -40),
      life: rand(0.9, 1.8), size: rand(3, 6), colour: cols[i % cols.length], confetti: true
    });
  }
}
