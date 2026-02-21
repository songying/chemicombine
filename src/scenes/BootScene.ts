import Phaser from 'phaser';

/**
 * Preloads assets and creates runtime textures needed by the game.
 * Must run before MenuScene/GameScene.
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    // Create a 4×4 white pixel texture used by the particle system
    const canvas = document.createElement('canvas');
    canvas.width = 4;
    canvas.height = 4;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 4, 4);
    this.textures.addCanvas('particle', canvas);

    // Loading bar (simple)
    const barBg = this.add.graphics();
    barBg.fillStyle(0x222222, 1);
    barBg.fillRect(240, 340, 800, 20);

    this.load.on('progress', (value: number) => {
      barBg.fillStyle(0x88ccff, 1);
      barBg.fillRect(240, 340, 800 * value, 20);
    });
  }

  create(): void {
    this.scene.start('MenuScene');
  }
}
