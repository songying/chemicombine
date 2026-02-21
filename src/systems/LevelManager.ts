import { LevelData, LEVELS } from '../data/levels';

export class LevelManager {
  private levelData: LevelData;
  private waterCount: number = 0;

  constructor(levelIndex: number = 0) {
    this.levelData = LEVELS[levelIndex];
  }

  public get data(): LevelData {
    return this.levelData;
  }

  public get currentWaterCount(): number {
    return this.waterCount;
  }

  public get goalCount(): number {
    return this.levelData.goal.count;
  }

  public addWater(count: number): void {
    this.waterCount += count;
  }

  public isGoalReached(): boolean {
    return this.waterCount >= this.levelData.goal.count;
  }
}
