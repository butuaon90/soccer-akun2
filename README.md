# Sunset Shores 9v9 — Golden-Hour Beach Soccer

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/butuaon90/soccer-akun2/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/butuaon90/soccer-akun2/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

A complete 9v9 soccer game on a sand pitch at golden hour: articulated players
with numbered kits and long sunset shadows, a glowing offside line, dugout
substitutes, lantern strings over the terrace, sea-gust swerve, diving keepers,
bicycle kicks and a penalty shootout under the lanterns if the final is level.

Shorebreak (teal) vs Coral Cove (coral) — original teams, art and procedural
WebAudio sound. No network, no build step: open `game/index.html` in desktop
Chrome and play.

## Controls

- **WASD / arrows** — move the highlighted player
- **J** — pass · **K** — through ball into space
- **Hold SPACE / L** — charge a rising shot, release to strike (mouse aims)
- **SHIFT** — sprint (drains stamina) · **Q** — switch player when defending
- **Mouse click** — pass toward the cursor
- **P** — pause · **R** — restart the match

Pressing wins the ball back, stamina rewards shaping a move instead of chasing,
the sea gust bends long shots, and offside is enforced on every pass. Strike an
airborne ball and your striker throws a bicycle kick. The clock runs to full
time; a draw goes to a five-kick penalty shootout under the lanterns, with the
dugout benches and the sand terrace reacting to every kick.

## Structure

- `game/src/config.js` — pitch geometry, kits, 9v9 formation, tuning
- `game/src/engine.js` — match logic: physics, AI, keepers, offside, shootout
- `game/src/pitch.js` — sunset sea, sand pitch, goals, crowd terrace, dugouts
- `game/src/players.js` — articulated 3/4 footballers, diving/bicycle poses, ball
- `game/src/hud.js` — scoreboard, match stats, gust meter, banners, shootout panel
- `game/src/input.js` — keyboard and mouse
- `game/src/audio.js` — procedural whistle, kicks, crowd and post ping
- `game/src/staging.js` — deterministic `?shot=cover|goal|press|end` scenes
- `game/src/main.js` — bootstrap, loop and render order
