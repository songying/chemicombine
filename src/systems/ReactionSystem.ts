import Phaser from 'phaser';
import { Atom } from '../objects/Atom';
import { HydrogenAtom } from '../objects/HydrogenAtom';
import { OxygenMolecule } from '../objects/OxygenMolecule';
import { WaterMolecule } from '../objects/WaterMolecule';
import { Body as MatterBody } from '../utils/matter';

interface PendingReaction {
  o2: OxygenMolecule;
  hAtoms: HydrogenAtom[];
}

/**
 * Detects and processes chemical reactions.
 *
 * CRITICAL: Never destroy Matter.js bodies inside a collisionstart callback.
 * Instead, queue reactions in pendingReactions[] and process them in update()
 * via processPendingReactions(). This avoids crashes from mutating the physics
 * world during constraint resolution.
 */
export class ReactionSystem {
  private scene: Phaser.Scene;
  private atoms: Atom[];
  private onWaterCreated: (count: number) => void;
  private pendingReactions: PendingReaction[] = [];

  constructor(
    scene: Phaser.Scene,
    atoms: Atom[],
    onWaterCreated: (count: number) => void
  ) {
    this.scene = scene;
    this.atoms = atoms;
    this.onWaterCreated = onWaterCreated;

    scene.matter.world.on('collisionstart', this.handleCollision, this);
  }

  private handleCollision(
    event: { pairs: Array<{ bodyA: MatterJS.BodyType; bodyB: MatterJS.BodyType }> }
  ): void {
    for (const pair of event.pairs) {
      this.checkPair(pair.bodyA, pair.bodyB);
      this.checkPair(pair.bodyB, pair.bodyA);
    }
  }

  private checkPair(bodyA: MatterJS.BodyType, bodyB: MatterJS.BodyType): void {
    if (bodyA.label !== 'H') return;
    if (!bodyB.label.startsWith('O2_')) return;

    const hAtom = (bodyA as Record<string, unknown>)[
      'atomRef'
    ] as HydrogenAtom | undefined;
    const o2 = (bodyB as Record<string, unknown>)[
      'atomRef'
    ] as OxygenMolecule | undefined;

    if (!hAtom || !o2) return;
    if (hAtom.isDestroyed || o2.isDestroyed || o2.reactionTriggered) return;

    o2.contactedHIds.add(bodyA.id);

    if (o2.contactedHIds.size >= 4) {
      o2.reactionTriggered = true;

      const contactedHAtoms: HydrogenAtom[] = [];
      for (const atom of this.atoms) {
        if (atom instanceof HydrogenAtom && !atom.isDestroyed) {
          if (o2.contactedHIds.has(atom.primaryBody.id)) {
            contactedHAtoms.push(atom);
          }
          if (contactedHAtoms.length === 4) break;
        }
      }

      this.pendingReactions.push({ o2, hAtoms: contactedHAtoms });
    }
  }

  public processPendingReactions(): void {
    while (this.pendingReactions.length > 0) {
      const reaction = this.pendingReactions.shift()!;
      this.executeReaction(reaction.o2, reaction.hAtoms);
    }
  }

  private executeReaction(o2: OxygenMolecule, hAtoms: HydrogenAtom[]): void {
    const cx = o2.centerX;
    const cy = o2.centerY;

    this.playReactionEffect(cx, cy);

    // Remove H atoms
    for (const h of hAtoms) {
      const idx = this.atoms.indexOf(h);
      if (idx !== -1) this.atoms.splice(idx, 1);
      h.destroy();
    }

    // Remove O2
    const o2idx = this.atoms.indexOf(o2);
    if (o2idx !== -1) this.atoms.splice(o2idx, 1);
    o2.destroy();

    // Spawn 2 H2O molecules with slight horizontal separation
    const w1 = new WaterMolecule(this.scene, cx - 40, cy - 10);
    const w2 = new WaterMolecule(this.scene, cx + 40, cy - 10);
    this.atoms.push(w1, w2);

    // Apply small burst force so they don't fall straight down together
    MatterBody.applyForce(w1.primaryBody, w1.primaryBody.position, {
      x: -0.004,
      y: -0.006,
    });
    MatterBody.applyForce(w2.primaryBody, w2.primaryBody.position, {
      x: 0.004,
      y: -0.006,
    });

    this.onWaterCreated(2);
  }

  private playReactionEffect(x: number, y: number): void {
    // Yellow flash circle that expands and fades
    const flash = this.scene.add.graphics();
    flash.fillStyle(0xffee00, 0.85);
    flash.fillCircle(0, 0, 55);
    flash.setPosition(x, y);
    flash.setDepth(10);

    this.scene.tweens.add({
      targets: flash,
      alpha: 0,
      scaleX: 2.8,
      scaleY: 2.8,
      duration: 380,
      ease: 'Power2',
      onComplete: () => flash.destroy(),
    });

    // Secondary ring
    const ring = this.scene.add.graphics();
    ring.lineStyle(4, 0xff8800, 0.7);
    ring.strokeCircle(0, 0, 30);
    ring.setPosition(x, y);
    ring.setDepth(10);

    this.scene.tweens.add({
      targets: ring,
      alpha: 0,
      scaleX: 3.5,
      scaleY: 3.5,
      duration: 500,
      ease: 'Power1',
      onComplete: () => ring.destroy(),
    });

    // Particle burst (uses 'particle' texture created in BootScene)
    if (this.scene.textures.exists('particle')) {
      const particles = this.scene.add.particles(x, y, 'particle', {
        speed: { min: 90, max: 220 },
        angle: { min: 0, max: 360 },
        scale: { start: 1.2, end: 0 },
        tint: [0xffff00, 0xff8800, 0xffffff, 0x88ddff],
        lifespan: 650,
        quantity: 24,
        emitting: false,
      });
      particles.setDepth(11);
      particles.explode(24);
      this.scene.time.delayedCall(900, () => particles.destroy());
    }
  }

  public destroy(): void {
    this.scene.matter.world.off('collisionstart', this.handleCollision, this);
  }
}
