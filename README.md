# ChemiCombine

A chemistry-themed 2D merge ball game built with **Phaser 3 + TypeScript + Vite**.

Players drag atoms and molecules from a supply pipeline into a glass beaker. When enough hydrogen atoms (H) collide with an oxygen molecule (O2), a chemical reaction triggers and water molecules (H2O) are synthesized. Reach the target number of water molecules to clear the level!

![Prototype](prototype.png)

## Getting Started

```bash
# Install dependencies
npm install

# Start development server (localhost:3000)
npm run dev

# Production build
npm run build

# Preview production build
npm run preview
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Game Engine | Phaser 3 (with built-in Matter.js physics) |
| Language | TypeScript |
| Build Tool | Vite |
| Package Manager | npm |
| Cross-platform | Capacitor (planned) |

## How to Play

1. **Drag** atoms/molecules from the supply pipeline (top-right) to above the beaker
2. **Release** to drop them into the beaker with gravity
3. When **4 H atoms** collide with **1 O2 molecule**, a reaction triggers:
   ```
   2H2 + O2 -> 2H2O
   ```
4. Synthesize **10 water molecules** to win Level 1
5. Don't let the beaker overflow!

## Game Layout

```
+-----------------------------------------------------------+
| [Left Panel]       [Center Beaker]    [Supply Pipeline]   |
|                                                           |
| LEVEL GOAL:        +------------+     H  O-O  H          |
| 10 Water           |            |                         |
| Molecules          |  Atoms &   |                         |
|                    |  molecules |     +-----------+       |
| MATERIALS:         |  fall and  |     |  SKILLS   |       |
| H    O-O           |  collide   |     |  (empty)  |       |
|                    |  here      |     +-----------+       |
| ENVIRONMENT:       |            |                         |
| Combustion         +------------+                         |
| Oxidation                                                 |
+-----------------------------------------------------------+
```

## Project Structure

```
src/
  main.ts                       # Phaser game bootstrap
  config/
    gameConfig.ts                # Layout, physics, colors, sizes
  data/
    levels.ts                    # Level definitions & supply queue generator
  objects/
    Atom.ts                      # Abstract base class for physics objects
    HydrogenAtom.ts              # H atom (light blue, radius 20px)
    OxygenMolecule.ts            # O2 molecule (two dark blue balls + constraint)
    WaterMolecule.ts             # H2O molecule (V-shape, 104.5 deg bond angle)
  systems/
    ReactionSystem.ts            # Collision-based reaction detection & synthesis
    SupplyPipeline.ts            # Drag-and-drop molecule supply queue
    LevelManager.ts              # Level goal tracking
    ScoreManager.ts              # Score tracking
  scenes/
    BootScene.ts                 # Asset preloading & texture creation
    MenuScene.ts                 # Title screen
    GameScene.ts                 # Core gameplay scene (orchestrates everything)
    LevelCompleteScene.ts        # Victory screen
  ui/
    LevelGoalPanel.ts            # Left panel: goal display with H2O icon
    MaterialPanel.ts             # Left panel: available atom types
    EnvironmentPanel.ts          # Left panel: reaction types
    SkillPanel.ts                # Right panel: skill slots (placeholder)
  utils/
    matter.ts                    # Phaser-to-Matter.js bridge (type-safe wrappers)
    renderUtils.ts               # 3D glossy sphere rendering functions
```

## Architecture

### Physics Objects

All game objects extend the `Atom` base class and wrap Matter.js bodies with Phaser Graphics:

- **HydrogenAtom** -- Single circle body. Tracks which O2 molecules it has contacted.
- **OxygenMolecule** -- Two circle bodies connected by a rigid `Constraint`. Tracks contacted H atoms; triggers reaction at 4.
- **WaterMolecule** -- Three bodies (O + 2H) in a V-shape with cross-brace constraint for rigidity. Does not participate in further reactions.

Multi-body molecules sync each Graphics object individually to its corresponding physics body every frame (no Phaser Container).

### Chemical Reaction Flow

```
Matter.js collisionstart event
  -> ReactionSystem.checkPair()
  -> O2.contactedHIds.add(H.body.id)
  -> When size >= 4: queue to pendingReactions[]

GameScene.update() each frame
  -> ReactionSystem.processPendingReactions()
  -> Remove 4H + 1O2 from physics world
  -> Spawn 2 H2O molecules at reaction site
  -> Play flash + particle effects
  -> Update goal counter
```

Reactions are **never processed inside collision callbacks** to avoid Matter.js world mutation crashes.

### Supply Pipeline

- Reads a shuffled queue from level data (H:O2 ratio ~ 4:1)
- Displays next 3 items inside a glass tube
- Front item is draggable; release over the beaker opening to drop
- Queue advances automatically after each drop

## Level 1: Water Synthesis

| Property | Value |
|----------|-------|
| Reaction | 2H2 + O2 -> 2H2O |
| Goal | Synthesize 10 H2O molecules |
| Supply | 40 H + 10 O2 (+ extras for margin) |
| Win | Goal reached |
| Lose | Beaker overflow |

## Roadmap

- [x] **Phase 1 -- MVP** (current): Beaker physics, atom rendering, drag & drop, reaction detection, UI panels, win/lose conditions
- [ ] **Phase 2 -- Polish**: Particle effects, sound, more levels (NaCl, CO2), skill system
- [ ] **Phase 3 -- Cross-platform**: Capacitor integration, touch optimization, iOS/Android builds

## License

ISC
