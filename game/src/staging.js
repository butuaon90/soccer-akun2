// Deterministic screenshot staging (?shot=cover|goal|press|end): real match state
// posed at the game's best moments so renders show the full 9v9 beach final.
import { PITCH } from "./config.js";
import { spawnConfetti } from "./engine.js";

function place(state, team, number, x, y, pose) {
  const player = state.players.find((p) => p.team === team && p.number === number);
  if (!player) return null;
  player.x = x; player.y = y;
  player.speedNow = pose === "still" ? 0 : 190;
  player.pose = pose === "still" ? "run" : (pose || "run");
  player.poseTimer = 99;
  player.facing = team === 0 ? 1 : -1;
  return player;
}

function setScoreboard(state, score, clock, label, stats) {
  state.score = score; state.clock = clock; state.phaseLabel = label;
  state.stats = stats; state.gust = 16; state.excitement = 0.85;
}

const STATS_LATE = { shots: [11, 9], onTarget: [6, 5], passes: [214, 187], possession: [54, 46], saves: [4, 5] };

export function stageShot(state, shot) {
  if (shot === "cover") stageCover(state);
  else if (shot === "goal") stageGoal(state);
  else if (shot === "press") stagePress(state);
  else if (shot === "end") stageEnd(state);
  state.players.forEach((p) => { p.controlled = false; });
  const hero = state.players.find((p) => p.team === 0 && p.number === 9);
  if (hero && shot !== "end") { hero.controlled = true; state.controlledPlayer = hero; }
}

function stageCover(state) {
  // 78th minute, 2-1: No.9 bicycle-kicks a swerving shot past the diving keeper.
  setScoreboard(state, [2, 1], 78.4, "2ND HALF · LANTERNS LIT", STATS_LATE);
  state.phase = "play";
  place(state, 0, 1, 168, 392); place(state, 0, 3, 300, 252); place(state, 0, 4, 352, 420);
  place(state, 0, 5, 430, 300); place(state, 0, 2, 408, 540); place(state, 0, 8, 560, 330);
  place(state, 0, 6, 610, 486); place(state, 0, 11, 760, 238);
  const hero = place(state, 0, 9, 940, 488, "bicycle");
  hero.facing = 1; hero.speedNow = 0; hero.renderScale = 1.5;
  place(state, 1, 3, 812, 300); place(state, 1, 4, 1014, 514); place(state, 1, 5, 1046, 286);
  place(state, 1, 2, 850, 568); place(state, 1, 8, 700, 430); place(state, 1, 6, 640, 262);
  place(state, 1, 11, 520, 520); place(state, 1, 9, 470, 386);
  // keeper fully horizontal in FRONT of the goal line, gloves reaching up-left
  const keeper = place(state, 1, 1, 1126, 398, "dive");
  keeper.facing = 1; keeper.renderScale = 1.18;
  // big ball mid-flight; thick dotted arc: boot -> over keeper -> top corner
  state.ball = {
    x: 1028, y: 352, vx: 620, vy: -70, z: 42, vz: 120, spin: 2.4, owner: null, lastTouch: 0,
    renderScale: 2.15, heroShot: true,
    trail: [
      { x: 902, y: 448, z: 42 }, { x: 932, y: 420, z: 42 }, { x: 962, y: 396, z: 42 },
      { x: 992, y: 376, z: 42 }, { x: 1028, y: 352, z: 42 }, { x: 1062, y: 346, z: 42 },
      { x: 1094, y: 350, z: 42 }, { x: 1122, y: 364, z: 42 }, { x: 1146, y: 384, z: 42 },
    ],
  };
  state.message = "BICYCLE KICK!";
}

function stageGoal(state) {
  setScoreboard(state, [3, 1], 84.2, "2ND HALF · LANTERNS LIT",
    { shots: [13, 9], onTarget: [8, 5], passes: [238, 196], possession: [55, 45], saves: [4, 5] });
  state.phase = "goal";
  state.banner = { title: "GOAL!", subtitle: "SHOREBREAK 3–1 · the terrace erupts at sunset", color: "#7bf1d3" };
  state.excitement = 1;
  spawnConfetti(state);
  place(state, 0, 1, 180, 394, "still"); place(state, 0, 3, 320, 268); place(state, 0, 4, 390, 448);
  place(state, 0, 5, 500, 312); place(state, 0, 2, 470, 548); place(state, 0, 8, 650, 360);
  place(state, 0, 6, 700, 500); place(state, 0, 11, 842, 262);
  const hero = place(state, 0, 9, 986, 430, "kick");
  hero.facing = 1;
  place(state, 1, 3, 880, 330); place(state, 1, 4, 1040, 512); place(state, 1, 5, 1066, 296);
  place(state, 1, 2, 930, 556); place(state, 1, 8, 740, 452); place(state, 1, 6, 680, 272);
  place(state, 1, 11, 560, 528); place(state, 1, 9, 520, 398, "still");
  const keeper = place(state, 1, 1, 1146, 448, "dive");
  keeper.facing = -1;
  state.ball = { x: 1186, y: 372, vx: 0, vy: 0, z: 30, vz: 0, spin: 1.2, owner: null, lastTouch: 0, trail: [] };
}

function stagePress(state) {
  // Pressing trap + through-ball lane, offside line glowing, stamina on show.
  setScoreboard(state, [1, 1], 57.1, "2ND HALF · LANTERNS LIT",
    { shots: [8, 7], onTarget: [4, 4], passes: [164, 151], possession: [52, 48], saves: [3, 3] });
  state.phase = "play";
  place(state, 0, 1, 176, 390); place(state, 0, 3, 330, 240); place(state, 0, 4, 380, 430);
  place(state, 0, 5, 520, 300); place(state, 0, 2, 500, 552); place(state, 0, 8, 676, 392);
  place(state, 0, 6, 724, 512); place(state, 0, 11, 884, 226);
  const hero = place(state, 0, 9, 742, 404);
  hero.stamina = 0.72;
  place(state, 1, 3, 946, 282); place(state, 1, 4, 1010, 470); place(state, 1, 5, 1024, 322);
  place(state, 1, 2, 918, 540); place(state, 1, 8, 796, 452); place(state, 1, 6, 806, 338);
  place(state, 1, 11, 612, 540); place(state, 1, 9, 566, 372);
  place(state, 1, 1, 1118, 394);
  state.ball = {
    x: 772, y: 410, vx: 430, vy: -26, z: 6, vz: 0, spin: 3.1, owner: null, lastTouch: 0,
    trail: [{ x: 724, y: 414, z: 2 }, { x: 748, y: 412, z: 4 }, { x: 772, y: 410, z: 6 }],
  };
  state.message = "THROUGH BALL · OFFSIDE LINE LIVE";
  state.charge = 0.55;
}

function stageEnd(state) {
  setScoreboard(state, [2, 2], 90, "PENALTY SHOOTOUT",
    { shots: [14, 12], onTarget: [8, 7], passes: [261, 233], possession: [53, 47], saves: [5, 6] });
  state.phase = "shootout";
  state.shootout = [["goal", "goal", "miss", "goal"], ["goal", "miss", "goal"]];
  state.excitement = 0.95;
  spawnConfetti(state);
  place(state, 0, 1, 196, 394, "still"); place(state, 0, 3, 360, 286, "still");
  place(state, 0, 4, 420, 452, "still"); place(state, 0, 5, 540, 330, "still");
  place(state, 0, 2, 520, 540, "still"); place(state, 0, 8, 640, 300, "still");
  place(state, 0, 6, 660, 500, "still"); place(state, 0, 11, 800, 262);
  const taker = place(state, 0, 9, 1058, 412, "kick");
  taker.facing = 1;
  place(state, 1, 3, 880, 320, "still"); place(state, 1, 4, 960, 500, "still");
  place(state, 1, 5, 980, 300, "still"); place(state, 1, 2, 900, 552, "still");
  place(state, 1, 8, 740, 440, "still"); place(state, 1, 6, 720, 286, "still");
  place(state, 1, 11, 600, 524, "still"); place(state, 1, 9, 560, 392, "still");
  const keeper = place(state, 1, 1, 1140, 362, "dive");
  keeper.facing = -1;
  state.ball = {
    x: 1122, y: 348, vx: 540, vy: -60, z: 38, vz: 60, spin: 2.0, owner: null, lastTouch: 0,
    trail: [{ x: 1076, y: 398, z: 8 }, { x: 1098, y: 374, z: 24 }, { x: 1122, y: 348, z: 38 }],
  };
  state.banner = { title: "FULL TIME 2–2", subtitle: "Shootout under the lanterns decides the cup", color: "#ffd23f" };
}

export function isStagedShot() {
  const shot = new URLSearchParams(window.location.search).get("shot");
  return ["cover", "goal", "press", "end"].includes(shot) ? shot : null;
}
export { PITCH };
