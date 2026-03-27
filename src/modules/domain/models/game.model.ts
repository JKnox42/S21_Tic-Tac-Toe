import { Board } from "./board.model";
import { PLAYER_X, PLAYER_O, EMPTY_CELL } from "../../../common/constants";

export interface IGame {
  uuid: string;
  board: Board;
  currentTurn: number;
  winner: number | null;
  isGameOver: boolean;
}

export class Game implements IGame {
  constructor(
    public uuid: string,
    public board: Board,
    public currentTurn: number = PLAYER_X,
    public winner: number | null = null,
    public isGameOver: boolean = false,
  ) {}

  static createNew(uuid: string): Game {
    return new Game(uuid, new Board());
  }

  makeMove(row: number, col: number, player: number): boolean {
    if (this.isGameOver) return false;
    if (this.currentTurn !== player) return false;

    const success = this.board.makeMove(row, col, player);
    if (success) {
      this.currentTurn = this.currentTurn === PLAYER_X ? PLAYER_O : PLAYER_X;
      this.checkAndUpdateGameStatus();
    }
    return success;
  }

  private checkAndUpdateGameStatus(): void {
    const winner = this.board.checkWinner();
    if (winner !== null) {
      this.winner = winner;
      this.isGameOver = true;
    } else if (this.board.isFull()) {
      this.isGameOver = true;
      this.winner = null; // Ничья
    }
  }

  isValidMove(row: number, col: number): boolean {
    return this.board.isValidMove(row, col);
  }

  getBoardMatrix(): number[][] {
    return this.board.getMatrix();
  }

  getEmptyCells(): { row: number; col: number }[] {
    return this.board.getEmptyCells();
  }
}
