import Phaser from 'phaser';
import { Atom } from './Atom';
import { Bodies, Composite, Constraint, getEngine } from '../utils/matter';
import { COLORS, PHYSICS, SIZES } from '../config/gameConfig';
import { drawGlossySphere, drawBond } from '../utils/renderUtils';

export class OxygenMolecule extends Atom {
  private bodyA: MatterJS.BodyType; // left O
  private bodyB: MatterJS.BodyType; // right O
  private composite: MatterJS.CompositeType;

  private graphicsA: Phaser.GameObjects.Graphics;
  private graphicsB: Phaser.GameObjects.Graphics;
  private bondGraphics: Phaser.GameObjects.Graphics;
  private labelA: Phaser.GameObjects.Text;
  private labelB: Phaser.GameObjects.Text;

  /** Set of H atom body IDs that have contacted this O2 */
  public contactedHIds: Set<number> = new Set();
  public reactionTriggered: boolean = false;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super({ scene, x, y, type: 'O2' });

    const r = SIZES.O.radius;
    const gap = 3;
    const engine = getEngine(scene);

    this.bodyA = Bodies.circle(x - r - gap / 2, y, r, {
      restitution: PHYSICS.restitution,
      friction: PHYSICS.friction,
      frictionAir: PHYSICS.frictionAir,
      label: 'O2_A',
      collisionFilter: { group: 0, category: 0x0002, mask: 0xffff },
    });

    this.bodyB = Bodies.circle(x + r + gap / 2, y, r, {
      restitution: PHYSICS.restitution,
      friction: PHYSICS.friction,
      frictionAir: PHYSICS.frictionAir,
      label: 'O2_B',
      collisionFilter: { group: 0, category: 0x0002, mask: 0xffff },
    });

    const constraint = Constraint.create({
      bodyA: this.bodyA,
      bodyB: this.bodyB,
      length: r * 2 + gap,
      stiffness: PHYSICS.constraintStiffness,
      render: { visible: false },
    });

    // Back-references for ReactionSystem
    (this.bodyA as Record<string, unknown>)['atomRef'] = this;
    (this.bodyB as Record<string, unknown>)['atomRef'] = this;

    this.composite = Composite.create({ label: 'O2' });
    Composite.add(this.composite, [this.bodyA, this.bodyB, constraint]);
    Composite.add(engine.world, this.composite);

    // Visuals — bond drawn first (behind balls)
    this.bondGraphics = scene.add.graphics();

    this.graphicsA = scene.add.graphics();
    drawGlossySphere(this.graphicsA, 0, 0, r, COLORS.O_main, COLORS.O_highlight, COLORS.O_dark);

    this.graphicsB = scene.add.graphics();
    drawGlossySphere(this.graphicsB, 0, 0, r, COLORS.O_main, COLORS.O_highlight, COLORS.O_dark);

    this.labelA = scene.add
      .text(0, 0, 'O', {
        fontFamily: '"Arial Black", Arial, sans-serif',
        fontSize: '13px',
        color: '#ffffff',
        stroke: '#001144',
        strokeThickness: 2,
      })
      .setOrigin(0.5, 0.5);

    this.labelB = scene.add
      .text(0, 0, 'O', {
        fontFamily: '"Arial Black", Arial, sans-serif',
        fontSize: '13px',
        color: '#ffffff',
        stroke: '#001144',
        strokeThickness: 2,
      })
      .setOrigin(0.5, 0.5);

    this.syncVisuals();
  }

  public get primaryBody(): MatterJS.BodyType {
    return this.bodyA;
  }

  /** Mid-point between the two O bodies */
  public get centerX(): number {
    return (this.bodyA.position.x + this.bodyB.position.x) / 2;
  }

  public get centerY(): number {
    return (this.bodyA.position.y + this.bodyB.position.y) / 2;
  }

  private syncVisuals(): void {
    const ax = this.bodyA.position.x;
    const ay = this.bodyA.position.y;
    const bx = this.bodyB.position.x;
    const by = this.bodyB.position.y;

    this.graphicsA.setPosition(ax, ay);
    this.graphicsB.setPosition(bx, by);
    this.labelA.setPosition(ax, ay);
    this.labelB.setPosition(bx, by);

    this.bondGraphics.clear();
    drawBond(this.bondGraphics, ax, ay, bx, by, 8, COLORS.O_dark);
  }

  public update(): void {
    if (this.isDestroyed) return;
    this.syncVisuals();
  }

  public destroy(): void {
    if (this.isDestroyed) return;
    this.isDestroyed = true;
    const engine = getEngine(this.scene);
    Composite.remove(engine.world, this.composite);
    this.bondGraphics.destroy();
    this.graphicsA.destroy();
    this.graphicsB.destroy();
    this.labelA.destroy();
    this.labelB.destroy();
  }
}
