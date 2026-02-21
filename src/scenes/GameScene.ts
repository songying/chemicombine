import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, LAYOUT, COLORS } from '../config/gameConfig';
import { MoleculeType } from '../data/levels';
import { Atom } from '../objects/Atom';
import { HydrogenAtom } from '../objects/HydrogenAtom';
import { OxygenMolecule } from '../objects/OxygenMolecule';
import { Bodies, Composite, getEngine } from '../utils/matter';
import { ReactionSystem } from '../systems/ReactionSystem';
import { SupplyPipeline } from '../systems/SupplyPipeline';
import { LevelManager } from '../systems/LevelManager';
import { LevelGoalPanel } from '../ui/LevelGoalPanel';
import { MaterialPanel } from '../ui/MaterialPanel';
import { EnvironmentPanel } from '../ui/EnvironmentPanel';
import { SkillPanel } from '../ui/SkillPanel';

export class GameScene extends Phaser.Scene {
  // Master list of all active physics objects
  private atoms: Atom[] = [];

  private reactionSystem!: ReactionSystem;
  private supplyPipeline!: SupplyPipeline;
  private levelManager!: LevelManager;

  private goalPanel!: LevelGoalPanel;

  private gameOver: boolean = false;
  private gameWon: boolean = false;

  constructor() {
    super({ key: 'GameScene' });
  }

  init(data: { levelIndex?: number }): void {
    this.atoms = [];
    this.gameOver = false;
    this.gameWon = false;
    this.levelManager = new LevelManager(data.levelIndex ?? 0);
  }

  create(): void {
    // 1. Background
    this.drawBackground();

    // 2. Beaker (physics walls + visual)
    this.setupBeaker();

    // 3. UI panels
    this.goalPanel = new LevelGoalPanel(this, this.levelManager.data);
    new MaterialPanel(this, this.levelManager.data);
    new EnvironmentPanel(this, this.levelManager.data);
    new SkillPanel(this);

    // 4. Reaction system
    this.reactionSystem = new ReactionSystem(
      this,
      this.atoms,
      (count: number) => this.onWaterSynthesized(count)
    );

    // 5. Supply pipeline
    const bk = LAYOUT.beaker;
    const beakerBounds = {
      left: bk.x + bk.wallThickness + 5,
      right: bk.x + bk.width - bk.wallThickness - 5,
      top: bk.y,
    };
    this.supplyPipeline = new SupplyPipeline(
      this,
      this.levelManager.data,
      beakerBounds,
      (type, x, y) => this.spawnMolecule(type, x, y)
    );
  }

  // ─────────────────────────────────────────────
  // Background rendering
  // ─────────────────────────────────────────────

  private drawBackground(): void {
    const bg = this.add.graphics();

    // Warm lab gradient
    bg.fillGradientStyle(0x3d2510, 0x3d2510, 0x1a0e05, 0x1a0e05, 1);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Top shelf
    bg.fillStyle(0x4a2e14, 1);
    bg.fillRect(0, 0, GAME_WIDTH, 60);
    bg.fillStyle(0x5a3a1a, 1);
    bg.fillRect(0, 56, GAME_WIDTH, 6);

    // Bottom bench
    bg.fillStyle(0x3a2010, 1);
    bg.fillRect(0, GAME_HEIGHT - 72, GAME_WIDTH, 72);
    bg.fillStyle(0x4a2e14, 1);
    bg.fillRect(0, GAME_HEIGHT - 74, GAME_WIDTH, 4);

    // Decorative background lab flasks (silhouettes)
    this.drawLabDecor(bg);
  }

  private drawLabDecor(g: Phaser.GameObjects.Graphics): void {
    // Erlenmeyer flask silhouette (right side background)
    g.fillStyle(0x2a3a50, 0.22);
    const fx = 1100;
    const fy = 80;
    // Flask body (two triangles)
    g.fillTriangle(fx, fy + 160, fx - 50, fy + 160, fx - 15, fy + 60);
    g.fillTriangle(fx, fy + 160, fx + 50, fy + 160, fx + 15, fy + 60);
    g.fillRect(fx - 50, fy + 145, 100, 20);
    // Flask neck
    g.fillRect(fx - 12, fy + 20, 24, 45);
    // Flask cap
    g.fillRect(fx - 16, fy + 15, 32, 8);

    // Round-bottom flask (further right)
    g.fillStyle(0x2a3a50, 0.16);
    g.fillCircle(1190, 210, 44);
    g.fillRect(1183, 162, 14, 50);
    g.fillRect(1179, 158, 22, 8);

    // Test tubes (row on shelf)
    for (let i = 0; i < 4; i++) {
      g.fillStyle(0x304858, 0.15 + i * 0.03);
      const tx = 1050 + i * 28;
      g.fillRoundedRect(tx, 18, 12, 36, 4);
    }
  }

  // ─────────────────────────────────────────────
  // Beaker setup
  // ─────────────────────────────────────────────

  private setupBeaker(): void {
    const { x, y, width, height, wallThickness: wt, bottomRadius } = LAYOUT.beaker;
    const engine = getEngine(this);

    // Static physics walls
    const halfH = height / 2;

    const leftWall = Bodies.rectangle(x + wt / 2, y + halfH, wt, height, {
      isStatic: true,
      label: 'wall',
      friction: 0.05,
    });
    const rightWall = Bodies.rectangle(
      x + width - wt / 2,
      y + halfH,
      wt,
      height,
      { isStatic: true, label: 'wall', friction: 0.05 }
    );
    const bottomWall = Bodies.rectangle(
      x + width / 2,
      y + height + wt / 2,
      width,
      wt,
      { isStatic: true, label: 'wall', friction: 0.08 }
    );

    Composite.add(engine.world, [leftWall, rightWall, bottomWall]);

    // Visual beaker
    const g = this.add.graphics();

    // Glass fill (very transparent)
    g.fillStyle(COLORS.beakerFill, 0.1);
    g.fillRect(x + wt, y, width - wt * 2, height);

    // Left wall glass
    g.fillStyle(COLORS.beakerWall, 0.55);
    g.fillRoundedRect(x, y, wt, height, { tl: 0, tr: 0, bl: bottomRadius, br: 0 });

    // Right wall glass
    g.fillRoundedRect(x + width - wt, y, wt, height, {
      tl: 0,
      tr: 0,
      bl: 0,
      br: bottomRadius,
    });

    // Bottom glass
    g.fillRoundedRect(x, y + height - wt, width, wt, {
      tl: 0,
      tr: 0,
      bl: bottomRadius,
      br: bottomRadius,
    });

    // Inner glass highlight (left interior edge)
    g.lineStyle(3, 0xffffff, 0.22);
    g.beginPath();
    g.moveTo(x + wt + 5, y + 15);
    g.lineTo(x + wt + 5, y + height - bottomRadius - 10);
    g.strokePath();

    // Outer rim highlight at the top opening
    g.lineStyle(3, 0xffffff, 0.35);
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + wt * 2, y);
    g.strokePath();
    g.beginPath();
    g.moveTo(x + width, y);
    g.lineTo(x + width - wt * 2, y);
    g.strokePath();

    // Volume measurement marks (right inner wall)
    g.lineStyle(1.5, COLORS.beakerWall, 0.55);
    for (let i = 1; i <= 4; i++) {
      const markY = y + (height / 5) * i;
      const markLen = i % 2 === 0 ? 22 : 14;
      g.beginPath();
      g.moveTo(x + width - wt - markLen, markY);
      g.lineTo(x + width - wt - 4, markY);
      g.strokePath();
    }

    // Beaker label (faint)
    this.add
      .text(x + width - wt - 30, y + height / 5, '250', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '10px',
        color: '#aaccdd',
      })
      .setOrigin(1, 0.5)
      .setAlpha(0.45);
  }

  // ─────────────────────────────────────────────
  // Molecule spawning
  // ─────────────────────────────────────────────

  private spawnMolecule(type: MoleculeType, x: number, y: number): void {
    if (this.gameOver || this.gameWon) return;

    let atom: Atom;
    switch (type) {
      case 'H':
        atom = new HydrogenAtom(this, x, y);
        break;
      case 'O2':
        atom = new OxygenMolecule(this, x, y);
        break;
      default:
        return;
    }
    this.atoms.push(atom);
  }

  // ─────────────────────────────────────────────
  // Goal / win handling
  // ─────────────────────────────────────────────

  private onWaterSynthesized(count: number): void {
    this.levelManager.addWater(count);
    this.goalPanel.updateCount(this.levelManager.currentWaterCount);

    if (!this.gameWon && this.levelManager.isGoalReached()) {
      this.gameWon = true;
      this.time.delayedCall(900, () => {
        this.reactionSystem.destroy();
        this.supplyPipeline.destroy();
        this.scene.start('LevelCompleteScene');
      });
    }
  }

  // ─────────────────────────────────────────────
  // Update loop
  // ─────────────────────────────────────────────

  update(_time: number, _delta: number): void {
    if (this.gameOver || this.gameWon) return;

    // Sync visuals to physics for all atoms (use spread to avoid mutation issues)
    for (const atom of [...this.atoms]) {
      atom.update();
    }

    // Process deferred chemical reactions
    this.reactionSystem.processPendingReactions();

    // Check overflow (lose condition)
    this.checkOverflow();
  }

  private checkOverflow(): void {
    const overflowY = LAYOUT.beaker.y - 25;
    for (const atom of this.atoms) {
      // Only consider atoms well above the beaker opening
      if (atom.y < overflowY && atom.y > 10) {
        this.triggerGameOver();
        return;
      }
    }
  }

  private triggerGameOver(): void {
    if (this.gameOver) return;
    this.gameOver = true;

    // Red flash overlay
    const overlay = this.add.graphics();
    overlay.fillStyle(0xff0000, 0.35);
    overlay.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    this.tweens.add({
      targets: overlay,
      alpha: 0,
      duration: 600,
      ease: 'Power2',
    });

    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 30, 'OVERFLOW!', {
        fontFamily: '"Arial Black", Arial, sans-serif',
        fontSize: '56px',
        color: '#ff4444',
        stroke: '#220000',
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setDepth(20);

    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 40, 'Game Over', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '28px',
        color: '#ffaaaa',
      })
      .setOrigin(0.5)
      .setDepth(20);

    this.time.delayedCall(2800, () => {
      this.reactionSystem.destroy();
      this.supplyPipeline.destroy();
      this.scene.start('MenuScene');
    });
  }
}
