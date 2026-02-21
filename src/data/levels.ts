export type MoleculeType = 'H' | 'O2' | 'H2O';

export interface LevelGoal {
  molecule: MoleculeType;
  count: number;
  label: string;
}

export interface LevelData {
  id: number;
  name: string;
  goal: LevelGoal;
  materials: MoleculeType[];
  environment: string[];
  supplyQueue: MoleculeType[];
  beakerSize: { width: number; height: number };
}

function generateSupplyQueue(config: {
  H: number;
  O2: number;
  extraH?: number;
  extraO2?: number;
}): MoleculeType[] {
  const queue: MoleculeType[] = [];

  for (let i = 0; i < config.O2; i++) {
    queue.push('O2');
    queue.push('H', 'H', 'H', 'H');
  }

  for (let i = 0; i < (config.extraH ?? 0); i++) queue.push('H');
  for (let i = 0; i < (config.extraO2 ?? 0); i++) queue.push('O2');

  // Fisher-Yates shuffle
  for (let i = queue.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [queue[i], queue[j]] = [queue[j], queue[i]];
  }

  return queue;
}

export const LEVELS: LevelData[] = [
  {
    id: 1,
    name: 'Water Synthesis',
    goal: { molecule: 'H2O', count: 10, label: 'Water Molecules' },
    materials: ['H', 'O2'],
    environment: ['Combustion', 'Oxidation'],
    supplyQueue: generateSupplyQueue({ H: 40, O2: 10, extraH: 8, extraO2: 3 }),
    beakerSize: { width: 300, height: 450 },
  },
];
