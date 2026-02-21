import Phaser from 'phaser';
import { LevelData } from '../data/levels';
import { LAYOUT, COLORS } from '../config/gameConfig';

export class EnvironmentPanel {
  constructor(scene: Phaser.Scene, levelData: LevelData) {
    const { x, y, width } = LAYOUT.leftPanel;
    const panelH = 110;
    const px = x + 4;
    const py = y + 360; // below MaterialPanel (226 + 120 + 14 gap)

    // Shadow
    const shadow = scene.add.graphics();
    shadow.fillStyle(0x000000, 0.15);
    shadow.fillRoundedRect(px + 3, py + 4, width - 8, panelH, 12);

    // Card background
    const bg = scene.add.graphics();
    bg.fillStyle(COLORS.panelBg, 0.96);
    bg.fillRoundedRect(px, py, width - 8, panelH, 12);
    bg.lineStyle(1.5, COLORS.panelBorder, 1);
    bg.strokeRoundedRect(px, py, width - 8, panelH, 12);

    // Title
    scene.add
      .text(px + (width - 8) / 2, py + 12, 'ENVIRONMENT:', {
        fontFamily: '"Arial Black", Arial, sans-serif',
        fontSize: '14px',
        color: '#333333',
      })
      .setOrigin(0.5, 0);

    // Reaction type list
    levelData.environment.forEach((envName, i) => {
      scene.add
        .text(px + (width - 8) / 2, py + 44 + i * 26, envName, {
          fontFamily: 'Arial, sans-serif',
          fontSize: '14px',
          color: '#556688',
          fontStyle: 'bold',
        })
        .setOrigin(0.5, 0);
    });
  }
}
