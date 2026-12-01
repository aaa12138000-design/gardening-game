# gardening-game

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/aaa12138000-design/gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/aaa12138000-design/gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Sprout Hollow is a cozy gardening game: plant seeds in raised beds, water the soil, shoo aphids, and harvest crops before the season turns. Each crop keeps its own schedule — radishes are quick, pumpkins are grand — and the season's favourite grows a night sooner and sells for half as much again. Water carries between days, so a good watering today is tomorrow's growth.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step, no network: the game is plain static files under `game/`.

## How to play

- Click a seed card (or press 1–4), then click a bed to plant. Seeds cost coins.
- Pick the watering can (or press 5) and click a bed to soak its soil. Crops only grow on watered nights.
- Click a ripe crop to harvest it for coins. Click aphids to shoo them away.
- Press Space (or the End Day button) to end the day. Earn 50 coins in a season to meet the season goal.
- `?shot=title|planting|growing|harvest&seed=N` stages a deterministic scene for screenshots.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
