import Phaser from 'phaser';
import { LevelData } from '../data/levels';
import { LAYOUT, COLORS } from '../config/gameConfig';
import { drawGlossySphere } from '../utils/renderUtils';

export class MaterialPanel {
  constructor(scene: Phaser.Scene, levelData: LevelData) {
    const { x, y, width } = LAYOUT.leftPanel;
    const panelH = 120;
    const px = x + 4;
    const py = y + 226; // below LevelGoalPanel (210 + 16 gap)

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
      .text(px + (width - 8) / 2, py + 12, 'MATERIALS:', {
        fontFamily: '"Arial Black", Arial, sans-serif',
        fontSize: '14px',
        color: '#333333',
      })
      .setOrigin(0.5, 0);

    // Draw material icons
    const iconY = py + 75;
    const centerX = px + (width - 8) / 2;

    // H atom (left)
    if (levelData.materials.includes('H')) {
      const hG = scene.add.graphics();
      const hx = centerX - 42;
      drawGlossySphere(hG, hx, iconY, 20, COLORS.H_main, COLORS.H_highlight, COLORS.H_dark);
      scene.add
        .text(hx, iconY, 'H', {
          fontFamily: '"Arial Black", Arial',
          fontSize: '13px',
          color: '#ffffff',
        })
        .setOrigin(0.5, 0.5);
    }

    // O2 molecule (right)
    if (levelData.materials.includes('O2')) {
      const oG = scene.add.graphics();
      const ox = centerX + 40;
      const r = 18;
      const off = r + 2;
      // Bond
      oG.lineStyle(5, COLORS.O_dark, 0.8);
      oG.beginPath();
      oG.moveTo(ox - off + r * 0.3, iconY);
      oG.lineTo(ox + off - r * 0.3, iconY);
      oG.strokePath();
      drawGlossySphere(oG, ox - off, iconY, r, COLORS.O_main, COLORS.O_highlight, COLORS.O_dark);
      drawGlossySphere(oG, ox + off, iconY, r, COLORS.O_main, COLORS.O_highlight, COLORS.O_dark);
      scene.add.text(ox - off, iconY, 'O', { fontFamily: '"Arial Black"', fontSize: '11px', color: '#fff' }).setOrigin(0.5, 0.5);
      scene.add.text(ox + off, iconY, 'O', { fontFamily: '"Arial Black"', fontSize: '11px', color: '#fff' }).setOrigin(0.5, 0.5);
    }
  }
}
