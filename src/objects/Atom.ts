import Phaser from 'phaser';

export type AtomType = 'H' | 'O2' | 'H2O';

export interface AtomConfig {
  scene: Phaser.Scene;
  x: number;
  y: number;
  type: AtomType;
}

/**
 * Base class for all physics-based game objects.
 * Uses a "manual sync" pattern: each frame, update() syncs
 * Phaser visuals to the Matter.js body positions.
 *
 * Multi-body molecules (O2, H2O) do NOT use a Container — their
 * individual Graphics are positioned manually each frame.
 */
export abstract class Atom {
  public readonly scene: Phaser.Scene;
  public readonly type: AtomType;
  public isDestroyed: boolean = false;

  /** The primary body used for position queries and collision detection */
  public abstract get primaryBody(): MatterJS.BodyType;

  constructor(config: AtomConfig) {
    this.scene = config.scene;
    this.type = config.type;
  }

  /** Called every frame by GameScene to sync physics → visuals */
  public abstract update(): void;

  /** Remove physics bodies and destroy all display objects */
  public abstract destroy(): void;

  public get x(): number {
    return this.primaryBody.position.x;
  }

  public get y(): number {
    return this.primaryBody.position.y;
  }
}
