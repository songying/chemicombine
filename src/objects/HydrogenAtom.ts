import Phaser from 'phaser';
import { Atom } from './Atom';
import { Bodies, Composite, getEngine } from '../utils/matter';
import { COLORS, PHYSICS, SIZES } from '../config/gameConfig';
import { drawGlossySphere } from '../utils/renderUtils';

export class HydrogenAtom extends Atom {
  private body: MatterJS.BodyType;
  private graphics: Phaser.GameObjects.Graphics;
  private label: Phaser.GameObjects.Text;

  /** IDs of O2 bodies that this H atom has contacted */
  public contactedO2Ids: Set<number> = new Set();

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super({ scene, x, y, type: 'H' });

    const r = SIZES.H.radius;
    const engine = getEngine(scene);

    this.body = Bodies.circle(x, y, r, {
      restitution: PHYSICS.restitution,
      friction: PHYSICS.friction,
      frictionAir: PHYSICS.frictionAir,
      label: 'H',
      collisionFilter: { group: 0, category: 0x0001, mask: 0xffff },
    });

    // Back-reference for ReactionSystem to look up the Atom instance
    // NOTE: Must NOT use 'gameObject' — Phaser reserves that for its own GameObjects and calls .emit() on it
    (this.body as Record<string, unknown>)['atomRef'] = this;

    Composite.add(engine.world, this.body);

    this.graphics = scene.add.graphics();
    drawGlossySphere(this.graphics, 0, 0, r, COLORS.H_main, COLORS.H_highlight, COLORS.H_dark);

    this.label = scene.add
      .text(0, 0, 'H', {
        fontFamily: '"Arial Black", Arial, sans-serif',
        fontSize: '13px',
        color: '#ffffff',
        stroke: '#2266aa',
        strokeThickness: 2,
      })
      .setOrigin(0.5, 0.5);

    this.graphics.setPosition(x, y);
    this.label.setPosition(x, y);
  }

  public get primaryBody(): MatterJS.BodyType {
    return this.body;
  }

  public update(): void {
    if (this.isDestroyed) return;
    const { x, y } = this.body.position;
    this.graphics.setPosition(x, y);
    this.graphics.setRotation(this.body.angle);
    this.label.setPosition(x, y);
  }

  public destroy(): void {
    if (this.isDestroyed) return;
    this.isDestroyed = true;
    const engine = getEngine(this.scene);
    Composite.remove(engine.world, this.body);
    this.graphics.destroy();
    this.label.destroy();
  }
}
