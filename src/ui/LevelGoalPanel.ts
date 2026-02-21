import Phaser from 'phaser';
import { LevelData } from '../data/levels';
import { LAYOUT, COLORS } from '../config/gameConfig';
import { drawGlossySphere, drawBond } from '../utils/renderUtils';

export class LevelGoalPanel {
  private scene: Phaser.Scene;
  private countText: Phaser.GameObjects.Text;
  private goal: number;

  constructor(scene: Phaser.Scene, levelData: LevelData) {
    this.scene = scene;
    this.goal = levelData.goal.count;

    const { x, y, width } = LAYOUT.leftPanel;
    const panelH = 210;
    const px = x + 4;
    const py = y + 4;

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
      .text(px + (width - 8) / 2, py + 14, 'LEVEL GOAL:', {
        fontFamily: '"Arial Black", Arial, sans-serif',
        fontSize: '14px',
        color: '#333333',
      })
      .setOrigin(0.5, 0);

    // H2O icon
    const iconG = scene.add.graphics();
    const iconCX = px + (width - 8) / 2;
    const iconCY = py + 100;
    this.drawH2OIcon(iconG, iconCX, iconCY);

    // Count text
    this.countText = scene.add
      .text(px + (width - 8) / 2, py + 155, `0 / ${this.goal}`, {
        fontFamily: 'Arial, sans-serif',
        fontSize: '16px',
        color: '#444444',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0);

    scene.add
      .text(px + (width - 8) / 2, py + 180, levelData.goal.label, {
        fontFamily: 'Arial, sans-serif',
        fontSize: '11px',
        color: '#888888',
      })
      .setOrigin(0.5, 0);
  }

  private drawH2OIcon(g: Phaser.GameObjects.Graphics, cx: number, cy: number): void {
    const rO = 22;
    const rH = 13;
    const bondLen = rO + rH + 2;
    const halfAngle = (104.5 / 2) * (Math.PI / 180);

    const h1x = cx - Math.sin(halfAngle) * bondLen;
    const h1y = cy - Math.cos(halfAngle) * bondLen;
    const h2x = cx + Math.sin(halfAngle) * bondLen;
    const h2y = cy - Math.cos(halfAngle) * bondLen;

    drawBond(g, cx, cy, h1x, h1y, 4, COLORS.O_dark);
    drawBond(g, cx, cy, h2x, h2y, 4, COLORS.O_dark);

    drawGlossySphere(g, cx, cy, rO, COLORS.O_main, COLORS.O_highlight, COLORS.O_dark);
    drawGlossySphere(g, h1x, h1y, rH, COLORS.H_main, COLORS.H_highlight, COLORS.H_dark);
    drawGlossySphere(g, h2x, h2y, rH, COLORS.H_main, COLORS.H_highlight, COLORS.H_dark);

    this.scene.add.text(cx, cy, 'O', { fontFamily: '"Arial Black"', fontSize: '12px', color: '#fff' }).setOrigin(0.5, 0.5);
    this.scene.add.text(h1x, h1y, 'H', { fontFamily: '"Arial Black"', fontSize: '9px', color: '#fff' }).setOrigin(0.5, 0.5);
    this.scene.add.text(h2x, h2y, 'H', { fontFamily: '"Arial Black"', fontSize: '9px', color: '#fff' }).setOrigin(0.5, 0.5);
  }

  public updateCount(current: number): void {
    this.countText.setText(`${current} / ${this.goal}`);
  }
}
