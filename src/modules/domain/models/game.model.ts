export interface IGame {
  uuid: string;
  board: number[][];
  currentTurn: number; // 1 - крестики (игрок), 2 - нолики (компьютер)
  winner: number | null;
  isGameOver: boolean;
}

export class Game implements IGame {
  constructor(
    public uuid: string,
    public board: number[][],
    public currentTurn: number = 1,
    public winner: number | null = null,
    public isGameOver: boolean = false,
  ) {}
}
