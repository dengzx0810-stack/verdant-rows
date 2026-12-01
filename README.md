# verdant-rows

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/dengzx0810-stack/verdant-rows/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/dengzx0810-stack/verdant-rows/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**Verdant Rows** is an offline HTML5 Canvas gardening game built with vanilla ES modules and procedural WebAudio (no libraries, no external assets, no network requests).

Tend four raised timber beds (32 plots) across four 28-day seasons—Spring, Summer, Autumn, and Winter—managing persistent soil moisture and fertility, weather forecasts, daily market price drift, and seasonal village orders. Grow five distinct crops (Dawn Radish, Ember Carrot, Sun Wheat, Berry Vine, and Moon Melon), each rendered across five recognizable growth stages.

## Controls

- **WASD / Arrow keys** or **Click a plot**: Walk the gardener and tend plots
- **1–4** or **Toolbar**: Select **Plant**, **Water**, **Harvest**, or **Clear / Compost**
- **Space / E**: Use active tool on the nearby or hovered plot
- **Q / Tab** or click a row in the **Seeds** panel: Choose seed variety
- **Enter** or **End Day**: Advance to the next morning
- **H**: Almanac & Help · **P / Esc**: Pause · **M**: Mute audio

## How to Run

### Play locally

Serve `game/` with any static HTTP server, for example:

```bash
python3 -m http.server 8080 --directory game
```

Then open `http://localhost:8080` in desktop Chrome.

### Build the competition dossier

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `game/` and `screenshots/` into `out/` and writes a deterministic `out/dossier.json`.
