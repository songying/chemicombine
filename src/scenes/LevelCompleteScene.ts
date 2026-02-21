import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/gameConfig';

export class LevelCompleteScene extends Phaser.Scene {
  constructor() {
    super({ key: 'LevelCompleteScene' });
  }

  create(): void {
    // Dark overlay
    const overlay = this.add.graphics();
    overlay.fillStyle(0x001133, 0.9);
    overlay.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Celebration panel
    const panel = this.add.graphics();
    panel.fillStyle(0xffffff, 0.08);
    panel.fillRoundedRect(GAME_WIDTH / 2 - 340, 160, 680, 360, 20);
    panel.lineStyle(2, 0x4488cc, 0.6);
    panel.strokeRoundedRect(GAME_WIDTH / 2 - 340, 160, 680, 360, 20);

    this.add
      .text(GAME_WIDTH / 2, 260, 'LEVEL COMPLETE!', {
        fontFamily: '"Arial Black", Arial, sans-serif',
        fontSize: '52px',
        color: '#ffdd44',
        stroke: '#553300',
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    this.add
      .text(GAME_WIDTH / 2, 340, '10 Water Molecules Synthesized ✓', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '22px',
        color: '#aaddff',
      })
      .setOrigin(0.5);

    this.add
      .text(GAME_WIDTH / 2, 386, '2H₂ + O₂ → 2H₂O', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '18px',
        color: '#88bbaa',
        fontStyle: 'italic',
      })
      .setOrigin(0.5);

    const playAgainBtn = this.add
      .text(GAME_WIDTH / 2, 456, '  PLAY AGAIN  ', {
        fontFamily: '"Arial Black", Arial, sans-serif',
        fontSize: '26px',
        color: '#ffffff',
        backgroundColor: '#1d4d8a',
        padding: { x: 24, y: 12 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    playAgainBtn.on('pointerdown', () => {
      this.scene.start('MenuScene');
    });
    playAgainBtn.on('pointerover', () =>
      playAgainBtn.setStyle({ backgroundColor: '#2a6ab8' })
    );
    playAgainBtn.on('pointerout', () =>
      playAgainBtn.setStyle({ backgroundColor: '#1d4d8a' })
    );
  }
}
