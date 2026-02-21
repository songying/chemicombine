import Phaser from 'phaser';
import { Atom } from './Atom';
import { Bodies, Composite, Constraint, getEngine } from '../utils/matter';
import { COLORS, PHYSICS, SIZES } from '../config/gameConfig';
import { drawGlossySphere, drawBond } from '../utils/renderUtils';

// Real H-O-H bond angle: 104.5°
const HALF_ANGLE_RAD = (104.5 / 2) * (Math.PI / 180);

export class WaterMolecule extends Atom {
  private bodyO: MatterJS.BodyType;
  private bodyH1: MatterJS.BodyType;
  private bodyH2: MatterJS.BodyType;
  private composite: MatterJS.CompositeType;

  private graphicsO: Phaser.GameObjects.Graphics;
  private graphicsH1: Phaser.GameObjects.Graphics;
  private graphicsH2: Phaser.GameObjects.Graphics;
  private bondGraphics: Phaser.GameObjects.Graphics;
  private labelO: Phaser.GameObjects.Text;
  private labelH1: Phaser.GameObjects.Text;
  private labelH2: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super({ scene, x, y, type: 'H2O' });

    const rO = SIZES.O_water.radius;
    const rH = SIZES.H_water.radius;
    const bondLength = rO + rH + 2;
    const engine = getEngine(scene);

    // O at center
    this.bodyO = Bodies.circle(x, y, rO, {
      restitution: PHYSICS.restitution,
      friction: PHYSICS.friction,
      frictionAir: PHYSICS.frictionAir,
      label: 'H2O_O',
      collisionFilter: { group: 0, category: 0x0004, mask: 0xffff },
    });

    // H1 at upper-left (V-shape, O is center/bottom of V)
    const h1x = x - Math.sin(HALF_ANGLE_RAD) * bondLength;
    const h1y = y - Math.cos(HALF_ANGLE_RAD) * bondLength;
    this.bodyH1 = Bodies.circle(h1x, h1y, rH, {
      restitution: PHYSICS.restitution,
      friction: PHYSICS.friction,
      frictionAir: PHYSICS.frictionAir,
      label: 'H2O_H1',
      collisionFilter: { group: 0, category: 0x0004, mask: 0xffff },
    });

    // H2 at upper-right (mirror)
    const h2x = x + Math.sin(HALF_ANGLE_RAD) * bondLength;
    const h2y = y - Math.cos(HALF_ANGLE_RAD) * bondLength;
    this.bodyH2 = Bodies.circle(h2x, h2y, rH, {
      restitution: PHYSICS.restitution,
      friction: PHYSICS.friction,
      frictionAir: PHYSICS.frictionAir,
      label: 'H2O_H2',
      collisionFilter: { group: 0, category: 0x0004, mask: 0xffff },
    });

    const constraintO_H1 = Constraint.create({
      bodyA: this.bodyO,
      bodyB: this.bodyH1,
      length: bondLength,
      stiffness: PHYSICS.constraintStiffness,
    });
    const constraintO_H2 = Constraint.create({
      bodyA: this.bodyO,
      bodyB: this.bodyH2,
      length: bondLength,
      stiffness: PHYSICS.constraintStiffness,
    });
    // Cross-brace keeps V angle stable
    const h1h2Dist = Math.hypot(h2x - h1x, h2y - h1y);
    const constraintH1_H2 = Constraint.create({
      bodyA: this.bodyH1,
      bodyB: this.bodyH2,
      length: h1h2Dist,
      stiffness: PHYSICS.constraintStiffness * 0.5,
    });

    (this.bodyO as Record<string, unknown>)['atomRef'] = this;
    (this.bodyH1 as Record<string, unknown>)['atomRef'] = this;
    (this.bodyH2 as Record<string, unknown>)['atomRef'] = this;

    this.composite = Composite.create({ label: 'H2O' });
    Composite.add(this.composite, [
      this.bodyO,
      this.bodyH1,
      this.bodyH2,
      constraintO_H1,
      constraintO_H2,
      constraintH1_H2,
    ]);
    Composite.add(engine.world, this.composite);

    // Visuals
    this.bondGraphics = scene.add.graphics();

    this.graphicsO = scene.add.graphics();
    drawGlossySphere(this.graphicsO, 0, 0, rO, COLORS.O_main, COLORS.O_highlight, COLORS.O_dark);

    this.graphicsH1 = scene.add.graphics();
    drawGlossySphere(this.graphicsH1, 0, 0, rH, COLORS.H_main, COLORS.H_highlight, COLORS.H_dark);

    this.graphicsH2 = scene.add.graphics();
    drawGlossySphere(this.graphicsH2, 0, 0, rH, COLORS.H_main, COLORS.H_highlight, COLORS.H_dark);

    this.labelO = scene.add
      .text(0, 0, 'O', { fontFamily: '"Arial Black", Arial', fontSize: '13px', color: '#ffffff' })
      .setOrigin(0.5, 0.5);
    this.labelH1 = scene.add
      .text(0, 0, 'H', { fontFamily: '"Arial Black", Arial', fontSize: '10px', color: '#ffffff' })
      .setOrigin(0.5, 0.5);
    this.labelH2 = scene.add
      .text(0, 0, 'H', { fontFamily: '"Arial Black", Arial', fontSize: '10px', color: '#ffffff' })
      .setOrigin(0.5, 0.5);

    this.syncVisuals();
  }

  public get primaryBody(): MatterJS.BodyType {
    return this.bodyO;
  }

  private syncVisuals(): void {
    const ox = this.bodyO.position.x;
    const oy = this.bodyO.position.y;
    const h1x = this.bodyH1.position.x;
    const h1y = this.bodyH1.position.y;
    const h2x = this.bodyH2.position.x;
    const h2y = this.bodyH2.position.y;

    this.graphicsO.setPosition(ox, oy);
    this.graphicsH1.setPosition(h1x, h1y);
    this.graphicsH2.setPosition(h2x, h2y);
    this.labelO.setPosition(ox, oy);
    this.labelH1.setPosition(h1x, h1y);
    this.labelH2.setPosition(h2x, h2y);

    this.bondGraphics.clear();
    drawBond(this.bondGraphics, ox, oy, h1x, h1y, 5, COLORS.O_dark);
    drawBond(this.bondGraphics, ox, oy, h2x, h2y, 5, COLORS.O_dark);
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
    this.graphicsO.destroy();
    this.graphicsH1.destroy();
    this.graphicsH2.destroy();
    this.labelO.destroy();
    this.labelH1.destroy();
    this.labelH2.destroy();
  }
}
