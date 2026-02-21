export class ScoreManager {
  private score: number = 0;
  private listeners: Array<(score: number) => void> = [];

  public addPoints(points: number): void {
    this.score += points;
    this.listeners.forEach((fn) => fn(this.score));
  }

  public get current(): number {
    return this.score;
  }

  public onChange(fn: (score: number) => void): void {
    this.listeners.push(fn);
  }
}
