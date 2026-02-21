import Phaser from 'phaser';

/**
 * Draws a 3D-glossy sphere onto a Graphics object.
 * Center is at (cx, cy) with the given radius.
 * Layers: dark shadow offset → main body → top-left highlight ellipse → specular dot → bottom reflection
 */
export function drawGlossySphere(
  graphics: Phaser.GameObjects.Graphics,
  cx: number,
  cy: number,
  radius: number,
  mainColor: number,
  highlightColor: number = 0xffffff,
  darkColor: number = 0x000033
): void {
  // 1. Drop shadow (slightly offset bottom-right)
  graphics.fillStyle(darkColor, 0.22);
  graphics.fillCircle(cx + radius * 0.08, cy + radius * 0.1, radius * 0.95);

  // 2. Main body
  graphics.fillStyle(mainColor, 1.0);
  graphics.fillCircle(cx, cy, radius);

  // 3. Top-left highlight ellipse
  const hx = cx - radius * 0.28;
  const hy = cy - radius * 0.28;
  graphics.fillStyle(highlightColor, 0.55);
  graphics.fillEllipse(hx, hy, radius * 0.7, radius * 0.48);

  // 4. Specular dot (pure white, tiny)
  graphics.fillStyle(0xffffff, 0.88);
  graphics.fillCircle(cx - radius * 0.3, cy - radius * 0.3, radius * 0.13);

  // 5. Bottom ambient reflection band
  graphics.fillStyle(highlightColor, 0.07);
  graphics.fillEllipse(cx, cy + radius * 0.52, radius * 1.3, radius * 0.45);
}

/**
 * Draws a bond line between two points.
 */
export function drawBond(
  graphics: Phaser.GameObjects.Graphics,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  thickness: number = 6,
  color: number = 0x334466
): void {
  graphics.lineStyle(thickness, color, 0.85);
  graphics.beginPath();
  graphics.moveTo(x1, y1);
  graphics.lineTo(x2, y2);
  graphics.strokePath();
}

/**
 * Creates a centered text label for an atom symbol.
 */
export function createAtomLabel(
  scene: Phaser.Scene,
  text: string,
  fontSize: number = 14
): Phaser.GameObjects.Text {
  return scene.add
    .text(0, 0, text, {
      fontFamily: '"Arial Black", Arial, sans-serif',
      fontSize: `${fontSize}px`,
      color: '#ffffff',
      stroke: '#00000044',
      strokeThickness: 2,
      resolution: 2,
    })
    .setOrigin(0.5, 0.5);
}
