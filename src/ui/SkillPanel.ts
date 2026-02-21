import Phaser from 'phaser';
import { LAYOUT, COLORS } from '../config/gameConfig';

export class SkillPanel {
  constructor(scene: Phaser.Scene) {
    const { x, y, width, height } = LAYOUT.skillsPanel;

    // Shadow
    const shadow = scene.add.graphics();
    shadow.fillStyle(0x000000, 0.15);
    shadow.fillRoundedRect(x + 3, y + 4, width, height, 12);

    // Card background
    const bg = scene.add.graphics();
    bg.fillStyle(COLORS.panelBg, 0.96);
    bg.fillRoundedRect(x, y, width, height, 12);
    bg.lineStyle(1.5, COLORS.panelBorder, 1);
    bg.strokeRoundedRect(x, y, width, height, 12);

    // Title
    scene.add
      .text(x + width / 2, y + 16, 'SKILLS', {
        fontFamily: '"Arial Black", Arial, sans-serif',
        fontSize: '15px',
        color: '#333333',
      })
      .setOrigin(0.5, 0);

    // Placeholder grid (3x3 empty slots)
    const slotSize = 52;
    const slotGap = 12;
    const gridW = 3 * slotSize + 2 * slotGap;
    const startX = x + (width - gridW) / 2;
    const startY = y + 58;

    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 3; col++) {
        const sx = startX + col * (slotSize + slotGap);
        const sy = startY + row * (slotSize + slotGap);
        const slotG = scene.add.graphics();
        slotG.fillStyle(0xeeeeee, 1);
        slotG.fillRoundedRect(sx, sy, slotSize, slotSize, 8);
        slotG.lineStyle(1.5, 0xcccccc, 1);
        slotG.strokeRoundedRect(sx, sy, slotSize, slotSize, 8);
      }
    }
  }
}
