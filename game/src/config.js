// config.js — pitch geometry, kit colours, match tuning for Sunset Shores 7v7.
const VIEW_W = 1280;
const VIEW_H = 720;

// The whole sand pitch fits one screen: both goals, both teams, always visible.
const PITCH = { x: 86, y: 168, w: 1108, h: 452 };
const GOAL_H = 150;          // goal mouth height on screen (big, readable)
const GOAL_DEPTH = 46;
const MATCH_SECONDS = 150;   // real seconds for a full 90-minute match clock
const TEAM_SIZE = 7;         // 7v7: keeper + 2 backs + 2 mids + 2 forwards

const TEAMS = [
  { name: "SUNSET", short: "SUN", kit: "#00b8a9", kitDark: "#007f74", trim: "#fff7e0",
    shorts: "#ffffff", keeper: "#8b3dff", attacksRight: true },
  { name: "CORAL", short: "COR", kit: "#ff4757", kitDark: "#c81e3a", trim: "#ffe9ec",
    shorts: "#14213d", keeper: "#ffd32a", attacksRight: false }
];

// Formation homes as fractions of the pitch for the team attacking right.
// The other team mirrors x. Roles drive AI behaviour and cover readability.
const FORMATION = [
  { role: "keeper",  num: 1,  fx: 0.035, fy: 0.50 },
  { role: "back",    num: 4,  fx: 0.20,  fy: 0.26 },
  { role: "back",    num: 5,  fx: 0.20,  fy: 0.74 },
  { role: "mid",     num: 8,  fx: 0.40,  fy: 0.34 },
  { role: "mid",     num: 10, fx: 0.44,  fy: 0.66 },
  { role: "forward", num: 9,  fx: 0.62,  fy: 0.42 },
  { role: "forward", num: 11, fx: 0.66,  fy: 0.64 }
];

const TUNING = {
  playerSpeed: 215,        // px/s jogging on sand
  sprintSpeed: 320,
  aiSpeed: 198,
  sandFriction: 1.55,      // ball decel factor: passes travel, then grip in sand
  passSpeed: 560,
  throughSpeed: 640,
  shotSpeed: 880,
  gravity: 1500,           // ball height (z) gravity for rising shots
  windMax: 150,            // px/s sideways push on airborne balls at full gust
  staminaDrain: 0.30,      // per second of sprinting in the heat
  staminaRegen: 0.16,
  tackleRange: 46,
  keeperReach: 74
};
