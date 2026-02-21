import Phaser from 'phaser';

/**
 * Phaser bundles Matter.js internally. This module provides convenient access
 * to the raw Matter.js factories via Phaser.Physics.Matter.Matter.
 *
 * Phaser's MatterJS type declarations are sometimes slightly incompatible
 * with vanilla matter-js signatures (e.g. World vs CompositeType, array args).
 * The wrapper functions below handle these type mismatches with `as any` casts
 * since the runtime behavior is correct.
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const RawMatter = (Phaser.Physics.Matter as any).Matter as Record<string, any>;

export const Bodies = RawMatter.Bodies as typeof MatterJS.Bodies;
export const Body = RawMatter.Body as typeof MatterJS.Body;
export const RawComposite = RawMatter.Composite;
export const Constraint = RawMatter.Constraint as typeof MatterJS.Constraint;

/**
 * Helper to get the Matter.js Engine from a Phaser scene's matter world.
 */
export function getEngine(scene: Phaser.Scene): MatterJS.Engine {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (scene.matter.world as any).engine as MatterJS.Engine;
}

/**
 * Get the physics world from a scene (typed loosely to work with Composite.add).
 */
export function getWorld(scene: Phaser.Scene): any {
  return getEngine(scene).world;
}

/**
 * Composite helpers that bypass Phaser's strict type declarations.
 * At runtime, Matter.Composite.add accepts a world as the first arg and
 * arrays of bodies/constraints as the second — Phaser's types just don't
 * model this correctly.
 */
export const Composite = {
  create(options?: Record<string, unknown>): MatterJS.CompositeType {
    return RawComposite.create(options);
  },
  add(composite: any, items: any): void {
    RawComposite.add(composite, items);
  },
  remove(composite: any, items: any, deep?: boolean): void {
    RawComposite.remove(composite, items, deep);
  },
};
