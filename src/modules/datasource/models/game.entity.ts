export interface GameEntity {
  id: string;
  boardData: number[][];
  currentTurn: number;
  winner: number | null;
  isGameOver: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class GameStorageEntity implements GameEntity {
  constructor(
    public id: string,
    public boardData: number[][],
    public currentTurn: number = 1,
    public winner: number | null = null,
    public isGameOver: boolean = false,
    public createdAt: Date = new Date(),
    public updatedAt: Date = new Date(),
  ) {}
}
