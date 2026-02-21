import Phaser from 'phaser';
import { MoleculeType, LevelData } from '../data/levels';
import { LAYOUT, COLORS } from '../config/gameConfig';

/**
 * Manages the horizontal supply pipeline at top-right.
 * Shows next 3 queued molecules inside the glass tube.
 * The frontmost item (at outlet) is draggable.
 *
 * Layout matches prototype: horizontal tube, outlet on LEFT side,
 * molecules visible right-to-left through the glass.
 */
export class SupplyPipeline {
  private scene: Phaser.Scene;
  private queue: MoleculeType[];
  private shellContainer: Phaser.GameObjects.Container;
  private previewContainer: Phaser.GameObjects.Container;

  // The draggable item at outlet
  private outletItem: Phaser.GameObjects.Container | null = null;
  private isDragging: boolean = false;
  private currentItemType: MoleculeType | null = null;

  private beakerLeft: number;
  private beakerRight: number;
  private beakerTop: number;
  private onItemDropped: (type: MoleculeType, x: number, y: number) => void;

  constructor(
    scene: Phaser.Scene,
    levelData: LevelData,
    beakerBounds: { left: number; right: number; top: number },
    onItemDropped: (type: MoleculeType, x: number, y: number) => void
  ) {
    this.scene = scene;
    this.queue = [...levelData.supplyQueue];
    this.onItemDropped = onItemDropped;
    this.beakerLeft = beakerBounds.left;
    this.beakerRight = beakerBounds.right;
    this.beakerTop = beakerBounds.top;

    this.shellContainer = scene.add.container(0, 0);
    this.previewContainer = scene.add.container(0, 0);

    this.drawShell();
    this.refresh();
  }

  /** Draw the static glass tube shell */
  private drawShell(): void {
    const { x, y, width, height } = LAYOUT.pipeline;
    const g = this.scene.add.graphics();

    // Tube glass fill
    g.fillStyle(0xc8e8f5, 0.28);
    g.fillRoundedRect(x, y, width, height, 18);

    // Tube border
    g.lineStyle(3.5, 0x90c8e0, 0.85);
    g.strokeRoundedRect(x, y, width, height, 18);

    // Right-side funnel flare (quad as two triangles)
    g.fillStyle(0x90c8e0, 0.45);
    const fx = x + width - 5;
    const fy = y;
    const fh = height;
    g.fillTriangle(fx, fy + 4, fx + 36, fy - 22, fx + 36, fy + fh + 22);
    g.fillTriangle(fx, fy + 4, fx + 36, fy + fh + 22, fx, fy + fh - 4);
    g.lineStyle(2.5, 0x90c8e0, 0.7);
    g.strokeTriangle(fx, fy + 4, fx + 36, fy - 22, fx + 36, fy + fh + 22);
    g.strokeTriangle(fx, fy + 4, fx + 36, fy + fh + 22, fx, fy + fh - 4);

    // Left outlet nozzle
    const nw = 32;
    const nh = height * 0.62;
    const nx = x - nw;
    const ny = y + (height - nh) / 2;
    g.fillStyle(0x80a8c0, 0.8);
    g.fillRoundedRect(nx, ny, nw, nh, { tl: 6, bl: 6, tr: 0, br: 0 });
    g.lineStyle(2, 0x5888a0, 0.9);
    g.strokeRoundedRect(nx, ny, nw, nh, { tl: 6, bl: 6, tr: 0, br: 0 });

    // Inner highlight stripe
    g.lineStyle(2, 0xffffff, 0.18);
    g.beginPath();
    g.moveTo(x + 12, y + 8);
    g.lineTo(x + width - 16, y + 8);
    g.strokePath();

    this.shellContainer.add(g);

    // Title label above tube
    const titleLabel = this.scene.add
      .text(x + width / 2, y - 18, 'SUPPLY', {
        fontFamily: '"Arial Black", Arial, sans-serif',
        fontSize: '13px',
        color: '#aaccee',
        stroke: '#000000',
        strokeThickness: 2,
      })
      .setOrigin(0.5, 0.5);
    this.shellContainer.add(titleLabel);
  }

  /** Redraw the preview molecules inside the tube and the outlet item */
  public refresh(): void {
    // Clear previous preview items
    this.previewContainer.removeAll(true);
    this.outletItem?.destroy();
    this.outletItem = null;

    if (this.queue.length === 0) {
      this.currentItemType = null;
      return;
    }

    const { x, y, height } = LAYOUT.pipeline;
    const centerY = y + height / 2;

    // Draw items at indices 1, 2, 3 inside tube (from left to right)
    const slots = [x + 90, x + 175, x + 258];
    for (let i = 0; i < Math.min(3, this.queue.length - 1); i++) {
      const mini = this.createMoleculeGraphic(this.queue[i + 1], slots[i], centerY, 0.55);
      this.previewContainer.add(mini);
    }

    // Outlet item (full size, draggable)
    this.currentItemType = this.queue[0];
    const { outletX, outletY } = LAYOUT.pipeline;
    this.outletItem = this.createMoleculeGraphic(this.currentItemType, outletX - 18, outletY, 1.0);
    this.scene.add.existing(this.outletItem);

    this.setupDrag(this.outletItem);
  }

  private setupDrag(item: Phaser.GameObjects.Container): void {
    item.setInteractive(new Phaser.Geom.Circle(0, 0, 55), Phaser.Geom.Circle.Contains);
    item.setDepth(5);

    item.on('pointerdown', (_pointer: Phaser.Input.Pointer) => {
      this.isDragging = true;
    });

    this.scene.input.on('pointermove', this.onPointerMove, this);
    this.scene.input.on('pointerup', this.onPointerUp, this);
  }

  private onPointerMove(pointer: Phaser.Input.Pointer): void {
    if (!this.isDragging || !this.outletItem) return;
    const clampedX = Phaser.Math.Clamp(pointer.x, this.beakerLeft, this.beakerRight);
    this.outletItem.setPosition(clampedX, this.beakerTop - 30);
  }

  private onPointerUp(pointer: Phaser.Input.Pointer): void {
    if (!this.isDragging || !this.currentItemType) return;
    this.isDragging = false;

    const dropX = Phaser.Math.Clamp(pointer.x, this.beakerLeft, this.beakerRight);
    const dropY = this.beakerTop - 5;

    this.onItemDropped(this.currentItemType, dropX, dropY);

    this.queue.shift();
    this.scene.input.off('pointermove', this.onPointerMove, this);
    this.scene.input.off('pointerup', this.onPointerUp, this);
    this.refresh();
  }

  /**
   * Creates a Container with a small graphical representation of a molecule.
   * scale < 1 makes it smaller for in-tube preview.
   */
  private createMoleculeGraphic(
    type: MoleculeType,
    x: number,
    y: number,
    scale: number
  ): Phaser.GameObjects.Container {
    const container = this.scene.add.container(x, y);
    const g = this.scene.add.graphics();

    if (type === 'H') {
      const r = 20 * scale;
      g.fillStyle(COLORS.H_main, 1);
      g.fillCircle(0, 0, r);
      g.fillStyle(COLORS.H_highlight, 0.55);
      g.fillEllipse(-r * 0.28, -r * 0.28, r * 0.7, r * 0.48);
      g.fillStyle(0xffffff, 0.85);
      g.fillCircle(-r * 0.3, -r * 0.3, r * 0.13);

      const label = this.scene.add
        .text(0, 0, 'H', {
          fontFamily: '"Arial Black", Arial',
          fontSize: `${Math.max(9, Math.floor(13 * scale))}px`,
          color: '#ffffff',
        })
        .setOrigin(0.5, 0.5);
      container.add([g, label]);
    } else if (type === 'O2') {
      const r = 22 * scale;
      const off = r + 1.5 * scale;

      // Bond line
      g.lineStyle(5 * scale, COLORS.O_dark, 0.8);
      g.beginPath();
      g.moveTo(-off + r * 0.3, 0);
      g.lineTo(off - r * 0.3, 0);
      g.strokePath();

      // Left O
      g.fillStyle(COLORS.O_main, 1);
      g.fillCircle(-off, 0, r);
      g.fillStyle(COLORS.O_highlight, 0.45);
      g.fillEllipse(-off - r * 0.28, -r * 0.28, r * 0.7, r * 0.48);
      g.fillStyle(0xffffff, 0.85);
      g.fillCircle(-off - r * 0.3, -r * 0.3, r * 0.13);

      // Right O
      g.fillStyle(COLORS.O_main, 1);
      g.fillCircle(off, 0, r);
      g.fillStyle(COLORS.O_highlight, 0.45);
      g.fillEllipse(off - r * 0.28, -r * 0.28, r * 0.7, r * 0.48);
      g.fillStyle(0xffffff, 0.85);
      g.fillCircle(off - r * 0.3, -r * 0.3, r * 0.13);

      const lA = this.scene.add
        .text(-off, 0, 'O', {
          fontFamily: '"Arial Black", Arial',
          fontSize: `${Math.max(8, Math.floor(12 * scale))}px`,
          color: '#ffffff',
        })
        .setOrigin(0.5, 0.5);
      const lB = this.scene.add
        .text(off, 0, 'O', {
          fontFamily: '"Arial Black", Arial',
          fontSize: `${Math.max(8, Math.floor(12 * scale))}px`,
          color: '#ffffff',
        })
        .setOrigin(0.5, 0.5);
      container.add([g, lA, lB]);
    }

    return container;
  }

  public get isEmpty(): boolean {
    return this.queue.length === 0;
  }

  public destroy(): void {
    this.scene.input.off('pointermove', this.onPointerMove, this);
    this.scene.input.off('pointerup', this.onPointerUp, this);
    this.shellContainer.destroy();
    this.previewContainer.destroy();
    this.outletItem?.destroy();
  }
}
