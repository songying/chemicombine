export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;

export const LAYOUT = {
  leftPanel: { x: 10, y: 10, width: 220, height: 700 },
  beaker: {
    x: 490,
    y: 130,
    width: 300,
    height: 450,
    wallThickness: 18,
    bottomRadius: 30,
  },
  pipeline: {
    x: 880,
    y: 35,
    width: 340,
    height: 110,
    outletX: 870,
    outletY: 90,
  },
  skillsPanel: { x: 870, y: 200, width: 370, height: 480 },
};

export const PHYSICS = {
  gravity: 1,
  restitution: 0.3,
  friction: 0.05,
  frictionAir: 0.01,
  constraintStiffness: 0.9,
};

export const SIZES = {
  H: { radius: 20 },
  O: { radius: 28 },       // Each O ball in O2
  O_water: { radius: 30 }, // O ball in H2O
  H_water: { radius: 17 }, // H balls in H2O
};

export const COLORS = {
  H_main: 0xadd8f7,
  H_highlight: 0xffffff,
  H_dark: 0x7ab8e8,
  O_main: 0x2a5fa8,
  O_highlight: 0x6699dd,
  O_dark: 0x0f2d6b,
  beakerFill: 0xc8e8f5,
  beakerWall: 0x90c8e0,
  panelBg: 0xfafafa,
  panelBorder: 0xe0e0e0,
  panelShadow: 0xcccccc,
};
