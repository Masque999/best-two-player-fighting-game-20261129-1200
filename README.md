[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Masque999/best-two-player-fighting-game-20261129-1200/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Masque999/best-two-player-fighting-game-20261129-1200/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

# Ember Clash — Two-Player Fighting Game

A complete two-player fighting game for one keyboard: Ember the Cinder Fox
vs Brine the Tide Knight, on a sunset cliff arena. Best of 3 rounds, 60-second
timer, health bars, meter, five distinct moves per fighter plus a meter-cost
surge attack, blocking (high/low matters), jumps, air kicks, hitstop, hit
sparks, screen shake and a KO finish.

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static
server). No network, no build step, no assets to download — every sound is
synthesized with WebAudio.

- **Player 1** — A/D move · W jump · S block · F jab · G cross · H sweep ·
  T uppercut · R surge (costs 50 meter)
- **Player 2** — ←/→ move · ↑ jump · ↓ block · , jab · . cross · / sweep ·
  L uppercut · ; surge (costs 50 meter)

Jab is fast and short, cross reaches further, sweep is low and long (crouch
to block it), uppercut beats jumps, surge dashes through with heavy damage.
First to 2 rounds takes the match.

## Layout

- `game/index.html` — the page, loads `src/main.js` as a module
- `game/src/config.js` — tuning, fighters, moves, controls
- `game/src/rng.js` — seeded random numbers (deterministic matches)
- `game/src/input.js` — keyboard intents with an input buffer
- `game/src/fighters.js` — fighter state machine and moves
- `game/src/engine.js` — fixed-step fight, rounds, timer, hits, particles
- `game/src/audio.js` — synthesized WebAudio sounds and music
- `game/src/render.js` — canvas stage, fighters, HUD, sparks, banners
- `game/src/shots.js` — deterministic screenshot poses (`?shot=…`)
- `game/src/main.js` — bootstrap and game loop
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with the kit's `buildDossier`
- `screenshots/` — four real renders of the game in a browser

## License

MIT — see `LICENSE`.
