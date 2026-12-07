# Sunset Shores 7v7 — Gust & Bicycle Beach Cup

[![make.fun bounty](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounties/best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/butuaon90/soccer-akun2/rank.svg)](https://make.fun/bounties/best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/butuaon90/soccer-akun2/reward.svg)](https://make.fun/bounties/best-soccer-game-20261207-1600)

A complete **7v7 beach soccer match** at sunset: fourteen expressive players
(including two diving keepers), a full sand pitch with two big netted goals,
a live scoreboard and match clock, and a full-time statistics screen.

## Features

- **7v7 formations** — keeper, two backs, two mids, two forwards per side,
  with formation shift, pressing, runs in behind and AI pass/shoot decisions.
- **Sea-gust swerve** — a visible gust meter, fluttering corner flags and
  palm fronds show the wind that bends rising shots in the air.
- **Bicycle kicks** — press K while a loose ball drops near you for an
  overhead kick; keepers answer with full-stretch diving saves.
- **Sand physics** — passes travel then grip in the sand, through balls run
  into space, charged shots rise, posts ping, tackles spill the ball loose.
- **Heat stamina** — sprinting drains the bar over your player; pressing
  non-stop leaves you walking.
- **Live match stats** — shots, on target, passes, possession and saves,
  on screen during play and in full at full time.
- Synthesized WebAudio: sea, crowd that rises for shots and erupts for
  goals, kicks, posts, saves and the referee's whistle. No audio files.

## Controls

| Input | Action |
| --- | --- |
| WASD / arrows | Move |
| Shift | Sprint (drains stamina) |
| J (hold = longer) | Pass |
| U | Through ball |
| K (hold = higher) | Rising shot — K under a dropping ball = bicycle kick |
| Space | Press / tackle |
| Q | Switch player |
| Mouse click | Pass to that spot on the sand |
| Right mouse (hold) | Charged shot |
| R | Rematch after full time |

## Running

Static files, no build step, no network: open `game/index.html` in Chrome,
or serve the folder with any static server. `main.ts` hands the game in by
copying `game/` and `screenshots/` to the output directory and writing
`dossier.json` with the kit's `buildDossier`.
