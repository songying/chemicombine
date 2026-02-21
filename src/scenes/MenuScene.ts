import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/gameConfig';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
  }

  create(): void {
    // Gradient background
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x2a1a08, 0x2a1a08, 0x0d0704, 0x0d0704, 1);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Decorative shelf
    bg.fillStyle(0x3a2210, 1);
    bg.fillRect(0, 0, GAME_WIDTH, 55);
    bg.fillStyle(0x4a3220, 1);
    bg.fillRect(0, GAME_HEIGHT - 70, GAME_WIDTH, 70);

    // Title
    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT * 0.28, 'ChemiCombine', {
        fontFamily: '"Arial Black", Arial, sans-serif',
        fontSize: '68px',
        color: '#aaddff',
        stroke: '#002244',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT * 0.44, 'A Chemistry Merge Puzzle', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '22px',
        color: '#88aabb',
      })
      .setOrigin(0.5);

    // Start button
    const startBtn = this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT * 0.62, '  PLAY LEVEL 1  ', {
        fontFamily: '"Arial Black", Arial, sans-serif',
        fontSize: '30px',
        color: '#ffffff',
        backgroundColor: '#1d4d8a',
        padding: { x: 28, y: 14 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    startBtn.on('pointerover', () => {
      startBtn.setStyle({ backgroundColor: '#2a6ab8' });
    });
    startBtn.on('pointerout', () => {
      startBtn.setStyle({ backgroundColor: '#1d4d8a' });
    });
    startBtn.on('pointerdown', () => {
      this.scene.start('GameScene', { levelIndex: 0 });
    });

    // Subtle pulsing animation on button
    this.tweens.add({
      targets: startBtn,
      scaleX: 1.04,
      scaleY: 1.04,
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }
}
